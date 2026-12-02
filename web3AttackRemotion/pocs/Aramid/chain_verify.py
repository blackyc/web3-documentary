#!/usr/bin/env python3
"""
Aramid Base Bridge — on-chain claim replay verifier.

Reconstructs every claim() payout emitted by the Aramid bridge on Base during the
2026-11-21 incident, decodes the proof tuple from each tx's calldata, and groups
payouts by source transfer.

No deps beyond the stdlib. Uses a plain JSON-RPC endpoint (env RPC_URL, default
https://base-rpc.publicnode.com). Set HTTPS_PROXY if the endpoint needs a proxy.

Usage:
    python chain_verify.py            # print summary table
    python chain_verify.py --json out.json
"""

import json
import os
import sys
import time
import urllib.request
from collections import defaultdict
from datetime import datetime, timezone

RPC_URL = os.environ.get("RPC_URL", "https://base-rpc.publicnode.com")
PROXY = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")

BRIDGE = "0xC7FAA8f8C6D9Dc05ABf3C5aa741a38F9A6d1C263"
TOPIC_CLAIMED = "0x458f68139cfa07bb172a72eae8c1877b3b805bd88454b8dffaca7614387e1841"

# first claim .. end of last claim batch (+ margin), Base mainnet
FROM_BLOCK = 60_542_658
TO_BLOCK = 60_564_000
STEP = 500

_opener = urllib.request.build_opener(
    urllib.request.ProxyHandler({"http": PROXY, "https": PROXY}) if PROXY else urllib.request.ProxyHandler({})
)


def rpc(method, params):
    body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": method, "params": params}).encode()
    req = urllib.request.Request(
        RPC_URL, data=body, headers={"Content-Type": "application/json", "User-Agent": "Mozilla/5.0"}
    )
    return json.loads(_opener.open(req, timeout=60).read())


def fetch_claim_logs():
    logs, seen = [], set()
    for start in range(FROM_BLOCK, TO_BLOCK + 1, STEP):
        end = min(start + STEP - 1, TO_BLOCK)
        for attempt in range(3):
            try:
                res = rpc(
                    "eth_getLogs",
                    [{"address": BRIDGE, "fromBlock": hex(start), "toBlock": hex(end), "topics": [TOPIC_CLAIMED]}],
                )
                if "error" in res:
                    raise RuntimeError(res["error"])
                for log in res["result"]:
                    key = (log["transactionHash"], log["logIndex"])
                    if key not in seen:
                        seen.add(key)
                        logs.append(log)
                break
            except Exception:
                if attempt == 2:
                    print(f"warn: range {start}-{end} failed", file=sys.stderr)
                time.sleep(1)
    return logs


def word(data_hex, i):
    return int(data_hex[2 + i * 64 : 2 + (i + 1) * 64] or "0", 16)


def decode_calldata(inp):
    """Decode claim(uint64,bytes,(uint32,bytes,uint256,bytes),uint32,address,uint256,address,bytes,bytes[])."""

    def head(i):
        return int(inp[10 + i * 64 : 10 + (i + 1) * 64], 16)

    off_src, off_proof = head(1), head(2)
    src_len = int(inp[10 + off_src * 2 : 10 + off_src * 2 + 64], 16)
    src = bytes.fromhex(inp[10 + off_src * 2 + 64 : 10 + off_src * 2 + 64 + src_len * 2]).decode()

    p = 10 + off_proof * 2
    proof_a = int(inp[p : p + 64], 16)
    off_b = int(inp[p + 64 : p + 128], 16)
    off_d = int(inp[p + 192 : p + 256], 16)
    b_len = int(inp[p + off_b * 2 : p + off_b * 2 + 64], 16)
    d_len = int(inp[p + off_d * 2 : p + off_d * 2 + 64], 16)

    return {
        "claim_id": head(0),
        "src_tx": src,
        "proof_a": proof_a,
        "off_b": off_b,
        "off_d": off_d,
        "b_len": b_len,
        "d_len": d_len,
    }


def main():
    logs = fetch_claim_logs()
    rows = []
    for log in logs:
        data = log["data"]
        tx = rpc("eth_getTransactionByHash", [log["transactionHash"]]).get("result")
        meta = decode_calldata(tx["input"]) if tx else {}
        rows.append(
            {
                "block": int(log["blockNumber"], 16),
                "timestamp_utc": datetime.fromtimestamp(word(data, 7), timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                "tx": log["transactionHash"],
                "amount_raw": str(word(data, 4)),
                "amount": word(data, 4) / 1e6,
                "recipient": "0x" + data[2 + 5 * 64 + 24 : 2 + 6 * 64],
                **{k: meta.get(k) for k in ("claim_id", "src_tx", "b_len", "d_len", "off_b", "off_d", "proof_a")},
            }
        )

    rows.sort(key=lambda r: (r["block"], r["tx"]))
    batches = defaultdict(list)
    for r in rows:
        batches[r["src_tx"]].append(r)

    print(f"claim payouts : {len(rows)}")
    print(f"source txns   : {len(batches)}")
    print(f"total aVOI    : {sum(r['amount_raw'] and int(r['amount_raw']) for r in rows) / 1e6:,.6f}")
    print()
    print(f"{'src_tx':<58} {'claim_id':>10} {'per claim':>20} {'n':>3}  {'window (UTC)':<19} b_len")
    for src, v in sorted(batches.items(), key=lambda kv: kv[1][0]["block"]):
        bl = sorted(x["b_len"] for x in v)
        span = "1..%d" % bl[-1] if bl == list(range(bl[0], bl[-1] + 1)) else str(bl)
        print(
            f"{src:<58} {v[0]['claim_id']:>10} {v[0]['amount']:>20,.6f} {len(v):>3}  "
            f"{v[0]['timestamp_utc'][11:19]}-{v[-1]['timestamp_utc'][11:19]}  {span}"
        )

    offsets = {(r["off_b"], r["off_d"]) for r in rows}
    sums = {r["b_len"] + r["d_len"] for r in rows}
    print()
    print(f"proof offsets (b,d)   : {offsets}  (must be a single fixed pair)")
    print(f"b_len + d_len         : {sums}  (must be a single constant)")
    print(f"recipients            : {sorted({r['recipient'] for r in rows})}")

    if "--json" in sys.argv:
        path = sys.argv[sys.argv.index("--json") + 1]
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(rows, fh, indent=1)
        print(f"\nwrote {path}")


if __name__ == "__main__":
    main()
