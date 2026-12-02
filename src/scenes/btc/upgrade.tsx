import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { Stage } from "../../components/Stage";
import { theme, VIDEO } from "../../theme";
import { beat, Chip, fraction, Frame, pseudoHex, ShotChrome } from "./chrome";
import type { ShotProps } from "./threat";

const mono = theme.fonts.mono;
const sans = theme.fonts.sans;

/* ------------------------------------------------------------------ */
/* shared: a BIP page card                                             */
/* ------------------------------------------------------------------ */
const BipCard: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  number: string;
  title: string;
  status: "Deployed" | "Draft";
  meta: string;
  summary: string[];
  footer?: string;
  delay?: number;
  frame: number;
}> = ({ x, y, width, height, number, title, status, meta, summary, footer, delay = 6, frame }) => {
  const enter = beat(frame, delay, delay + 22, Easing.out(Easing.cubic));
  const statusColor = status === "Deployed" ? theme.colors.ok : theme.colors.amber;
  const pulse = 0.75 + 0.25 * Math.sin(frame * 0.12);

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 26}px)`,
      }}
    >
      <Frame
        x={0}
        y={0}
        width={width}
        height={height}
        color={statusColor}
        opacity={1}
        style={{
          background: "linear-gradient(155deg, rgba(12,19,31,0.97), rgba(5,9,16,0.95))",
          boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "0 22px",
            height: 52,
            borderBottom: `1px solid ${theme.colors.line}`,
            background: "rgba(255,255,255,0.015)",
          }}
        >
          <div style={{ width: 9, height: 9, borderRadius: 9, background: "#FF6B6B", opacity: 0.55 }} />
          <div style={{ width: 9, height: 9, borderRadius: 9, background: "#FFC46B", opacity: 0.55 }} />
          <div style={{ width: 9, height: 9, borderRadius: 9, background: "#4BE3A2", opacity: 0.55 }} />
          <div
            style={{
              marginLeft: 14,
              flex: 1,
              height: 28,
              borderRadius: 4,
              border: `1px solid ${theme.colors.line}`,
              display: "flex",
              alignItems: "center",
              padding: "0 12px",
              fontFamily: mono,
              fontSize: 13,
              color: theme.colors.inkMute,
              letterSpacing: "0.04em",
            }}
          >
            bitcoin.org/bip/{number.replace("BIP-", "")}
          </div>
        </div>

        <div style={{ padding: "28px 32px 0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontFamily: mono, fontSize: 15, letterSpacing: "0.2em", color: theme.colors.inkMute }}>
              {number}
            </div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 12px",
                borderRadius: 4,
                border: `1px solid ${statusColor}66`,
                background: `${statusColor}1A`,
                color: statusColor,
                fontFamily: mono,
                fontSize: 14,
                letterSpacing: "0.14em",
                opacity: 1,
                boxShadow: status === "Deployed" ? `0 0 22px ${statusColor}44` : undefined,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: 6, background: statusColor, opacity: pulse }} />
              {status}
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              fontFamily: sans,
              fontSize: 38,
              lineHeight: 1.24,
              fontWeight: 700,
              color: theme.colors.ink,
              letterSpacing: "-0.01em",
            }}
          >
            {title}
          </div>

          <div style={{ marginTop: 10, fontFamily: mono, fontSize: 14, color: theme.colors.inkMute, letterSpacing: "0.08em" }}>
            {meta}
          </div>

          <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 10 }}>
            {summary.map((line) => (
              <div key={line} style={{ display: "flex", gap: 10, fontFamily: sans, fontSize: 19, color: theme.colors.ink, opacity: 0.82, lineHeight: 1.55 }}>
                <div style={{ marginTop: 9, width: 5, height: 5, background: statusColor, flexShrink: 0 }} />
                {line}
              </div>
            ))}
          </div>
        </div>

        {footer ? (
          <div
            style={{
              position: "absolute",
              left: 32,
              right: 32,
              bottom: 22,
              display: "flex",
              alignItems: "center",
              gap: 10,
              paddingTop: 14,
              borderTop: `1px solid ${theme.colors.line}`,
              fontFamily: mono,
              fontSize: 12,
              letterSpacing: "0.14em",
              color: theme.colors.inkMute,
            }}
          >
            <span style={{ width: 5, height: 5, background: statusColor, opacity: 0.8 }} />
            {footer}
          </div>
        ) : null}
      </Frame>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 10 — forged signature                                               */
/* ------------------------------------------------------------------ */
export const ShotForged: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const stolen = Math.floor(beat(frame, 42, 74) * 124) / 10;
  const accepted = fraction(frame, duration, 0.16, 0.3);
  const rows = [
    { id: "9c41…a0f2", value: "0.008" },
    { id: "3f9a…c21e", value: "12.400", forged: true },
    { id: "b771…4d19", value: "0.120" },
    { id: "e2c0…88aa", value: "0.640" },
    { id: "71bd…0c3e", value: "0.002" },
  ];

  return (
    <Stage accent="amber" seed="forged">
      <ShotChrome
        kicker="02 · 升级"
        title="如果旧签名真的失守"
        conclusion="资产可能被盗，但链不会被改写"
        index={10}
        total={17}
        accent={theme.colors.amber}
      />

      <Frame x={110} y={350} width={720} height={420} label="MEMPOOL" color={theme.colors.amber} opacity={beat(frame, 6, 22)}>
        <div style={{ padding: "22px 24px 0" }}>
          {rows.map((row, index) => {
            const isForged = Boolean(row.forged);
            const highlight = isForged ? beat(frame, 24, 38) : 0.25;
            return (
              <div
                key={row.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 14px",
                  marginBottom: 8,
                  border: `1px solid ${isForged ? theme.colors.amber : theme.colors.line}`,
                  background: isForged ? `rgba(255,196,107,${0.06 + highlight * 0.1})` : "transparent",
                  opacity: 0.45 + (isForged ? 0.55 : 0),
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: mono, fontSize: 15, color: theme.colors.inkDim }}>
                  <span style={{ color: theme.colors.inkMute }}>{String(index + 1).padStart(2, "0")}</span>
                  {row.id}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ fontFamily: mono, fontSize: 14, color: theme.colors.inkDim }}>{row.value} BTC</span>
                  {isForged ? (
                    <span
                      style={{
                        fontFamily: mono,
                        fontSize: 12,
                        letterSpacing: "0.1em",
                        color: accepted > 0.3 ? theme.colors.danger : theme.colors.amber,
                        border: `1px solid ${accepted > 0.3 ? theme.colors.danger : theme.colors.amber}55`,
                        padding: "3px 7px",
                      }}
                    >
                      {accepted > 0.3 ? "旧规则接受" : "签名伪造"}
                    </span>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </Frame>

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <marker id="forged-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
            <path d="M 0 0 L 9 4.5 L 0 9 z" fill={theme.colors.amber} />
          </marker>
        </defs>
        <path
          d="M 850 520 H 930"
          stroke={theme.colors.amber}
          strokeWidth="2"
          fill="none"
          strokeDasharray="80"
          strokeDashoffset={80 * (1 - accepted)}
          markerEnd="url(#forged-arrow)"
          opacity={0.85}
        />
      </svg>

      <div style={{ position: "absolute", left: 960, top: 388, display: "flex", gap: 14 }}>
        {[0, 1, 2, 3].map((index) => {
          const p = beat(frame, 10 + index * 6, 26 + index * 6);
          const isTarget = index === 3;
          return (
            <div
              key={index}
              style={{
                width: 196,
                height: 180,
                border: `1px solid ${isTarget ? theme.colors.amber : theme.colors.line}`,
                background: "rgba(10,16,26,0.75)",
                padding: "18px 16px",
                opacity: p,
                transform: `translateY(${(1 - p) * 16}px)`,
                position: "relative",
              }}
            >
              <div style={{ fontFamily: mono, fontSize: 12, color: theme.colors.inkMute, letterSpacing: "0.16em" }}>
                BLOCK {index + 1}
              </div>
              <div style={{ marginTop: 10, fontFamily: mono, fontSize: 12, color: theme.colors.inkDim, wordBreak: "break-all", lineHeight: 1.6 }}>
                {pseudoHex(`block-${index}`, 26)}
              </div>
              <div style={{ position: "absolute", left: 16, bottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 18,
                    height: 18,
                    border: `1px solid ${theme.colors.ok}66`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: theme.colors.ok,
                    fontSize: 12,
                  }}
                >
                  ✓
                </div>
                <span style={{ fontFamily: mono, fontSize: 11, color: theme.colors.inkMute }}>LINKED</span>
              </div>
              {isTarget ? (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    border: `1px solid ${theme.colors.amber}`,
                    opacity: accepted * 0.6,
                    boxShadow: `inset 0 0 40px ${theme.colors.amber}22`,
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          left: 960,
          top: 620,
          width: 800,
          display: "flex",
          gap: 10,
          opacity: beat(frame, 52, 70),
        }}
      >
        <Chip color={theme.colors.ok} size={15}>历史区块不可改写</Chip>
        <Chip color={theme.colors.ok} size={15}>2100 万上限不变</Chip>
        <Chip color={theme.colors.ok} size={15}>无法凭空造币</Chip>
      </div>

      <div
        style={{
          position: "absolute",
          left: 110,
          top: 806,
          display: "flex",
          alignItems: "baseline",
          gap: 16,
          opacity: beat(frame, 40, 58),
        }}
      >
        <span style={{ fontFamily: sans, fontSize: 19, color: theme.colors.inkDim }}>受影响地址余额</span>
        <span style={{ fontFamily: mono, fontSize: 30, color: theme.colors.amber }}>{stolen.toFixed(1)} BTC</span>
        <span style={{ fontFamily: mono, fontSize: 14, color: theme.colors.inkMute }}>被转出</span>
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 11 — central vs distributed                                         */
/* ------------------------------------------------------------------ */
export const ShotCentral: React.FC<ShotProps> = () => {
  const frame = useCurrentFrame();
  const rotate = frame * 0.06;
  const adopted = Math.floor(beat(frame, 40, 86) * 14);

  return (
    <Stage accent="cyan" seed="central">
      <ShotChrome
        kicker="02 · 升级"
        title="银行能统一升级，比特币不能"
        conclusion="银行集中管理 / Bitcoin 分布式协调"
        index={11}
        total={17}
      />

      <div style={{ position: "absolute", left: 930, top: 300, width: 1, height: 600, background: `linear-gradient(180deg, transparent, ${theme.colors.lineStrong}, transparent)` }} />

      <Frame x={110} y={330} width={680} height={500} label="BANK OPS" color={theme.colors.violet} opacity={beat(frame, 6, 22)}>
        <div style={{ padding: "30px 30px 0" }}>
          <div style={{ fontFamily: sans, fontSize: 26, fontWeight: 700, color: theme.colors.ink }}>统一更新密钥与证书</div>
          {["核心账务系统", "网银 / 手机银行", "ATM 与清算网关"].map((row, index) => {
            const p = beat(frame, 22 + index * 8, 36 + index * 8);
            return (
              <div
                key={row}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: 16,
                  padding: "12px 16px",
                  border: `1px solid ${theme.colors.line}`,
                  fontFamily: sans,
                  fontSize: 19,
                  color: theme.colors.inkDim,
                  opacity: p,
                }}
              >
                {row}
                <span style={{ color: theme.colors.ok, fontFamily: mono, fontSize: 14 }}>ROTATED ✓</span>
              </div>
            );
          })}

          <div
            style={{
              marginTop: 26,
              height: 44,
              border: `1px solid ${theme.colors.violet}55`,
              background: "rgba(143,123,255,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: sans,
              fontSize: 18,
              color: theme.colors.violet,
              opacity: beat(frame, 46, 60),
            }}
          >
            一次下发 · 全网生效
          </div>
        </div>
      </Frame>

      <div style={{ position: "absolute", left: 110, top: 856, fontFamily: sans, fontSize: 17, color: theme.colors.inkMute, opacity: beat(frame, 56, 72) }}>
        机构还可以暂停服务、冻结异常账户
      </div>

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(1420 610)" opacity={beat(frame, 12, 30)}>
          <circle r="300" fill="none" stroke={theme.colors.line} strokeWidth="1" strokeDasharray="3 9" />
          <circle r="236" fill="none" stroke={theme.colors.line} strokeWidth="1" opacity="0.6" />
          {Array.from({ length: 14 }).map((_, index) => {
            const angle = (index / 14) * Math.PI * 2 + rotate;
            const x = Math.cos(angle) * 270;
            const y = Math.sin(angle) * 270;
            const on = index < adopted;
            return (
              <g key={index}>
                <line x1="0" y1="0" x2={x} y2={y} stroke={on ? theme.colors.cyan : theme.colors.line} strokeWidth="1" opacity={on ? 0.35 : 0.18} />
                <circle cx={x} cy={y} r={on ? 9 : 6} fill={on ? theme.colors.cyan : theme.colors.inkMute} opacity={on ? 0.95 : 0.45} />
                {on ? <circle cx={x} cy={y} r="18" fill="none" stroke={theme.colors.cyan} strokeWidth="1" opacity="0.25" /> : null}
              </g>
            );
          })}

          <g opacity={beat(frame, 30, 48)}>
            <circle r="64" fill="rgba(6,10,18,0.9)" stroke={theme.colors.inkMute} strokeWidth="1" strokeDasharray="4 6" />
            <path d="M -20 0 H 20 M 0 -20 V 20" stroke={theme.colors.danger} strokeWidth="2" opacity="0.8" />
            <circle r="64" fill="none" stroke={theme.colors.danger} strokeWidth="1" opacity="0.35" />
          </g>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: 1420,
          top: 928,
          width: 400,
          marginLeft: -200,
          textAlign: "center",
          opacity: beat(frame, 34, 52),
        }}
      >
        <div style={{ fontFamily: sans, fontSize: 21, color: theme.colors.ink }}>没有中央控制台</div>
        <div style={{ marginTop: 4, fontFamily: mono, fontSize: 13, letterSpacing: "0.16em", color: theme.colors.inkMute }}>
          NO ONE PRESSES UPGRADE FOR ALL
        </div>
      </div>

      <div style={{ position: "absolute", left: 1000, top: 330, display: "flex", gap: 8, opacity: beat(frame, 44, 62) }}>
        <Chip size={14}>{adopted} / 14 节点已更新</Chip>
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 12 — BIP process                                                    */
/* ------------------------------------------------------------------ */
const STAGES = ["提出", "讨论", "实现", "审查", "测试", "协调"];

export const ShotBipFlow: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const travel = fraction(frame, duration, 0.12, 0.86);
  const docX = 190 + travel * 1560;
  const activeStage = Math.min(5, Math.floor(travel * 6));

  return (
    <Stage accent="cyan" seed="bipflow">
      <ShotChrome
        kicker="02 · 升级"
        title="但规则不是不能改：BIP"
        conclusion="公开讨论 → 审查 → 测试 → 协调"
        index={12}
        total={17}
      />

      <div style={{ position: "absolute", left: 190, top: 640, width: 1560, height: 1, background: theme.colors.line }} />
      <div
        style={{
          position: "absolute",
          left: 190,
          top: 640,
          width: 1560 * travel,
          height: 1,
          background: theme.colors.cyan,
          boxShadow: `0 0 18px ${theme.colors.cyan}`,
        }}
      />

      {STAGES.map((stage, index) => {
        const x = 190 + (index / 5) * 1560;
        const reached = travel >= index / 5 - 0.02;
        return (
          <div key={stage} style={{ position: "absolute", left: x - 60, top: 568, width: 120, textAlign: "center" }}>
            <div
              style={{
                margin: "0 auto",
                width: 56,
                height: 56,
                borderRadius: 56,
                border: `1px solid ${reached ? theme.colors.cyan : theme.colors.lineStrong}`,
                background: reached ? "rgba(61,225,255,0.12)" : "rgba(8,13,22,0.9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: mono,
                fontSize: 16,
                color: reached ? theme.colors.cyan : theme.colors.inkMute,
                boxShadow: reached ? `0 0 26px ${theme.colors.cyan}44` : undefined,
              }}
            >
              {String(index + 1).padStart(2, "0")}
            </div>
            <div style={{ marginTop: 14, fontFamily: sans, fontSize: 21, color: reached ? theme.colors.ink : theme.colors.inkMute }}>
              {stage}
            </div>
          </div>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: docX - 74,
          top: 426,
          width: 148,
          padding: "14px 12px",
          border: `1px solid ${theme.colors.cyan}66`,
          background: "rgba(8,14,24,0.95)",
          boxShadow: `0 18px 50px rgba(0,0,0,0.5)`,
        }}
      >
        <div style={{ fontFamily: mono, fontSize: 12, color: theme.colors.inkMute, letterSpacing: "0.16em" }}>BIP</div>
        <div style={{ marginTop: 4, fontFamily: sans, fontSize: 20, fontWeight: 700, color: theme.colors.ink }}>提案文档</div>
        <div style={{ marginTop: 10, height: 3, width: "100%", background: theme.colors.line }}>
          <div style={{ height: 3, width: `${((activeStage + 1) / 6) * 100}%`, background: theme.colors.cyan }} />
        </div>
      </div>

      <div style={{ position: "absolute", left: 190, top: 790, maxWidth: 900, opacity: beat(frame, 30, 48) }}>
        <div style={{ fontFamily: sans, fontSize: 22, color: theme.colors.inkDim, lineHeight: 1.7 }}>
          任何人都可以提出。但要让网络真的采用，需要实现、审查与协调。
        </div>
        <div style={{ marginTop: 10, fontFamily: mono, fontSize: 14, letterSpacing: "0.14em", color: theme.colors.inkMute }}>
          不是开发者投票，也不是矿工单方面决定
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          right: 150,
          top: 742,
          display: "flex",
          alignItems: "center",
          gap: 10,
          opacity: beat(frame, 80, 96),
          transform: `scale(${0.9 + beat(frame, 80, 96) * 0.1})`,
        }}
      >
        <Chip color={theme.colors.ok} filled size={16}>广泛共识 → 新规则</Chip>
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 13 — deployed upgrades                                              */
/* ------------------------------------------------------------------ */
export const ShotDeployed: React.FC<ShotProps> = () => {
  const frame = useCurrentFrame();

  return (
    <Stage accent="cyan" seed="deployed">
      <ShotChrome
        kicker="02 · 升级"
        title="这不是第一次升级"
        conclusion="BIP-141 / BIP-341：Deployed"
        index={13}
        total={17}
      />

      <BipCard
        frame={frame}
        x={140}
        y={380}
        width={760}
        height={400}
        number="BIP-141"
        title="Segregated Witness"
        status="Deployed"
        meta="2015 提出 · 2017 激活 · Deployed"
        summary={["把签名数据从区块基础结构中分离", "同时引入区块容量与交易格式的演进"]}
        footer="激活于 2017-08-24 · 软分叉"
        delay={8}
      />

      <BipCard
        frame={frame}
        x={1020}
        y={380}
        width={760}
        height={400}
        number="BIP-341"
        title="Taproot"
        status="Deployed"
        meta="2021 激活 · Schnorr 签名 · Deployed"
        summary={["Schnorr 签名让多签交易更像单签", "新的脚本路径让复杂花费更私密"]}
        footer="激活于 2021-11-14 · 软分叉"
        delay={34}
      />

      <div
        style={{
          position: "absolute",
          left: 140,
          top: 856,
          fontFamily: mono,
          fontSize: 14,
          letterSpacing: "0.14em",
          color: theme.colors.inkMute,
          opacity: beat(frame, 70, 86),
        }}
      >
        STATUS SOURCE: bitcoin.org/bip — 规则可以演进，但需要整个生态接受
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 14 — BIP-360                                                        */
/* ------------------------------------------------------------------ */
export const ShotBip360: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const strike = fraction(frame, duration, 0.34, 0.58);
  const p2mr = beat(frame, 56, 74);

  return (
    <Stage accent="amber" seed="bip360">
      <ShotChrome
        kicker="02 · 升级"
        title="BIP-360：先减少公钥暴露"
        conclusion="P2MR · 状态 Draft"
        index={14}
        total={17}
        accent={theme.colors.amber}
      />

      <BipCard
        frame={frame}
        x={110}
        y={352}
        width={700}
        height={470}
        number="BIP-360"
        title="Pay-to-Merkle-Root"
        status="Draft"
        meta="P2MR · 提案阶段，尚未激活"
        summary={["移除 Taproot 的 key-path 花费路径", "降低公钥长期暴露带来的风险", "为后量子签名预留新的输出结构"]}
        footer="STATUS: DRAFT — 未激活，未获得全网共识"
        delay={8}
      />

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(940 400)" opacity={beat(frame, 26, 44)}>
          <text x="0" y="0" fontFamily={mono} fontSize="14" fill={theme.colors.inkMute} letterSpacing="3">
            TAPROOT OUTPUT
          </text>
          <rect x="0" y="24" width="300" height="72" rx="6" fill="rgba(10,16,26,0.85)" stroke={theme.colors.lineStrong} />
          <text x="18" y="58" fontFamily={mono} fontSize="17" fill={theme.colors.ink} letterSpacing="1">
            output key Q
          </text>
          <text x="18" y="80" fontFamily={sans} fontSize="13" fill={theme.colors.inkMute}>
            长期暴露在链上
          </text>

          <path d="M 300 60 H 380" stroke={theme.colors.lineStrong} strokeWidth="1.4" />
          <path d="M 380 60 V 20 H 440" stroke={theme.colors.danger} strokeWidth="1.4" fill="none" />
          <path d="M 380 60 V 120 H 440" stroke={theme.colors.cyan} strokeWidth="1.4" fill="none" />

          <rect x="440" y="-8" width="300" height="66" rx="6" fill="rgba(255,107,129,0.06)" stroke={`${theme.colors.danger}55`} />
          <text x="458" y="20" fontFamily={sans} fontSize="17" fill={theme.colors.danger}>
            key-path 花费
          </text>
          <text x="458" y="42" fontFamily={mono} fontSize="12" fill={theme.colors.inkMute}>
            pubkey exposed
          </text>

          <rect x="440" y="88" width="300" height="66" rx="6" fill="rgba(61,225,255,0.06)" stroke={`${theme.colors.cyan}55`} />
          <text x="458" y="116" fontFamily={sans} fontSize="17" fill={theme.colors.cyan}>
            script-path 花费
          </text>
          <text x="458" y="138" fontFamily={mono} fontSize="12" fill={theme.colors.inkMute}>
            merkle root only
          </text>

          <rect
            x="440"
            y="-8"
            width="300"
            height="66"
            rx="6"
            fill="none"
            stroke={theme.colors.danger}
            strokeWidth="2"
            strokeDasharray="640"
            strokeDashoffset={640 * (1 - strike)}
          />
          <line
            x1="440"
            y1="25"
            x2="740"
            y2="25"
            stroke={theme.colors.danger}
            strokeWidth="2.5"
            opacity={strike}
            strokeDasharray="300"
            strokeDashoffset={300 * (1 - strike)}
          />
        </g>

        <g transform="translate(940 690)" opacity={p2mr}>
          <text x="0" y="0" fontFamily={mono} fontSize="14" fill={theme.colors.amber} letterSpacing="3">
            P2MR — PROPOSED
          </text>
          <rect x="0" y="22" width="300" height="86" rx="6" fill="rgba(255,196,107,0.06)" stroke={`${theme.colors.amber}66`} />
          <text x="18" y="56" fontFamily={sans} fontSize="18" fill={theme.colors.ink}>
            只提交 merkle root
          </text>
          <text x="18" y="82" fontFamily={sans} fontSize="14" fill={theme.colors.inkDim}>
            公钥不必长期公开
          </text>
          <path d="M 300 65 H 380" stroke={theme.colors.amber} strokeWidth="1.4" strokeDasharray="4 6" />
          <rect x="380" y="28" width="300" height="74" rx="6" fill="rgba(10,16,26,0.85)" stroke={`${theme.colors.amber}55`} />
          <text x="398" y="58" fontFamily={sans} fontSize="17" fill={theme.colors.amber}>
            未来：后量子签名
          </text>
          <text x="398" y="82" fontFamily={mono} fontSize="12" fill={theme.colors.inkMute}>
            extension path, not included
          </text>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: 940,
          top: 856,
          maxWidth: 780,
          fontFamily: sans,
          fontSize: 18,
          lineHeight: 1.6,
          color: theme.colors.inkDim,
          opacity: beat(frame, 78, 92),
        }}
      >
        它降低长期暴露风险，但本身不是完整的后量子签名方案。
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 15 — BIP-361                                                        */
/* ------------------------------------------------------------------ */
export const ShotBip361: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const line = fraction(frame, duration, 0.25, 0.7);

  return (
    <Stage accent="amber" seed="bip361">
      <ShotChrome
        kicker="02 · 升级"
        title="BIP-361：迁移，然后停用旧签名"
        conclusion="迁移提案 · 状态 Draft"
        index={15}
        total={17}
        accent={theme.colors.amber}
      />

      <BipCard
        frame={frame}
        x={110}
        y={352}
        width={700}
        height={470}
        number="BIP-361"
        title="Post Quantum Migration and Legacy Signature Sunset"
        status="Draft"
        meta="迁移与旧签名退出 · 提案阶段"
        summary={["讨论后量子输出出现后的迁移路径", "逐步停止旧 ECDSA / Schnorr 签名", "不是冻结或销毁旧币的决定"]}
        footer="STATUS: DRAFT — 讨论迁移，不是冻结旧币"
        delay={8}
      />

      <div
        style={{
          position: "absolute",
          left: 1050,
          top: 300,
          fontFamily: mono,
          fontSize: 104,
          fontWeight: 600,
          letterSpacing: "0.12em",
          color: theme.colors.amber,
          opacity: 0.05,
        }}
      >
        DRAFT
      </div>

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <line x1="940" y1="620" x2="1800" y2="620" stroke={theme.colors.lineStrong} strokeWidth="1.4" strokeDasharray="4 8" opacity={beat(frame, 20, 40)} />
        <line
          x1="940"
          y1="620"
          x2={940 + 860 * line}
          y2="620"
          stroke={theme.colors.amber}
          strokeWidth="1.4"
          opacity={beat(frame, 22, 42)}
        />

        {[
          { x: 1010, label: "后量子输出类型出现", note: "起点", solid: true },
          { x: 1330, label: "迁移窗口", note: "用户主动转移", solid: false },
          { x: 1650, label: "旧签名退出", note: "ECDSA / Schnorr", solid: false },
        ].map((step, index) => {
          const p = beat(frame, 32 + index * 14, 48 + index * 14);
          const color = index === 2 ? theme.colors.danger : theme.colors.amber;
          return (
            <g key={step.label} opacity={p}>
              <circle cx={step.x} cy={620} r="10" fill={index === 0 ? color : "rgba(8,13,22,1)"} stroke={color} strokeWidth="1.6" />
              <text x={step.x} y={584} textAnchor="middle" fontFamily={sans} fontSize="19" fill={theme.colors.ink}>
                {step.label}
              </text>
              <text x={step.x} y={660} textAnchor="middle" fontFamily={mono} fontSize="12" fill={theme.colors.inkMute} letterSpacing="1.6">
                {step.note}
              </text>
            </g>
          );
        })}

        <g opacity={beat(frame, 74, 90)}>
          <rect x="1500" y="700" width="300" height="52" rx="4" fill="rgba(255,107,129,0.06)" stroke={`${theme.colors.danger}44`} />
          <text x="1650" y="732" textAnchor="middle" fontFamily={mono} fontSize="14" fill={theme.colors.danger} letterSpacing="2">
            提案中，未启用
          </text>
        </g>
      </svg>

      <div
        style={{
          position: "absolute",
          left: 940,
          top: 400,
          width: 620,
          fontFamily: sans,
          fontSize: 22,
          lineHeight: 1.75,
          color: theme.colors.inkDim,
          opacity: beat(frame, 40, 58),
        }}
      >
        关键不是“某天突然关机”，
        <br />
        而是先出现新方案，再由用户迁移。
      </div>

      <div style={{ position: "absolute", left: 940, top: 800, display: "flex", gap: 10, opacity: beat(frame, 70, 86) }}>
        <Chip color={theme.colors.amber} size={15}>Draft</Chip>
        <Chip color={theme.colors.inkMute} size={15}>未获得全网共识</Chip>
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 16 — migration                                                      */
/* ------------------------------------------------------------------ */
export const ShotMigration: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const move = fraction(frame, duration, 0.25, 0.6);
  const actors = ["钱包", "交易所", "节点"];

  return (
    <Stage accent="cyan" seed="migration">
      <ShotChrome
        kicker="02 · 升级"
        title="升级不会自动保护旧地址"
        conclusion="新规则要协调，资产要迁移"
        index={16}
        total={17}
      />

      <div style={{ position: "absolute", left: 110, top: 360 }}>
        <div style={{ fontFamily: mono, fontSize: 14, letterSpacing: "0.2em", color: theme.colors.inkMute }}>
          LEGACY ADDRESSES
        </div>
        <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "repeat(2, 200px)", gap: 12 }}>
          {Array.from({ length: 6 }).map((_, index) => {
            const lost = index === 1 || index === 4;
            const p = beat(frame, 10 + index * 5, 26 + index * 5);
            return (
              <div
                key={index}
                style={{
                  padding: "14px 14px",
                  border: `1px solid ${lost ? theme.colors.line : theme.colors.lineStrong}`,
                  background: "rgba(10,16,26,0.6)",
                  opacity: p * (lost ? 0.4 : 1),
                }}
              >
                <div style={{ fontFamily: mono, fontSize: 13, color: theme.colors.inkDim }}>
                  bc1q…{pseudoHex(`addr${index}`, 4)}
                </div>
                <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontFamily: mono, fontSize: 12, color: theme.colors.inkMute }}>
                    {lost ? "私钥丢失" : `${((index + 1) * 0.8).toFixed(1)} BTC`}
                  </span>
                  {lost ? <span style={{ color: theme.colors.danger, fontSize: 13 }}>✕</span> : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <marker id="mig-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={theme.colors.cyan} />
          </marker>
        </defs>
        <path
          d="M 580 560 H 1120"
          stroke={theme.colors.cyan}
          strokeWidth="2"
          fill="none"
          strokeDasharray="560"
          strokeDashoffset={560 * (1 - move)}
          markerEnd="url(#mig-arrow)"
          opacity="0.85"
        />
        <circle cx={580 + 540 * move} cy={560} r="9" fill={theme.colors.amber} opacity={move > 0 && move < 1 ? 1 : 0} />
      </svg>

      <div style={{ position: "absolute", left: 600, top: 500, fontFamily: sans, fontSize: 19, color: theme.colors.cyan, opacity: beat(frame, 36, 52) }}>
        用户主动迁移
      </div>

      <Frame x={1160} y={470} width={520} height={190} label="NEW OUTPUT" opacity={beat(frame, 40, 58)}>
        <div style={{ padding: "30px 26px 0" }}>
          <div style={{ fontFamily: mono, fontSize: 16, color: theme.colors.cyan }}>
            bc1p… {pseudoHex("pq", 8)}
          </div>
          <div style={{ marginTop: 10, fontFamily: sans, fontSize: 17, color: theme.colors.inkDim }}>
            后量子输出类型 · 示例结构
          </div>
          <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12 }}>
            <Chip size={13}>P2MR</Chip>
            <span style={{ fontFamily: mono, fontSize: 14, color: theme.colors.inkDim }}>4.0 BTC</span>
            <span style={{ fontFamily: sans, fontSize: 13, color: theme.colors.ok }}>公钥不长期暴露</span>
          </div>
        </div>
      </Frame>

      <div style={{ position: "absolute", left: 1160, top: 700, display: "flex", gap: 12, opacity: beat(frame, 56, 74) }}>
        {actors.map((actor, index) => {
          const done = beat(frame, 66 + index * 12, 80 + index * 12);
          return (
            <div
              key={actor}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 16px",
                border: `1px solid ${done > 0.5 ? theme.colors.ok : theme.colors.lineStrong}55`,
                background: "rgba(10,16,26,0.6)",
              }}
            >
              <div
                style={{
                  width: 18,
                  height: 18,
                  border: `1px solid ${done > 0.5 ? theme.colors.ok : theme.colors.inkMute}`,
                  color: theme.colors.ok,
                  fontSize: 12,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {done > 0.5 ? "✓" : ""}
              </div>
              <span style={{ fontFamily: sans, fontSize: 17, color: theme.colors.ink }}>{actor}</span>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          left: 1160,
          top: 790,
          fontFamily: mono,
          fontSize: 14,
          letterSpacing: "0.16em",
          color: theme.colors.danger,
          opacity: beat(frame, 80, 94),
        }}
      >
        不会自动迁移 · 不会自动保护
      </div>
    </Stage>
  );
};

/* ------------------------------------------------------------------ */
/* 17 — outro                                                          */
/* ------------------------------------------------------------------ */
export const ShotOutro: React.FC<ShotProps> = ({ duration }) => {
  const frame = useCurrentFrame();
  const exit = 1 - beat(frame, duration - 24, duration - 2);
  const nodes = Array.from({ length: 26 }).map((_, index) => ({
    x: 120 + ((index * 271) % 1680),
    y: 200 + ((index * 173) % 680),
  }));

  return (
    <Stage accent="violet" seed="outro" particles={false}>
      <svg width={VIDEO.width} height={VIDEO.height} style={{ position: "absolute", inset: 0 }}>
        {nodes.map((node, index) => {
          const flip = beat(frame, 20 + index * 2.6, 40 + index * 2.6, Easing.out(Easing.quad));
          const color = flip > 0.5 ? theme.colors.violet : theme.colors.cyan;
          return (
            <g key={index}>
              {index > 0 && index % 3 !== 0 ? (
                <line
                  x1={node.x}
                  y1={node.y}
                  x2={nodes[index - 1].x}
                  y2={nodes[index - 1].y}
                  stroke={color}
                  strokeWidth="0.8"
                  opacity={0.12 + flip * 0.12}
                />
              ) : null}
              <circle cx={node.x} cy={node.y} r={3.6 + flip * 1.8} fill={color} opacity={0.55 + flip * 0.4} />
              {flip > 0 && flip < 1 ? (
                <circle cx={node.x} cy={node.y} r={10 + 24 * flip} fill="none" stroke={color} strokeWidth="1" opacity={(1 - flip) * 0.5} />
              ) : null}
            </g>
          );
        })}
      </svg>

      <AbsoluteFill
        style={{
          background: "radial-gradient(60% 50% at 50% 50%, rgba(4,6,11,0.9) 0%, rgba(4,6,11,0.66) 55%, rgba(4,6,11,0.2) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 360,
          textAlign: "center",
          opacity: beat(frame, 30, 50),
        }}
      >
        <div style={{ fontFamily: mono, fontSize: 16, letterSpacing: "0.34em", color: theme.colors.violet }}>
          THE POINT
        </div>
        <div
          style={{
            marginTop: 28,
            fontFamily: sans,
            fontSize: 76,
            fontWeight: 700,
            lineHeight: 1.28,
            letterSpacing: "-0.02em",
            color: theme.colors.ink,
          }}
        >
          密码学会进步，
          <br />
          协议也需要进化。
        </div>
        <div
          style={{
            marginTop: 34,
            fontFamily: mono,
            fontSize: 15,
            letterSpacing: "0.2em",
            color: theme.colors.inkMute,
            opacity: beat(frame, 80, 100),
          }}
        >
          BIP-360 · BIP-361 — DRAFT · NOT ACTIVATED
        </div>
      </div>

      <AbsoluteFill style={{ backgroundColor: "#000", opacity: 1 - exit }} />
    </Stage>
  );
};

/* re-export for the composition */
export const upgradeShots = {
  forged: ShotForged,
  central: ShotCentral,
  bipflow: ShotBipFlow,
  deployed: ShotDeployed,
  bip360: ShotBip360,
  bip361: ShotBip361,
  migration: ShotMigration,
  outro: ShotOutro,
};

export type UpgradeShotKey = keyof typeof upgradeShots;

