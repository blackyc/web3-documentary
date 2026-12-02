# pocs/ — 每条攻击一个隔离 foundry 项目

DeFiHackLabs 在 commit `8a2b37f` 有 929 个 PoC；全库一起编译会被历史文件拖死，
所以每条攻击单独开一个项目，只把它需要的文件拷进来，编译 + fork 测试都在秒级完成。

已验证样例：

| 项目 | 链 / fork 块 | 结果 |
|---|---|---|
| `pocs/CompoundTUSD` | mainnet | PASS，8.55s，TUSD 39,961,358 → 0 |
| `pocs/Aramid` | Base 60542657 | PASS，33s，1 笔授权转账重放 16 次 → 掏空 1,596,801,600 aVOI → 3,564.801457 USDC |

`pocs/Aramid` 额外带 `chain_verify.py`：直接从链上抓 78 笔 claim 事件并解 calldata，
校验 `b_len + d_len == 68` 恒定、`offset_b/offset_d` 固定 —— 用来自证 PoC 复现的是真实路径。

## 新建一条攻击的工作区

```bash
cd web3AttackRemotion/pocs && P=MyAttack && mkdir -p $P/src/test && \
  cp ../DeFiHackLabs/src/test/interface.sol $P/src/interface.sol && \
  cp ../DeFiHackLabs/src/test/<YYYY-MM>/<Xxx>_exp.sol $P/src/test/ && \
  cp -r ../DeFiHackLabs/lib/forge-std $P/lib/forge-std
```

`foundry.toml`：`src='src'`、`test='src/test'`、`evm_version='shanghai'`、`optimizer=true`，
并按 PoC 里用到的 `vm.createSelectFork("mainnet"|"bsc"|"base"|...)` 补上对应 `[rpc_endpoints]`。
`remappings.txt`：`forge-std/=lib/forge-std/src/`。

然后 `forge test -vv`（追踪完整调用栈用 `-vvvv`）。

## 注意

- `forge` 启动 `solc` 需要正常的进程/文件权限；受限沙箱里可能报 `os error 5`，
  换普通终端或有权限的会话再跑。
- 如果走代理，设置 `HTTP_PROXY` / `HTTPS_PROXY`；solc 缓存在 `%APPDATA%\svm`（Windows）
  或 `~/.svm`（macOS/Linux）。
