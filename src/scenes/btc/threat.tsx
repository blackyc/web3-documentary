import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Stage } from "../../components/Stage";
import { theme, VIDEO } from "../../theme";
import { beat, Chip, fraction, Frame, pseudoHex, ShotChrome, Ticks } from "./chrome";

export type ShotProps = { duration: number };

const mono = theme.fonts.mono;
const sans = theme.fonts.sans;

/** Key glyph: bow, shaft and three teeth. */
const KeyGlyph: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  opacity?: number;
  rotate?: number;
}> = ({ x, y, size = 1, color = theme.colors.amber, opacity = 1, rotate = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`} opacity={opacity}>
    <circle cx="0" cy="0" r="46" fill="none" stroke={color} strokeWidth="7" />
    <circle cx="0" cy="0" r="18" fill="none" stroke={color} strokeWidth="5" opacity="0.8" />
    <path d="M 46 0 H 210" stroke={color} strokeWidth="9" strokeLinecap="round" />
    <path d="M 168 0 V 34 M 196 0 V 26" stroke={color} strokeWidth="9" strokeLinecap="round" />
    <circle cx="210" cy="0" r="5" fill={color} opacity="0.7" />
  </g>
);

/* ------------------------------------------------------------------ */
/* 01 — cover                                                          */
/* ------------------------------------------------------------------ */
export const ShotCover: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, duration], [1.045, 1.135], {
    extrapolateRight: "clamp",
  });
  const exit = 1 - beat(frame, duration - 14, duration);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.bg }}>
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img
          src={staticFile("images/cover.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${push}) translateX(${interpolate(frame, [0, duration], [0, -18])}px)`,
            filter: "saturate(1.05) contrast(1.03)",
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(2,4,8,0.95) 0%, rgba(2,4,8,0.86) 34%, rgba(2,4,8,0.35) 62%, rgba(2,4,8,0.05) 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(2,4,8,0.55) 0%, transparent 24%, transparent 62%, rgba(2,4,8,0.92) 100%)",
        }}
      />

      <div style={{ position: "absolute", left: VIDEO.safe, top: 92 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            opacity: beat(frame, 4, 22),
          }}
        >
          <div style={{ width: 34, height: 1, background: theme.colors.cyan }} />
          <div
            style={{
              fontFamily: mono,
              fontSize: 17,
              letterSpacing: "0.36em",
              color: theme.colors.cyan,
            }}
          >
            WEB3 · 密码学 · 安全边界
          </div>
        </div>
      </div>

      <div style={{ position: "absolute", left: VIDEO.safe, top: 372, width: 1000 }}>
        <div
          style={{
            fontFamily: sans,
            fontSize: 44,
            fontWeight: 400,
            color: theme.colors.inkDim,
            letterSpacing: "0.02em",
            opacity: beat(frame, 12, 30),
            transform: `translateY(${(1 - beat(frame, 12, 30)) * 14}px)`,
          }}
        >
          AI 与量子计算时代
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: sans,
            fontSize: 92,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
            color: theme.colors.ink,
            textShadow: "0 12px 60px rgba(0,0,0,0.55)",
          }}
        >
          {["Bitcoin 真的", "安全吗？"].map((line, index) => {
            const p = beat(frame, 18 + index * 9, 38 + index * 9, Easing.out(Easing.quad));
            return (
              <div key={line} style={{ overflow: "hidden" }}>
                <div style={{ transform: `translateY(${(1 - p) * 100}%)` }}>{line}</div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 30,
            display: "flex",
            alignItems: "center",
            gap: 14,
            opacity: beat(frame, 48, 66),
          }}
        >
          <div style={{ width: 48, height: 2, background: theme.colors.amber }} />
          <div style={{ fontFamily: sans, fontSize: 24, color: theme.colors.inkDim }}>
            量子计算威胁的是什么？比特币又该如何升级？
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: VIDEO.safe,
          bottom: 214,
          display: "flex",
          gap: 12,
          opacity: beat(frame, 62, 80),
        }}
      >
        <Chip color={theme.colors.cyan}>BIP-141 · BIP-341</Chip>
        <Chip color={theme.colors.amber}>BIP-360 · BIP-361</Chip>
        <Chip color={theme.colors.inkMute}>4 MIN</Chip>
      </div>

      <Ticks x={VIDEO.safe} y={1006} length={220} count={14} gap={16} opacity={0.5} />

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: 1 - exit }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 02 — key pair                                                       */
/* ------------------------------------------------------------------ */
export const ShotKeyPair: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const forward = fraction(frame, duration, 0.1, 0.42);
  const hex = pseudoHex("public-key", 96);

  return (
    <Stage accent="cyan" seed="keypair">
      <ShotChrome
        kicker="01 · 威胁"
        title="私钥，是所有权的起点"
        conclusion="私钥 → 公钥，几乎不可逆"
        index={2}
        total={17}
      />

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="kp-glow" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation="9" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <marker id="kp-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.colors.cyan} />
          </marker>
          <marker id="kp-arrow-danger" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.colors.danger} />
          </marker>
        </defs>

        <KeyGlyph x={300} y={598} size={0.42} opacity={beat(frame, 8, 26)} />

        <g opacity={beat(frame, 10, 30)}>
          <path
            d="M 620 470 H 1320"
            stroke={theme.colors.cyan}
            strokeWidth="2.5"
            fill="none"
            strokeDasharray="1000"
            strokeDashoffset={1000 * (1 - forward)}
            markerEnd="url(#kp-arrow)"
          />
          <circle cx={620 + 700 * forward} cy={470} r={6} fill={theme.colors.cyan} filter="url(#kp-glow)" opacity={forward > 0 ? 1 : 0} />
        </g>

        <g opacity={beat(frame, 34, 52)}>
          <path
            d="M 1320 700 H 660"
            stroke={theme.colors.danger}
            strokeWidth="2"
            strokeDasharray="9 10"
            fill="none"
            opacity={0.85 * beat(frame, 52, 78)}
            markerEnd="url(#kp-arrow-danger)"
          />
          <g transform="translate(960 700)" opacity={beat(frame, 58, 82)}>
            <circle r="22" fill="#0B0F16" stroke={theme.colors.danger} strokeWidth="2" />
            <path d="M -8 -8 L 8 8 M 8 -8 L -8 8" stroke={theme.colors.danger} strokeWidth="3" />
          </g>
        </g>
      </svg>

      <Frame x={150} y={388} width={420} height={264} label="PRIVATE KEY" color={theme.colors.amber} opacity={beat(frame, 6, 24)}>
        <div style={{ padding: "40px 28px 0", fontFamily: sans }}>
          <div style={{ fontSize: 34, fontWeight: 700, color: theme.colors.ink }}>私钥</div>
          <div style={{ marginTop: 10, fontSize: 19, color: theme.colors.inkDim }}>256-bit · 只有你持有</div>
          <div style={{ marginTop: 18, fontFamily: mono, fontSize: 15, color: theme.colors.amber, opacity: 0.75 }}>
            {pseudoHex("private", 32)}
          </div>
        </div>
      </Frame>

      <Frame x={1350} y={388} width={420} height={264} label="PUBLIC KEY" color={theme.colors.cyan} opacity={beat(frame, 20, 38)}>
        <div style={{ padding: "40px 28px 0" }}>
          <div style={{ fontFamily: sans, fontSize: 34, fontWeight: 700, color: theme.colors.ink }}>公钥</div>
          <div style={{ marginTop: 10, fontFamily: sans, fontSize: 19, color: theme.colors.inkDim }}>可公开 · 用于验证签名</div>
          <div
            style={{
              marginTop: 16,
              fontFamily: mono,
              fontSize: 13,
              lineHeight: 1.7,
              letterSpacing: "0.08em",
              color: theme.colors.cyan,
              opacity: 0.72,
              wordBreak: "break-all",
            }}
          >
            {hex.slice(0, 96)}
          </div>
        </div>
      </Frame>

      <div
        style={{
          position: "absolute",
          left: 700,
          top: 404,
          width: 540,
          textAlign: "center",
          fontFamily: sans,
          fontSize: 20,
          color: theme.colors.cyan,
          opacity: beat(frame, 22, 40),
        }}
      >
        单向推导 · 毫秒级
      </div>
      <div
        style={{
          position: "absolute",
          left: 700,
          top: 742,
          width: 540,
          textAlign: "center",
          fontFamily: sans,
          fontSize: 20,
          color: theme.colors.danger,
          opacity: beat(frame, 46, 64) * 0.92,
        }}
      >
        反推私钥 · 传统计算机不可行
      </div>

      <div
        style={{
          position: "absolute",
          left: 640,
          top: 860,
          display: "flex",
          gap: 12,
          opacity: beat(frame, 58, 76),
        }}
      >
        <Chip>secp256k1</Chip>
        <Chip color={theme.colors.inkDim}>椭圆曲线</Chip>
        <Chip color={theme.colors.inkDim}>ECDSA / Schnorr</Chip>
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 03 — signature                                                      */
/* ------------------------------------------------------------------ */
export const ShotSignature: React.FC<ShotProps> = () => {
  const frame = useCurrentFrame();
  const sig = pseudoHex("signature", 64);
  const typed = Math.floor(beat(frame, 40, 86) * 64);
  const nodes = [0, 1, 2];

  return (
    <Stage accent="cyan" seed="signature">
      <ShotChrome
        kicker="01 · 威胁"
        title="签名，证明这笔交易是你授权的"
        conclusion="secp256k1 · ECDSA / Schnorr"
        index={3}
        total={17}
      />

      <Frame x={110} y={360} width={360} height={330} label="SIGNER" color={theme.colors.amber} opacity={beat(frame, 6, 22)}>
        <svg width="360" height="330" style={{ position: "absolute", inset: 0 }}>
          <KeyGlyph x={78} y={120} size={0.62} />
        </svg>
        <div style={{ position: "absolute", left: 36, bottom: 40 }}>
          <div style={{ fontFamily: sans, fontSize: 26, fontWeight: 700, color: theme.colors.ink }}>私钥签名</div>
          <div style={{ marginTop: 6, fontFamily: mono, fontSize: 14, color: theme.colors.amber, opacity: 0.8 }}>
            never leaves the device
          </div>
        </div>
      </Frame>

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <marker id="sig-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
            <path d="M 0 0 L 9 4.5 L 0 9 z" fill={theme.colors.cyan} opacity="0.9" />
          </marker>
        </defs>
        <path
          d="M 486 520 H 548"
          stroke={theme.colors.cyan}
          strokeWidth="2"
          strokeDasharray="70"
          strokeDashoffset={70 * (1 - beat(frame, 16, 30))}
          markerEnd="url(#sig-arrow)"
          opacity={0.8}
        />
        {nodes.map((index) => {
          const appear = beat(frame, 56 + index * 9, 70 + index * 9);
          const y = 420 + index * 130;
          return (
            <g key={index} opacity={appear}>
              <line x1={1360} y1={560} x2={1500} y2={y} stroke={theme.colors.cyan} strokeWidth="1.4" opacity="0.35" />
              <circle cx={1530} cy={y} r="34" fill="rgba(8,14,24,0.9)" stroke={theme.colors.cyan} strokeWidth="1.5" />
              <path
                d={`M ${1518} ${y} l 9 10 l 18 -22`}
                fill="none"
                stroke={theme.colors.ok}
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="40"
                strokeDashoffset={40 * (1 - appear)}
              />
            </g>
          );
        })}
      </svg>

      <Frame x={560} y={330} width={800} height={430} label="TRANSACTION" opacity={beat(frame, 10, 26)}>
        <div style={{ padding: "38px 40px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div style={{ fontFamily: mono, fontSize: 20, color: theme.colors.ink, letterSpacing: "0.06em" }}>
              TX&nbsp;&nbsp;3f9a…c21e
            </div>
            <Chip color={theme.colors.inkMute} size={14}>UNCONFIRMED</Chip>
          </div>

          {[
            ["发送地址", "bc1q … 7f4m"],
            ["接收地址", "bc1q … 2x9k"],
            ["金额", "0.42 BTC"],
          ].map(([key, value]) => (
            <div
              key={key}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "14px 0",
                borderBottom: `1px solid ${theme.colors.line}`,
                fontFamily: sans,
                fontSize: 21,
                color: theme.colors.inkDim,
              }}
            >
              <span>{key}</span>
              <span style={{ color: theme.colors.ink, fontFamily: mono, fontSize: 20 }}>{value}</span>
            </div>
          ))}

          <div style={{ marginTop: 16 }}>
            <div style={{ fontFamily: sans, fontSize: 19, color: theme.colors.inkDim }}>数字签名</div>
            <div
              style={{
                marginTop: 8,
                maxWidth: 700,
                fontFamily: mono,
                fontSize: 13,
                lineHeight: 1.7,
                letterSpacing: "0.06em",
                color: theme.colors.amber,
                opacity: 0.85,
                wordBreak: "break-all",
              }}
            >
              {sig.slice(0, typed).padEnd(1, " ")}
            </div>
          </div>
        </div>
      </Frame>

      <div
        style={{
          position: "absolute",
          left: 1466,
          top: 764,
          fontFamily: sans,
          fontSize: 19,
          color: theme.colors.inkDim,
          opacity: beat(frame, 78, 92),
        }}
      >
        节点逐一验证
      </div>

      <div
        style={{
          position: "absolute",
          left: 1160,
          top: 792,
          transform: "rotate(-6deg)",
          border: `2px solid ${theme.colors.ok}`,
          color: theme.colors.ok,
          padding: "6px 18px",
          fontFamily: mono,
          fontSize: 18,
          letterSpacing: "0.22em",
          opacity: beat(frame, 86, 100) * 0.9,
        }}
      >
        VALID SIGNATURE
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 04 — banks use public-key crypto too                                */
/* ------------------------------------------------------------------ */
export const ShotBank: React.FC<ShotProps> = () => {
  const frame = useCurrentFrame();
  const bankRows = ["TLS 证书", "RSA", "AES", "身份认证", "权限管理"];
  const btcRows = ["secp256k1", "ECDSA / Schnorr", "UTXO 账本", "PoW 共识"];

  return (
    <Stage accent="cyan" seed="bank">
      <ShotChrome
        kicker="01 · 威胁"
        title="这不是比特币独有的技术"
        conclusion="银行也使用公钥密码学"
        index={4}
        total={17}
      />

      <div style={{ position: "absolute", left: 960, top: 300, width: 1, height: 600, background: `linear-gradient(180deg, transparent, ${theme.colors.lineStrong}, transparent)` }} />

      <div style={{ position: "absolute", left: 120, top: 330 }}>
        <div style={{ fontFamily: sans, fontSize: 40, fontWeight: 700, color: theme.colors.ink }}>银行 / 互联网</div>
        <div style={{ marginTop: 8, fontFamily: mono, fontSize: 15, letterSpacing: "0.16em", color: theme.colors.inkMute }}>
          MULTI-LAYER SECURITY
        </div>
        <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 14 }}>
          {bankRows.map((row, index) => {
            const p = beat(frame, 18 + index * 5, 32 + index * 5);
            return (
              <div
                key={row}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "14px 20px",
                  width: 680,
                  border: `1px solid ${theme.colors.line}`,
                  borderLeft: `2px solid ${theme.colors.violet}`,
                  background: "rgba(12, 18, 30, 0.6)",
                  opacity: p,
                  transform: `translateX(${(1 - p) * -20}px)`,
                  fontFamily: sans,
                  fontSize: 22,
                  color: theme.colors.ink,
                }}
              >
                <div style={{ width: 7, height: 7, background: theme.colors.violet }} />
                {row}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: "absolute", left: 1060, top: 330 }}>
        <div style={{ fontFamily: sans, fontSize: 40, fontWeight: 700, color: theme.colors.ink }}>Bitcoin</div>
        <div style={{ marginTop: 8, fontFamily: mono, fontSize: 15, letterSpacing: "0.16em", color: theme.colors.inkMute }}>
          OPEN NETWORK
        </div>
        <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 14 }}>
          {btcRows.map((row, index) => {
            const p = beat(frame, 30 + index * 5, 44 + index * 5);
            return (
              <div
                key={row}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "14px 20px",
                  width: 650,
                  border: `1px solid ${theme.colors.line}`,
                  borderLeft: `2px solid ${theme.colors.cyan}`,
                  background: "rgba(12, 18, 30, 0.6)",
                  opacity: p,
                  transform: `translateX(${(1 - p) * 20}px)`,
                  fontFamily: sans,
                  fontSize: 22,
                  color: theme.colors.ink,
                }}
              >
                <div style={{ width: 7, height: 7, background: theme.colors.cyan }} />
                {row}
              </div>
            );
          })}
        </div>
      </div>

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <g opacity={beat(frame, 60, 78)} transform="translate(960 830)">
          <circle r="46" fill="rgba(8,14,24,0.95)" stroke={theme.colors.inkMute} strokeWidth="1.5" />
          <path d="M -16 -4 v -10 a 16 16 0 0 1 32 0 v 10" fill="none" stroke={theme.colors.inkDim} strokeWidth="3" />
          <rect x="-22" y="-2" width="44" height="30" rx="4" fill="none" stroke={theme.colors.inkDim} strokeWidth="3" />
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: 960,
          top: 880,
          width: 520,
          marginLeft: -260,
          textAlign: "center",
          opacity: beat(frame, 62, 82),
        }}
      >
        <div style={{ fontFamily: sans, fontSize: 25, color: theme.colors.ink }}>同一类公钥密码学</div>
        <div style={{ marginTop: 6, fontFamily: mono, fontSize: 15, letterSpacing: "0.12em", color: theme.colors.inkMute }}>
          不是同一套算法，也不是同一套防护
        </div>
      </div>

    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 05 — AI                                                             */
