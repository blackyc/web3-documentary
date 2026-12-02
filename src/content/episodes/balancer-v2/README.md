# Balancer V2 — 一次舍入的账单

3 分 24 秒（6120 帧 / 30fps / 1920×1080）技术纪录片，讲述 2025-11-03 Balancer V2
Composable Stable Pool 攻击事件。全片无旁白，信息由画面文案 + 音乐 + 两种音效承担。

## 渲染

```bash
npm run render -- Episode-Balancer-V2 --out output/balancer-v2.mp4
npx remotion studio                     # 时间线里逐帧改
npx remotion still Episode-Balancer-V2 preview/x.png --frame=4000
```

## 结构（`src/content/episodes/balancer-v2/script.json`）

| # | 帧区间 | 内容 |
|---|---|---|
| 00 | 0–450 | 17.987862 → 17，损失数字 |
| 01 | 450–1170 | Vault / Pool / BPT / 平衡分，目标池 osETH-WETH 的真实余额 |
| 02 | 1170–2190 | Exact-Out → 汇率换算 → 截断 → 少付 |
| 03 | 2190–2670 | 两笔交易；一笔 batchSwap 里 226 次交换（121 + 105） |
| 04 | 2670–3270 | 第一段：22 步抽干，余额归零，BPT 欠账 |
| 05 | 3270–4050 | 第二段：30 轮 × 3 笔，17 wei 的反复，BPT 价值 1.0273 → 0.0202 |
| 06 | 4050–4710 | 第三段：9 步还账，净得 4,623.60 WETH + 6,851.12 osETH |
| 07 | 4710–5100 | 84 秒后的第二笔交易：Internal Balance → Withdraw |
| 08 | 5100–5880 | 时间线：07:46:47 → 11:01，五条链、追回 |
| 09 | 5880–6120 | 结尾：2 笔交易 · 226 次交换 · 84 秒 |

文案全部来自 `script.json`，场景只读 `copyOf(id)`。

## 状态数据（`state.json`）

数值来自本机 Forge fork 复现，fork 区块 `23717396`（第一笔攻击前一块）：

```bash
cd pocs/BalancerV2 && forge test --match-test testExport -vv
```

两个池子的 `before / after` 余额、BPT 实际供应量、`getRate()`、每段步数（22 / 90 / 9）、
`trickAmt`（17 wei / 4 wei）、攻击者 Internal Balance 全部由链上状态读出，未手工估计。
`src/scenes/balancer/viz.tsx` 的 `PoolBoard` / `StepGrid` / `RateChart` 直接消费这些字段。

## 视觉组件

- `PoolBoard` — 多资产状态柱：真实余额、粒子密度、起始水位残影
- `StepGrid` — 一个 batchSwap = 121 格，按 22 / 90 / 9 分段点亮
- `RateChart` — 30 轮阶梯，BPT 账面价值 1.0273 → 0.0202
- `Flow` / `FlowCurve` — 贝塞尔粒子流（BPT 流入 / 资产流出）
- `Tank` / `Gauge` / `Header` / `Shot` — 通用容器与仪表

## 音频

`public/audio/balancer/`

| 文件 | 来源 | 用法 |
|---|---|---|
| `bgm.mp3` | 参考bgm.mp3 | 0.34，170s 处与第二遍交叉淡化 |
| `coin.mp3` | coin once.mp3（裁掉 0.2s 头静音） | 05 章节每 4 轮一次 |
| `shower.mp3` | Throwing money.mp3（裁掉尾静音） | 06 净得落定、07 提现 |

## 事实口径

- 机制：Certora（`_swapGivenOut` → `_upscale` 使用 `FixedPoint.mulDown`）、Balancer Post-Mortem、OpenZeppelin。
- 损失：**$121.18M** 为多链合计（第三方统计）；Balancer 自有 V2 池约 **$94.8M**；
  含 Fork 生态 **>$120M**。三者口径不同，片尾单独标注。
- 时间：第一笔 07:46:47 UTC（block 23717397），提现 07:48:11（间隔 84 秒），
  07:52 告警 → 08:07 暂停（保住 $19.3M）→ 11:01 恢复模式。
- 追回：白帽 $4.6M + StakeWise $21.8M，被保护 + 追回 ≈ $45.7M。
- 226 = 同一笔 tx 里两个池子的 Swap 事件数（osETH/WETH 121 + wstETH/WETH 105，链上日志统计）。
- `17.987862` 是 17 wei × osETH 缩放因子（1.058109553424427048）的结果；
  该池 `trickAmt` 恰为 17 wei，即单次截断损失最大的一档。