/* ------------------------------------------------------------------ */
const CODE = [
  { text: "fn derive(secret: &[u8; 32]) -> PublicKey {", tone: "cyan" },
  { text: "    let k = Scalar::from_bytes(secret);", tone: "dim" },
  { text: "    let p = G.mul(k);", tone: "dim" },
  { text: "    PublicKey::from_point(p)", tone: "dim" },
  { text: "}", tone: "cyan" },
  { text: "", tone: "dim" },
  { text: "// 审计：输入长度、边界、随机源", tone: "mute" },
  { text: "fn verify(sig: &Signature, msg: &[u8]) -> bool {", tone: "cyan" },
  { text: "    let r = sig.r();", tone: "dim" },
  { text: "    let s = sig.s();", tone: "dim" },
  { text: "    r.checked_mul(s).is_some()", tone: "amber" },
  { text: "}", tone: "cyan" },
] as const;

export const ShotAi: React.FC<ShotProps> = () => {
  const frame = useCurrentFrame();
  const sweep = interpolate(frame % 110, [0, 110], [0, 1]);
  const marks = [
    { line: 3, label: "未校验输入" },
    { line: 9, label: "边界缺失" },
    { line: 10, label: "弱随机源" },
  ];

  return (
    <Stage accent="violet" seed="ai">
      <ShotChrome
        kicker="01 · 威胁"
        title="AI 能做什么，不能做什么"
        conclusion="AI：辅助发现与分析"
        index={5}
        total={17}
        accent={theme.colors.violet}
      />

      <Frame x={110} y={330} width={820} height={470} label="CODE REVIEW" color={theme.colors.violet} opacity={beat(frame, 6, 22)}>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${sweep * 100}%`,
              height: 120,
              background: `linear-gradient(180deg, transparent, ${theme.colors.violet}22, transparent)`,
              opacity: 0.9,
            }}
          />
          {CODE.map((line, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                gap: 18,
                padding: "0 26px",
                height: 33,
                alignItems: "center",
                fontFamily: mono,
                fontSize: 17,
                color:
                  line.tone === "cyan"
                    ? theme.colors.cyan
                    : line.tone === "amber"
                      ? theme.colors.amber
                      : line.tone === "mute"
                        ? theme.colors.inkMute
                        : theme.colors.inkDim,
                opacity: beat(frame, 10 + index * 2, 24 + index * 2),
              }}
            >
              <span style={{ width: 22, color: theme.colors.inkMute, fontSize: 14 }}>{index + 1}</span>
              <span style={{ whiteSpace: "pre" }}>{line.text}</span>
            </div>
          ))}
        </div>

        {marks.map((mark, index) => {
          const p = beat(frame, 42 + index * 10, 54 + index * 10);
          return (
            <div
              key={mark.label}
              style={{
                position: "absolute",
                left: 560,
                top: 36 + mark.line * 33,
                display: "flex",
                alignItems: "center",
                gap: 8,
                opacity: p,
                transform: `translateX(${(1 - p) * 14}px)`,
              }}
            >
              <div style={{ width: 0, height: 0, borderTop: "5px solid transparent", borderBottom: "5px solid transparent", borderRight: `8px solid ${theme.colors.amber}` }} />
              <div
                style={{
                  fontFamily: sans,
                  fontSize: 15,
                  color: theme.colors.amber,
                  background: "rgba(255,196,107,0.1)",
                  border: "1px solid rgba(255,196,107,0.35)",
                  padding: "3px 8px",
                  borderRadius: 3,
                }}
              >
                {mark.label}
              </div>
            </div>
          );
        })}
      </Frame>

      <Frame x={1000} y={330} width={820} height={470} label="KEY SPACE" opacity={beat(frame, 20, 36)}>
        <svg width="820" height="470" viewBox="0 0 820 470" style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(70 40)">
            <path
              d="M 0 390 H 690 M 0 390 V 0"
              stroke={theme.colors.lineStrong}
              strokeWidth="1"
              fill="none"
            />
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={`v${i}`} x1={i * 86} y1={0} x2={i * 86} y2={390} stroke={theme.colors.line} strokeWidth="1" />
            ))}
            {Array.from({ length: 5 }).map((_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 92} x2={690} y2={i * 92} stroke={theme.colors.line} strokeWidth="1" />
            ))}
            <path
              d="M 0 300 C 140 120, 300 90, 430 150 S 620 330, 690 250"
              fill="none"
              stroke={theme.colors.cyan}
              strokeWidth="2.5"
              strokeDasharray="900"
              strokeDashoffset={900 * (1 - beat(frame, 30, 70))}
              opacity={0.85}
            />
            {[0.32, 0.55, 0.7].map((t, index) => (
              <circle
                key={index}
                cx={690 * t}
                cy={300 - Math.sin(t * 3.4) * 120}
                r={4}
                fill={theme.colors.cyan}
                opacity={beat(frame, 50 + index * 6, 62 + index * 6)}
              />
            ))}
          </g>

          <g opacity={beat(frame, 64, 80)}>
            <path
              d="M 250 620 C 330 540, 470 520, 560 500"
              fill="none"
              stroke={theme.colors.danger}
              strokeWidth="1.8"
              strokeDasharray="8 8"
            />
            <g transform="translate(560 500)">
              <circle r="18" fill="#0B0F16" stroke={theme.colors.danger} strokeWidth="1.5" />
              <path d="M -6 -6 L 6 6 M 6 -6 L -6 6" stroke={theme.colors.danger} strokeWidth="2.5" />
            </g>
          </g>
        </svg>

        <div style={{ position: "absolute", left: 40, top: 396, fontFamily: mono, fontSize: 14, color: theme.colors.inkMute }}>
          x
        </div>
        <div style={{ position: "absolute", left: 40, top: 20, fontFamily: mono, fontSize: 14, color: theme.colors.inkMute }}>
          y² = x³ + 7
        </div>
      </Frame>

      <div
        style={{
          position: "absolute",
          left: 1000,
          top: 842,
          display: "flex",
          alignItems: "center",
          gap: 12,
          opacity: beat(frame, 78, 94),
        }}
      >
        <div
          style={{
            fontFamily: sans,
            fontSize: 21,
            color: theme.colors.danger,
            textDecoration: "line-through",
            textDecorationThickness: 2,
          }}
        >
          AI 直接从公钥算出私钥
        </div>
        <div style={{ fontFamily: mono, fontSize: 15, color: theme.colors.inkMute }}>尚未发生</div>
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 06 — quantum / Shor                                                 */
/* ------------------------------------------------------------------ */
export const ShotQuantum: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const crack = fraction(frame, duration, 0.42, 0.68);
  const spin = frame * 0.4;

  return (
    <Stage accent="violet" seed="quantum">
      <div
        style={{
          position: "absolute",
          right: 60,
          top: 700,
          fontFamily: mono,
          fontSize: 150,
          fontWeight: 600,
          letterSpacing: "0.04em",
          color: theme.colors.violet,
          opacity: 0.05,
        }}
      >
        SHOR
      </div>

      <ShotChrome
        kicker="01 · 威胁"
        title="真正的长期变量：量子计算"
        conclusion="Shor：理论上威胁公钥密码"
        index={6}
        total={17}
        accent={theme.colors.violet}
      />

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="q-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={theme.colors.violet} stopOpacity="0.5" />
            <stop offset="70%" stopColor={theme.colors.violet} stopOpacity="0.06" />
            <stop offset="100%" stopColor={theme.colors.violet} stopOpacity="0" />
          </radialGradient>
          <filter id="q-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g transform="translate(470 620)" opacity={beat(frame, 6, 24)}>
          <circle r="240" fill="url(#q-core)" />
          {[230, 186, 142].map((r, index) => (
            <circle
              key={r}
              r={r}
              fill="none"
              stroke={theme.colors.violet}
              strokeWidth={index === 0 ? 1 : 1.4}
              strokeDasharray={index === 0 ? "3 9" : undefined}
              opacity={0.45}
              transform={`rotate(${spin * (index % 2 === 0 ? 1 : -1.4)})`}
            />
          ))}
          <g transform={`rotate(${spin * 0.7})`}>
            {Array.from({ length: 24 }).map((_, index) => {
              const angle = (index / 24) * Math.PI * 2;
              return (
                <g key={index}>
                  <circle
                    cx={Math.cos(angle) * 98}
                    cy={Math.sin(angle) * 98}
                    r={2.4 + 2.6 * Math.abs(Math.sin(angle + frame * 0.06))}
                    fill={theme.colors.violet}
                    opacity={0.3 + 0.6 * Math.abs(Math.sin(angle + frame * 0.06))}
                  />
                </g>
              );
            })}
          </g>
          <rect x="-58" y="-58" width="116" height="116" rx="10" fill="rgba(10,12,24,0.85)" stroke={theme.colors.violet} strokeWidth="1.6" />
          <text x="0" y="-4" textAnchor="middle" fontFamily={mono} fontSize="20" fill={theme.colors.violet}>
            QPU
          </text>
          <text x="0" y="22" textAnchor="middle" fontFamily={mono} fontSize="13" fill={theme.colors.inkDim}>
            ~10 mK
          </text>
          <circle r="310" fill="none" stroke={theme.colors.violet} strokeWidth="1" opacity={0.12 + 0.1 * Math.sin(frame * 0.06)} />
        </g>

        {/* chain of locks */}
        {[0, 1, 2].map((index) => {
          const x = 900 + index * 300;
          const broken = crack > 0.15 + index * 0.18;
          const color = broken ? theme.colors.danger : theme.colors.cyan;
          return (
            <g key={index} opacity={beat(frame, 20 + index * 4, 36 + index * 4)}>
              <rect x={x} y={548} width="210" height="154" rx="10" fill="rgba(8,13,22,0.92)" stroke={color} strokeWidth="1.4" opacity={0.95} />
              <g transform={`translate(${x + 105} 604)`}>
                <path d="M -18 -2 v -14 a 18 18 0 0 1 36 0 v 14" fill="none" stroke={color} strokeWidth="4" opacity={broken ? 0.55 : 1} />
                <rect x="-26" y="0" width="52" height="38" rx="5" fill="none" stroke={color} strokeWidth="4" opacity={broken ? 0.55 : 1} />
                {broken ? (
                  <g stroke={theme.colors.danger} strokeWidth="2.5" strokeLinecap="round">
                    <path d="M -12 -16 l 8 12 l -6 8 l 9 12" fill="none" opacity={crack} />
                    <path d="M 14 -18 l -7 10 l 8 9 l -6 10" fill="none" opacity={crack} />
                  </g>
                ) : null}
              </g>
              <text x={x + 105} y={684} textAnchor="middle" fontFamily={mono} fontSize="13" fill={theme.colors.inkMute} letterSpacing="2">
                {["KEY A", "KEY B", "KEY C"][index]}
              </text>
            </g>
          );
        })}

        {[0, 1].map((index) => (
          <line
            key={index}
            x1={1090 + index * 300}
            y1={625}
            x2={1200 + index * 300}
            y2={625}
            stroke={theme.colors.lineStrong}
            strokeWidth="2"
            strokeDasharray="3 8"
            opacity={0.7 * beat(frame, 30, 46)}
          />
        ))}
      </svg>

      <div
        style={{
          position: "absolute",
          left: 900,
          top: 760,
          display: "flex",
          gap: 12,
          opacity: beat(frame, 56, 74),
        }}
      >
        <Chip color={theme.colors.danger} size={16}>椭圆曲线私钥可被推导</Chip>
        <Chip color={theme.colors.inkMute} size={16}>前提：足够强大的容错量子计算机</Chip>
      </div>

      <div
        style={{
          position: "absolute",
          left: 900,
          top: 470,
          fontFamily: sans,
          fontSize: 22,
          color: theme.colors.inkDim,
          opacity: beat(frame, 44, 60),
        }}
      >
        一旦签名失守，历史暴露的公钥都可能被利用
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 07 — blast radius                                                   */
/* ------------------------------------------------------------------ */
export const ShotBlast: React.FC<ShotProps> = () => {
  const frame = useCurrentFrame();
  const items = [
    { angle: -158, label: "银行 TLS / 证书" },
    { angle: -22, label: "互联网通信" },
    { angle: 34, label: "代码签名" },
    { angle: 146, label: "政府与企业系统" },
    { angle: 92, label: "Bitcoin 钱包" },
  ];

  return (
    <Stage accent="amber" seed="blast">
      <ShotChrome
        kicker="01 · 威胁"
        title="受影响的不只是比特币"
        conclusion="整个公钥密码体系都在射程内"
        index={7}
        total={17}
        accent={theme.colors.amber}
      />

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="blast-core" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={theme.colors.amber} stopOpacity="0.28" />
            <stop offset="100%" stopColor={theme.colors.amber} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="960" cy="640" r="360" fill="url(#blast-core)" opacity={beat(frame, 4, 26)} />

        {[210, 300, 390].map((radius, index) => {
          const p = beat(frame, 18 + index * 12, 40 + index * 12);
          return (
            <circle
              key={radius}
              cx="960"
              cy="640"
              r={radius * (0.86 + 0.14 * p)}
              fill="none"
              stroke={index === 0 ? theme.colors.amber : theme.colors.lineStrong}
              strokeWidth={index === 0 ? 1.6 : 1}
              strokeDasharray={index === 0 ? undefined : "4 10"}
              opacity={p * (index === 0 ? 0.7 : 0.5)}
            />
          );
        })}

        <g opacity={beat(frame, 6, 24)}>
          <circle cx="960" cy="640" r="96" fill="rgba(10,14,22,0.9)" stroke={theme.colors.amber} strokeWidth="1.6" />
          <text x="960" y="628" textAnchor="middle" fontFamily={sans} fontSize="23" fill={theme.colors.ink}>
            公钥密码
          </text>
          <text x="960" y="660" textAnchor="middle" fontFamily={mono} fontSize="14" fill={theme.colors.amber} letterSpacing="2">
            ECC / RSA
          </text>
        </g>

        {items.map((item, index) => {
          const angle = (item.angle * Math.PI) / 180;
          const radius = 300;
          const x = 960 + Math.cos(angle) * radius;
          const y = 640 + Math.sin(angle) * radius * 0.78;
          const p = beat(frame, 34 + index * 8, 52 + index * 8);
          return (
            <g key={item.label} opacity={p}>
              <line x1="960" y1="640" x2={x} y2={y} stroke={theme.colors.lineStrong} strokeWidth="1" strokeDasharray="3 7" opacity="0.7" />
              <circle cx={x} cy={y} r="7" fill={theme.colors.amber} />
              <circle cx={x} cy={y} r="16" fill="none" stroke={theme.colors.amber} strokeWidth="1" opacity={0.4} />
              <text
                x={x + (Math.cos(angle) > 0 ? 26 : -26)}
                y={y + 6}
                textAnchor={Math.cos(angle) > 0 ? "start" : "end"}
                fontFamily={sans}
                fontSize="20"
                fill={theme.colors.ink}
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div
        style={{
          position: "absolute",
          left: 960,
          top: 306,
          marginLeft: -260,
          width: 520,
          textAlign: "center",
          fontFamily: mono,
          fontSize: 15,
          letterSpacing: "0.22em",
          color: theme.colors.inkMute,
          opacity: beat(frame, 30, 46),
        }}
      >
        SAME CRYPTO FAMILY, MANY SYSTEMS
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 08 — signatures vs hashes                                           */
/* ------------------------------------------------------------------ */
export const ShotHash: React.FC<ShotProps> = () => {
  const frame = useCurrentFrame();
  const hex = pseudoHex("sha", 24);

  return (
    <Stage accent="cyan" seed="hash">
      <ShotChrome
        kicker="01 · 威胁"
        title="SHA-256 并非同一件事"
        conclusion="签名风险 ≠ 哈希加速"
        index={8}
        total={17}
      />

      <div style={{ position: "absolute", left: 92, right: 92, top: 356, height: 1, background: theme.colors.line }} />

      <div style={{ position: "absolute", left: 110, top: 400, width: 700 }}>
        <div style={{ fontFamily: sans, fontSize: 30, fontWeight: 700, color: theme.colors.ink }}>数字签名</div>
        <div style={{ marginTop: 6, fontFamily: mono, fontSize: 15, letterSpacing: "0.14em", color: theme.colors.inkMute }}>
          ECDSA / SCHNORR · secp256k1
        </div>
      </div>

      <div style={{ position: "absolute", left: 110, top: 700, width: 700 }}>
        <div style={{ fontFamily: sans, fontSize: 30, fontWeight: 700, color: theme.colors.ink }}>哈希函数</div>
        <div style={{ marginTop: 6, fontFamily: mono, fontSize: 15, letterSpacing: "0.14em", color: theme.colors.inkMute }}>
          SHA-256 · 工作量证明 / 地址
        </div>
      </div>

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(860 462)" opacity={beat(frame, 20, 40)}>
          <circle r="54" fill="rgba(8,13,22,0.9)" stroke={theme.colors.danger} strokeWidth="1.6" />
          <path d="M -18 4 v -16 a 18 18 0 0 1 36 0 v 16" fill="none" stroke={theme.colors.danger} strokeWidth="4" />
          <rect x="-26" y="4" width="52" height="36" rx="4" fill="none" stroke={theme.colors.danger} strokeWidth="4" />
          <path d="M -10 -6 l 7 12 l -5 8 l 8 12" fill="none" stroke={theme.colors.danger} strokeWidth="2" opacity={beat(frame, 46, 66)} />
          <path d="M 14 -8 l -6 10 l 7 8 l -5 10" fill="none" stroke={theme.colors.danger} strokeWidth="2" opacity={beat(frame, 50, 70)} />
        </g>

        <g transform="translate(860 762)" opacity={beat(frame, 34, 54)}>
          <circle r="54" fill="rgba(8,13,22,0.9)" stroke={theme.colors.cyan} strokeWidth="1.6" />
          <path d="M 0 -30 l 26 12 v 18 c 0 18 -12 28 -26 34 c -14 -6 -26 -16 -26 -34 v -18 z" fill="none" stroke={theme.colors.cyan} strokeWidth="2.4" />
          <path d="M -10 4 l 8 9 l 16 -18" fill="none" stroke={theme.colors.ok} strokeWidth="2.6" />
        </g>

        <g opacity={beat(frame, 24, 44)}>
          <line x1="930" y1="462" x2="1090" y2="462" stroke={theme.colors.lineStrong} strokeWidth="1.4" strokeDasharray="5 7" />
          <text x="1100" y="452" fontFamily={mono} fontSize="15" fill={theme.colors.danger} letterSpacing="1.6">
            Shor → 签名可被伪造
          </text>
        </g>
        <g opacity={beat(frame, 44, 64)}>
          <line x1="930" y1="762" x2="1090" y2="762" stroke={theme.colors.lineStrong} strokeWidth="1.4" strokeDasharray="5 7" />
          <text x="1100" y="752" fontFamily={mono} fontSize="15" fill={theme.colors.cyan} letterSpacing="1.6">
            Grover → 搜索加速 √N
          </text>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: 1380,
          top: 404,
          width: 430,
          padding: "26px 28px",
          border: `1px solid ${theme.colors.danger}44`,
          background: "rgba(255,107,129,0.07)",
          opacity: beat(frame, 60, 78),
        }}
      >
        <div style={{ fontFamily: sans, fontSize: 21, color: theme.colors.ink }}>签名体系失效</div>
        <div style={{ marginTop: 8, fontFamily: sans, fontSize: 17, color: theme.colors.inkDim, lineHeight: 1.6 }}>
          攻击者可伪造“符合旧规则”的授权
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 1380,
          top: 704,
          width: 430,
          padding: "26px 28px",
          border: `1px solid ${theme.colors.cyan}44`,
          background: "rgba(61,225,255,0.06)",
          opacity: beat(frame, 70, 88),
        }}
      >
        <div style={{ fontFamily: sans, fontSize: 21, color: theme.colors.ink }}>哈希并未被直接攻破</div>
        <div style={{ marginTop: 8, fontFamily: sans, fontSize: 17, color: theme.colors.inkDim, lineHeight: 1.6 }}>
          只是搜索空间变小，不是一键失效
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 820,
          top: 596,
          fontFamily: mono,
          fontSize: 56,
          color: theme.colors.inkMute,
          opacity: beat(frame, 74, 90),
        }}
      >
        ≠
      </div>

      <div style={{ position: "absolute", left: 1400, top: 356, fontFamily: mono, fontSize: 15, color: theme.colors.cyan, opacity: 0.5 }}>
        {hex}
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 09 — boundary                                                       */
/* ------------------------------------------------------------------ */
export const ShotBoundary: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const sweep = fraction(frame, duration, 0.18, 0.66);
  const beamX = 560 + sweep * 1200;
  const shatter = fraction(frame, duration, 0.22, 0.62);
  const keyScale = 1.28;

  const nodes = Array.from({ length: 28 }).map((_, index) => ({
    x: 820 + ((index * 211) % 960),
    y: 300 + ((index * 167) % 580),
  }));

  return (
    <Stage accent="cyan" seed="boundary" particles={false}>
      <ShotChrome
        kicker="01 · 威胁"
        title="量子计算不是万能钥匙"
        conclusion="它改写的是安全边界"
        index={9}
        total={17}
      />

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="beam-column" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1080">
            <stop offset="0%" stopColor={theme.colors.cyan} stopOpacity="0" />
            <stop offset="30%" stopColor={theme.colors.cyan} stopOpacity="0.3" />
            <stop offset="70%" stopColor={theme.colors.cyan} stopOpacity="0.3" />
            <stop offset="100%" stopColor={theme.colors.cyan} stopOpacity="0" />
          </linearGradient>
          <filter id="boundary-glow" x="-80%" y="-40%" width="260%" height="180%">
            <feGaussianBlur stdDeviation="9" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* network on the right */}
        {nodes.map((node, index) => {
          const passed = node.x < beamX;
          return (
            <g key={index} opacity={passed ? 0.18 : 0.9}>
              {index > 0 && index % 2 === 1 ? (
                <line x1={node.x} y1={node.y} x2={nodes[index - 1].x} y2={nodes[index - 1].y} stroke={theme.colors.cyan} strokeWidth="0.9" opacity="0.3" />
              ) : null}
              {index > 3 && index % 5 === 0 ? (
                <line x1={node.x} y1={node.y} x2={nodes[index - 3].x} y2={nodes[index - 3].y} stroke={theme.colors.cyan} strokeWidth="0.7" opacity="0.16" />
              ) : null}
              <circle cx={node.x} cy={node.y} r="3.6" fill={theme.colors.cyan} />
            </g>
          );
        })}

        {/* ghost of the intact key */}
        <g
          transform={`translate(330 620) scale(${keyScale})`}
          opacity={0.22 * beat(frame, 6, 24)}
          stroke={theme.colors.cyan}
          strokeWidth="1.2"
          strokeDasharray="4 9"
          fill="none"
        >
          <circle r="62" />
          <circle r="20" />
          <path d="M 62 0 H 300" />
          <path d="M 250 0 V 44" />
          <path d="M 292 0 V 34" />
        </g>

        {/* the key, splitting as the boundary leaves it */}
        <g transform={`translate(330 620) scale(${keyScale})`} opacity={beat(frame, 6, 24)}>
          <g stroke={theme.colors.amber} strokeWidth="9" fill="none" strokeLinecap="round">
            <g transform={`translate(${-shatter * 18} ${-shatter * 14}) rotate(${-shatter * 5})`}>
              <circle r="62" />
              <circle r="20" opacity="0.75" />
            </g>
            <g transform={`translate(${shatter * 16} ${shatter * 20})`} opacity={1 - shatter * 0.2}>
              <path d="M 62 0 H 300" />
            </g>
            <g transform={`translate(${shatter * 60} ${-shatter * 28}) rotate(${shatter * 8} 260 0)`} opacity={1 - shatter * 0.2}>
              <path d="M 250 0 V 44" />
              <path d="M 292 0 V 34" />
            </g>
          </g>

          {Array.from({ length: 44 }).map((_, index) => {
            const angle = (index / 44) * Math.PI * 2;
            const drift = (40 + ((index * 53) % 240)) * shatter;
            return (
              <circle
                key={index}
                cx={150 + Math.cos(angle) * drift + shatter * 120}
                cy={Math.sin(angle) * drift * 0.8}
                r={1.4 + (index % 3)}
                fill={theme.colors.amber}
                opacity={0.85 * (1 - shatter) * beat(frame, 10, 26)}
              />
            );
          })}
        </g>

        {/* boundary */}
        <g opacity={beat(frame, 10, 28)}>
          <rect x={beamX - 26} y="250" width="52" height="690" fill="url(#beam-column)" opacity="0.4" />
          <line x1={beamX} y1="248" x2={beamX} y2="940" stroke={theme.colors.cyan} strokeWidth="2" filter="url(#boundary-glow)" />
          <line x1={beamX} y1="248" x2={beamX} y2="940" stroke="#EAF6FF" strokeWidth="0.8" opacity="0.9" />
          <line x1={beamX - 40} y1="248" x2={beamX - 40} y2="940" stroke={theme.colors.cyan} strokeWidth="0.6" opacity="0.25" />
          <line x1={beamX + 40} y1="248" x2={beamX + 40} y2="940" stroke={theme.colors.cyan} strokeWidth="0.6" opacity="0.25" />
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: Math.min(beamX + 20, 1560),
          top: 292,
          fontFamily: mono,
          fontSize: 15,
          letterSpacing: "0.24em",
          color: theme.colors.cyan,
          opacity: beat(frame, 14, 32) * 0.9,
          whiteSpace: "nowrap",
        }}
      >
        SECURITY BOUNDARY
      </div>

      <div
        style={{
          position: "absolute",
          left: 940,
          top: 912,
          fontFamily: mono,
          fontSize: 14,
          letterSpacing: "0.2em",
          color: theme.colors.inkMute,
          opacity: beat(frame, 48, 66),
        }}
      >
        NETWORK STILL RUNNING — RULES MUST EVOLVE
      </div>
    </Stage>
  );
};
