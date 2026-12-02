# Balancer V2 攻击纪录片：Remotion 视觉渲染任务书

> **交付对象：** 本地开发 Agent  
> **项目定位：** 第一期开篇视频 / 技术纪录片  
> **核心主题：** 一个看似微不足道、原本意在保护协议的舍入规则，在特定池子状态下反而让用户少付了钱；攻击者将这一偏差放大，最终造成近亿美元级别的资金损失。  
> **英文主标题建议：** `A Tiny Rounding Error. A $100M Disaster.`  
> **主技术来源：** Certora、Balancer 官方 Post-Mortem、OpenZeppelin。  

---

## 0. 给 Agent 的任务说明

本任务的重点**不是重新研究或编写攻击 PoC**。技术负责人会在本地使用 Forge Fork 复现 Balancer V2 攻击，并提供真实执行数据、每一步 Swap 状态和必要的技术判断。

Agent 的主要职责是：

1. 检查现有 Remotion 项目，沿用当前已经跑通的开发环境，不要重建项目或引入不必要的基础设施。
2. 设计并实现一套可复用的电影纪录片视觉组件，将 Forge Fork 输出的数据转化为直观动画。
3. 用通俗类比解释舍入规则、流动性被压低、重复 Swap、池子账面状态变化和资金提取。
4. 将用户提供的两种音效整合进视频：**单枚 Coin 声（类似订单确认声）**、**大量 Coins 洒落声**。
5. 交付可由结构化数据驱动的 Remotion 场景，不要把动画写死在单一视频里。

**技术事实由 Forge Fork / PoC 输出和人工审查决定。视觉层不得自行猜测 Swap 数量、误差、Invariant、余额、收益或交易顺序。**

---

## 1. 视频要讲清楚的核心故事

### 1.1 一句话解释

Balancer V2 的某条 Exact-Out Swap 计算路径，把输出数量缩放后向下取整；池子因此以为用户拿走的资产比实际少，随后计算出的应付输入数量也偏低。平时这点差异很小，但攻击者先把特定 Composable Stable Pool 推入低流动性状态，再利用 Rate Provider 引入的精度影响和连续精心选择的 Swap 放大偏差，逐步降低池子的数学平衡指标，最后在偿还临时 BPT 欠款后带走剩余有价值资产。

### 1.2 视频必须呈现的反直觉点

Certora 指出的关键不是“所有向下取整都错了”，而是：

- 常见安全经验是：计算涉及资产交换时，舍入应尽量保护协议，不要让用户少付或多拿。
- 但 `_swapGivenOut` 路径先对输出数量 `swapRequest.amount` 执行向下缩放。
- 该值进入池子的数学计算时已经偏小；池子就像收银员少算了顾客拿走的货物。
- 因此后续计算出的 `amountIn` 也可能偏小，用户支付不足。
- 单次偏差通常极小；当池子被人为压低流动性，且存在 Rate Provider / 特定缩放条件时，偏差会变得可利用。

推荐旁白表达：

> “这条规则原本是为了避免用户占协议便宜。可在这条特殊的计算路径里，它先把用户拿走的数量少算了一点。池子以为顾客拿得更少，于是也少收了一点钱。平时，这点差额几乎看不出来。但攻击者先把池子里的水位压低，再一次次挑选最容易产生误差的交易。小误差不再只是小数点后的尾巴，而变成了可以重复利用的缺口。”

不要把这段旁白写成“舍入一定应该向上”或“所有向下取整都是漏洞”。必须强调：**舍入方向要结合变量语义、后续计算方向和资金流向判断**。

### 1.3 适合普通观众的类比

使用“兑换柜台 / 收银台 / 水池账本”三层类比：

- **Vault：** 像统一的总收银台，池子和用户的资产变动先在这里记账。
- **Pool：** 像一个由多种商品组成的兑换池，用户拿一种资产换另一种。
- **BPT：** 像这家池子的股份凭证 / 储值会员卡，代表对池子资产的一份权益。
- **Rate Provider：** 像外部汇率牌，告诉系统某种包装资产当前对应多少底层资产。
- **Invariant：** 不要简单翻译成“池子总资产”。可把它解释成“池子用来判断整体状态是否平衡的一项数学分数 / 平衡指标”，屏幕上同时保留 `Invariant` 原名。
- **Rounding：** 像收银系统只记整数，把小数部分丢掉。关键不是“少了一个小数”本身，而是后续金额计算因此少收款。

第一次出现术语时用“通俗说法 + 小号专业名词”双层字幕；之后优先用通俗说法。

---

## 2. 总体视觉风格

### 2.1 方向

采用 **Cinematic Technical Documentary（电影感技术纪录片）**：

- 深色、克制、可信，不做廉价 Cyberpunk HUD 堆叠。
- 重点数字、资金运动和池子状态要清晰；背景装饰不能抢主体。
- 把数学过程做成可视化实验，而不是一屏代码。
- 每次镜头变化都应推动观众理解一个新事实。
- 重要数字出现时留白，让观众有时间读懂。

### 2.2 色彩语义

颜色必须固定并贯穿所有场景：

| 语义 | 建议颜色 | 用途 |
|---|---|---|
| 正常池子 / 协议状态 | 冷蓝 / 青色 | 池子、正常资产、基准状态 |
| 用户支付 / 流入池子 | 蓝绿色 | 输入资产、池子收款 |
| 用户拿走 / 流出池子 | 金色 | 输出资产、离开池子的代币 |
| 舍入误差 / 少收金额 | 橙色 | 被截断的小数、少收的部分 |
| 风险 / 状态偏离 | 红色 | 低流动性、Invariant 下滑、异常状态 |
| 攻击者余额 / 已提取资产 | 金色偏亮 | 攻击者账户和最终提取 |
| 未确认 / 仅为解释的示意数据 | 灰色 | 教学示意，避免与真实数据混淆 |

不要仅用颜色传达含义：同时使用箭头方向、图例、标签和形状，确保画面在色觉差异下仍可读。

### 2.3 镜头语言

- **Macro：** 放大一个小数、一个 wei 级别差异、一个数值被截断的瞬间。
- **Top-down：** 俯视池子，显示多种代币储备比例变化。
- **Follow：** 跟随一枚 Token 从池子进入用户 / 攻击者账户。
- **Pull-back：** 从一笔 Swap 拉远到连续 Swap，再拉远到整个 Vault。
- **Freeze-frame：** 关键步骤暂停，突出“池子认为拿走多少 / 实际拿走多少 / 因此少收多少”。
- **Split-screen：** 理想计算与实际整数计算并排；必要时再加入修复版本对照。

镜头运动要服务解释，不要全程无意义旋转或快速缩放。

---

## 3. 视频章节与 Remotion 场景设计

建议采用 8–12 分钟的叙事骨架，最终时长由旁白、实际 PoC 步骤和可读性决定，不要为了凑时长重复动画。

### Scene 00 — Cold Open：一个小数点，近亿美元

**目标：** 先建立反差，不立即讲代码。

画面：
1. 黑场，出现一行极简计算：`17.988250...`。
2. 数字快速被截成 `17`，小数部分像细小碎片被切掉。
3. 画面停顿，显示：`A tiny rounding difference.`
4. 镜头快速拉远，数字变成一个巨大的资金池。
5. 真实损失数字出现：Balancer 官方对其自有 V2 池披露约 `$94.8M` 用户资金被盗；更广泛的 Balancer 及 Fork 生态影响超过 `$120M` 的统计来自其他研究口径。两者必须分别标注来源和范围。

旁白方向：
> “一个程序把小数点后面的部分丢掉了。这个误差小到平时几乎没人会注意。但在 2025 年 11 月 3 日，它成为一场近亿美元攻击的入口。”

视觉要求：损失数字必须有口径标签，不能把 `$120M+` 写成 Balancer 官方自有池损失。

### Scene 01 — The Pool：先让观众理解池子

**目标：** 观众理解池子是多种资产组成的兑换柜台。

画面：
- 一个透明的 3D 池体，内有不同颜色 / 形状的 Token 粒子。
- 用户投入 Token A，Token B 从另一侧流出。
- 池子下方有一条“平衡指标”线，旁边小字标注 `Invariant`。
- 旁边出现一张 BPT 凭证，说明它代表池子份额。
- 需要展示 Vault 与 Pool 的关系：Vault 是统一记账 / 保管层，Pool 提供兑换计算。

旁白方向：
> “把它想成一个自动兑换柜台。柜台里放着不同资产。你交进一种，拿走另一种。系统必须确保每次兑换之后，柜台的账仍然保持合理。”

画面不得声称 Invariant 等于池子美元总价值；必须说明它是池子数学状态指标。

### Scene 02 — The Rule：本来是保护协议的舍入规则

**目标：** 讲清 Certora 指出的反直觉点。

画面：
- 用“收银台少算货物”的动画解释：顾客实际拿走 17.988...，系统账面先按 17 计算。
- 左侧：实际输出数量 `Actual amountOut`。
- 右侧：缩放后被向下取整的 `swapRequest.amount`。
- 中间：被丢掉的小数部分高亮为橙色细条。
- 下方：`Pool thinks less was taken → calculates less input → user underpays`。
- 专业标签只出现一次：`_swapGivenOut` / `mulDown` / `amountIn`。

教学示例：可以使用 `17 × 1.058132408689971699 ≈ 17.988250... → 17` 展示整数截断原理，但必须标记为**解释舍入机制的示意数字，不是攻击中的固定交易金额**。精确的攻击数值以 Forge 数据为准。

本场景需做一个清晰的三步动画：
1. 用户指定想拿到的输出数量。
2. 程序缩放输出数量时向下取整。
3. 池子以偏小的输出量计算输入金额，导致用户少付。

### Scene 03 — Lower the Waterline：先把池子推入低流动性状态

**目标：** 解释为什么一个平时可以忽略的误差会突然变得危险。

画面：
- BPT 凭证像池子的股份票据。
- 攻击者通过 PoC 中真实的 exitSwap / BatchSwap 操作，让池中某些资产储备明显下降。
- 画面以池体液面降低表现流动性变化；每种 Token 的数量同步显示。
- 旁边展示 BPT 的临时欠款 / deficit 状态，说明攻击者不需要一开始就持有全部 BPT，Vault 的批量交换结算机制允许在操作过程中暂时形成待结算余额。
- 当流动性降到 PoC 所展示的关键状态，镜头暂停。

旁白方向：
> “接下来，攻击者没有马上拿走全部钱。他先把兑换柜台里的某些商品几乎搬空。商品越少，固定数量的舍入误差占剩余库存的比例就越大。”

注意：液面是帮助理解的比喻，真正的数据必须显示每个 Token 的实际余额；不要用一个水位代表所有资产的精确余额。

### Scene 04 — The Loop：连续 Swap，让偏差逐步扩大

**这是全片核心场景。**

画面必须由 Forge Fork 的逐步结果驱动，采用“真实数据播放 + 可视化解释”，不能纯手绘假数据。

建议布局：

- 左上：`SWAP STEP 001 / 002 / 003 ...`。
- 中央：3D 池体，Token A / Token B 资产粒子流动。
- 右侧：本次交易计算对比。
  - 实际指定拿走的输出量。
  - 缩放后进入计算的数量。
  - 参考应付输入量（若 PoC 数据能可靠计算 / patched reference 提供）。
  - 实际计算并支付的输入量。
  - 本步少收金额 / 舍入差异。
- 底部：实时曲线。
  - `Invariant D` 随步骤变化。
  - 池子各 Token Balance 随步骤变化。
  - BPT 数量 / 价值相关状态（以 Forge 导出字段定义为准）。

每次 Swap 的动画节奏：
1. 交易指令出现（输入和输出数字先出现）。
2. 单枚 Coin 音效轻触发一次，表示这一笔 Swap / 订单确认。
3. 池内粒子移动，展示真实资产变化。
4. 小数部分被截断，橙色差额短暂突出。
5. Invariant 曲线按本步真实值推进。
6. 镜头短暂停留，让观众看出“每一次都只差一点，但整个池子的状态持续变化”。

不能把每一笔 Swap 的误差简单累加成一条“累计丢失金额”曲线，除非 Forge / 参考计算确实定义了可加总的经济差额。建议分别展示：
- 本步 rounding difference；
- 本步实际少付量（若可计算）；
- Invariant 的实际变化；
- 池子各资产余额变化。

对于大量 Swap，不要每一笔都完整播放。可让观众看到前几笔的慢速逐步演示，中段加速播放真实步骤计数和曲线，关键拐点重新慢放。所有加速 / 跳帧需保留 step 序号，保证可追溯。

### Scene 05 — The Balance Sheet：账面状态与真实资产分离

**目标：** 让观众理解攻击者为什么在偿还临时 BPT 欠款后，仍能留下资产。

画面：
- 将“池子数学平衡指标 / BPT 价值”画成逐渐降低的账面曲线。
- 将“实际留在池里的高价值 Token”画成另一组独立资产条。
- 两组数据不要混成一个金额。
- 展示攻击者先归还 / 结清临时 BPT deficit，之后仍有剩余价值资产归其控制。

旁白方向：
> “攻击者反复利用这个计算偏差，让池子的数学平衡指标不断下降。等到最后结算临时借来的份额凭证时，偿还成本已经变低；池子里仍留下有价值的资产。”

必须根据本地 PoC 的真实结算顺序、资产种类和数值制作，不要把所有攻击统一描述为同一种单笔闪电贷。

### Scene 06 — Internal Balance → Withdrawal：资产真正离开 Vault

**目标：** 区分池内 / Vault 账面记账与真实提现。

画面：
- 先显示 Vault 的内部账本：攻击者账户出现可提取余额。
- 画面清楚写出 `Internal Balance`，同时用通俗字幕解释“钱已经记在攻击者名下，但还没有转到外部钱包”。
- 随后显示独立的 Withdraw 交易。
- Token 粒子真正穿过 Vault 边界，流向外部地址。
- 在真实 Withdraw / 外部转账这一刻使用“大量 Coins 洒落”的音效，配合大量粒子集中喷出。

重要：Balancer 官方 Post-Mortem 指出，很多被利用的资金最初仍留在 Vault 的 Internal Balance，攻击者之后通过独立 Withdraw 交易提取。不要把 Swap 发生时刻直接画成所有资产已离开 Vault。

### Scene 07 — Across Pools / Chains：影响范围

**目标：** 让观众知道这不是单个池子的一次孤立错误。

画面：
- 由本地收集的真实受影响池、链和资产数据生成网络地图。
- 不要预先硬编码链数量、池数量、地址数量或损失明细；从事件数据读取。
- 每个受影响池是一组节点，攻击 / 资金流路径用粒子连线表现。
- 通过全景镜头强调多个池和多个部署受到影响。

金额口径：
- Balancer 官方 Post-Mortem：Balancer 自己部署的 V2 池用户资金估计被盗约 `$94.8M`。
- OpenZeppelin 报告：Balancer 与其 Forks 的广泛影响超过 `$120M`。
- 两个数字统计范围不同，必须在字幕 / 图表中分开标注，禁止写成同一个损失口径。

### Scene 08 — Response & Recovery：响应、救援和结尾

**目标：** 不以“钱被拿走”结束，而是呈现协议和安全生态的响应。

画面：
- 受影响池逐一变为 Paused / Protected（只对确实暂停或被保护的池使用对应标签）。
- 白帽救援路径以不同于攻击者的颜色呈现。
- 追回 / 保护 / 未追回资金分层展示。
- 最后回到开头那个被截掉的小数，字幕：`The error was tiny. The consequences were not.`

不要把受保护资金、追回资金、用户提款和攻击损失混为一谈。具体金额、地址和状态必须来自最终核验数据。

---

## 4. Forge Fork → Remotion 数据接口

Agent 不需要重新实现数学攻击。请先检查技术负责人最终会导出的数据格式，再建立轻量的数据适配层。

### 4.1 建议的文件结构

```text
public/
  audio/
    coin-single.<ext>       # 用户提供：单枚 Coin / 订单确认声
    coins-shower.<ext>      # 用户提供：大量 Coins 洒落声

src/
  data/
    balancer/
      exploit-summary.json
      swap-steps.json
      pool-state.json
      extraction-events.json
      incident-timeline.json
      source-notes.json
  components/
    Pool3D/
    RoundingExplainer/
    SwapStepPlayer/
    InvariantChart/
    TokenFlow/
    VaultLedger/
    CameraRig/
    SoundCue/
  scenes/
    ColdOpen.tsx
    PoolIntroduction.tsx
    RoundingRule.tsx
    LiquidityDeflation.tsx
    SwapLoop.tsx
    BalanceSheet.tsx
    VaultWithdrawal.tsx
    MultiChainImpact.tsx
    Recovery.tsx
```

以上是建议结构。必须先适配现有项目目录，避免无必要重构。

### 4.2 建议的逐步数据字段

最终字段名可根据 Forge 导出调整，但每个 Swap Step 至少要能表达：

```json
{
  "stepId": "swap-001",
  "sequence": 1,
  "transactionHash": "0x...",
  "poolId": "...",
  "operation": "EXACT_OUT",
  "tokenIn": "TOKEN_A",
  "tokenOut": "TOKEN_B",
  "rawAmountOut": "...",
  "scaledAmountOutBeforeRounding": "...",
  "scaledAmountOutUsedByMath": "...",
  "roundingDifferenceRaw": "...",
  "referenceRequiredAmountIn": "...",
  "actualCalculatedAmountIn": "...",
  "actualPaidAmountIn": "...",
  "balancesBefore": {},
  "balancesAfter": {},
  "invariantBefore": "...",
  "invariantAfter": "...",
  "bptSupplyBefore": "...",
  "bptSupplyAfter": "...",
  "internalBalanceDelta": {},
  "externalTransferDelta": {},
  "evidence": {
    "blockNumber": 0,
    "logIndex": 0,
    "traceReference": ""
  }
}
```

**数据规则：**

- 所有 Solidity `uint256` / 高精度数值使用十进制字符串，不要先转成 JavaScript `Number`。
- 使用 `BigInt` 或十进制高精度库进行比较和格式化；图表显示时可归一化，但原始数据必须保留。
- 明确区分 raw units、token decimals、scaled value 和 USD estimate。
- `referenceRequiredAmountIn` 只有在技术负责人提供可靠参考算法 / 修复版本计算时才能填写；否则显示为 `null`，不可由动画层猜测。
- `roundingDifferenceRaw` 是计算层面的截断差异，不应自动称为“攻击者利润”或“损失金额”。
- 每条数据必须带 `stepId`，使视频画面可追溯到 Forge 输出或交易 Trace。
- 所有图表与动画必须按 `sequence` / 真实事件顺序渲染，不得按金额大小重新排序攻击步骤。

### 4.3 场景时间线 JSON

建立独立的 `storyboard.json`，将旁白、场景、画面状态和音效事件关联起来。示意：

```json
{
  "sceneId": "swap-loop",
  "durationFrames": 900,
  "dataRange": {
    "fromStep": 1,
    "toStep": 18
  },
  "beats": [
    {
      "frame": 0,
      "type": "show_step",
      "stepId": "swap-001"
    },
    {
      "frame": 48,
      "type": "rounding_reveal",
      "stepId": "swap-001"
    },
    {
      "frame": 84,
      "type": "sound",
      "soundId": "coin-single"
    }
  ]
}
```

这是数据结构示意，不是实际攻击步骤或真实音效时间。实际帧数、stepId 和触发时间由最终旁白与 Forge 数据决定。

---

## 5. 两种用户已提供音效的使用规范

用户已经准备了两种声音素材：

1. **单枚 Coin 声：** 听感接近一次订单确认 / 单枚硬币落下。
2. **大量 Coins 洒落声：** 听感像一大批硬币同时落下。

Agent 应先在工作区中定位用户提供的原始音效文件，确认格式、时长、响度和起止静音，再将它们复制 / 引用到项目音频目录。**不要自行替换成别的音效，不要假设文件名。**

### 5.1 单枚 Coin 声（coin-single）

适用场景：

- 一笔关键 Swap 被执行 / 完成时。
- 讲解者切换到下一笔关键交易时。
- 关键数字或订单确认出现在画面时。

使用原则：

- 它是“单次动作确认声”，不是每一次内部数学运算都响一次。
- 在连续 Swap 中只对重点步骤播放，或者采用低音量、稀疏节奏；避免几十次重复音造成听觉疲劳。
- 音效起点要对齐 Token 流动 / Swap 完成的关键帧。
- 不要让声音暗示“这笔 Swap 一定是攻击者获利”；有些 Swap 可能只是攻击准备步骤。

### 5.2 大量 Coins 洒落声（coins-shower）

适用场景：

- 攻击者积累的内部余额集中展示 / 大量资产粒子出现。
- Vault 外部 Withdraw 交易真正把资产转出时。
- 多条提款路径合并呈现的高潮镜头。

使用原则：

- 最好保留给全片 1–3 个最重要的高潮点，不要在每个 Swap 都使用。
- 最强的一次建议放在“Internal Balance 转为外部钱包资产”的真正提取时刻。
- 粒子喷发、金额跳动和音效必须同一拍发生。
- 不要把音效提前到资产尚未离开 Vault 的时刻；可在 Internal Balance 增长时用视觉堆积，真正 Withdraw 时再播放 Coins Shower。

### 5.3 音频混音

- 音效不能盖过旁白。
- Coin 单击声应短、清晰；Coins Shower 可更宽、更有重量，但不可刺耳。
- 重要技术解释期间降低背景音乐和效果音。
- 数字误差被揭示时可以短暂留白；不要每个镜头都塞音效。
- 所有音效必须能通过 Remotion 的帧时间确定性播放，禁止依赖随机触发。
- 混音目标是清晰而非“越响越震撼”；最终以耳机和普通笔记本扬声器都能听清旁白为验收标准。

---

## 6. AI 旁白和字幕的风格规则

### 6.1 语言风格

- 以通俗中文为主。
- 专业术语首次出现时，用一句类比解释，再显示专业名词。
- 不要连续堆叠函数名、变量名和公式。
- 不要把每个步骤都讲成“攻击者执行了一个复杂的数学算法”；需要讲清动作、结果和为什么。
- 允许适当类比，但必须在类比后回到真实链上机制。

### 6.2 避免的表达

不要说：

- “向下取整天然不安全。”
- “每次 Swap 都直接损失了一个 Token。”
- “误差简单相加，就等于攻击者利润。”
- “Invariant 就是池子里所有资产的美元总价值。”
- “Swap 完成时，资金就已经从 Vault 转到攻击者钱包。”
- “Balancer 全部产品 / 所有 Pool 都被攻破。”

建议说：

- “在这条特定计算路径里，输出数量向下缩放，导致池子少算了用户拿走的数量。”
- “单次偏差很小，但在低流动性与特定汇率缩放条件下，可以被连续放大。”
- “池子的数学平衡指标下降，不等同于池子美元资产总额按同样比例下降。”
- “部分收益先记在 Vault 内部余额，随后才通过独立交易提取。”
- “本次事件主要影响特定的 V2 Composable Stable Pools，不应泛化为所有 Balancer Pool。”

### 6.3 字幕层级

建议同一画面最多三层文字：

1. 主结论：大字号、观众一眼能读懂。
2. 解释语句：一句白话解释。
3. 证据标签：函数名 / Tx Hash 短格式 / Block / 来源，字号更小。

不要持续在画面上显示大段解释性文字。完整解释交给旁白。

---

## 7. 必须复用的 Remotion 组件

Agent 应优先实现组件化，供后续 DeFi 攻击纪录片重复使用：

| 组件 | 职责 |
|---|---|
| `PoolScene` | 池子 2D / 3D 可视化、Token 储备 |
| `TokenParticleFlow` | Token 粒子在 Pool、Vault、Wallet 间流动 |
| `RoundingCutaway` | 显示理想数值、实际整数结果和被截断部分 |
| `SwapStepPlayer` | 按 Forge step 逐笔推进动画 |
| `InvariantChart` | Invariant / 池子状态随步骤变化 |
| `BalancePanel` | 显示各 Token Balance、BPT 及用户余额 |
| `VaultLedger` | 区分 Pool balance、Internal Balance、External Withdrawal |
| `CameraRig` | Macro、Top-down、Follow、Pull-back、Freeze-frame |
| `SoundCue` | 按 storyboard 帧触发用户提供的两种音效 |
| `EvidenceTag` | 显示交易哈希、区块、函数 / 事件证据 |

优先使用 Remotion + React / SVG / Three.js（或项目已有的 3D 方案）。不要为了视觉效果强制引入 Blender 或需要大量人工建模的工作流。3D 场景应由程序化几何、材质、灯光和粒子完成。

---

## 8. 交付物

第一轮先交付可运行的视觉样片，不要求立即制作完整 8–12 分钟成片。

### 必须交付

1. `README-visual.md`：说明视觉组件、运行方法和数据接入方式。
2. `storyboard.json`：所有章节、镜头节点和音效触发点。
3. `swap-steps.schema.json`：Forge 数据字段约定 / Schema。
4. 可运行的 Remotion Composition：至少包括 Cold Open、Rounding Rule、Swap Loop、Vault Withdrawal 四个核心场景。
5. 可复用组件：`RoundingCutaway`、`SwapStepPlayer`、`InvariantChart`、`TokenParticleFlow`、`VaultLedger`、`SoundCue`。
6. 音效映射：正确识别并接入用户提供的两种 Coin 音效。
7. `sample-data/`：仅用于视觉开发的明确标记示例数据；不得伪装成真实攻击数据。
8. 一段短样片：最好覆盖“数字被截断 → 一次 Swap → 连续 Swap 状态变化 → Vault 提取”的过程。

### 验收标准

- [ ] 画面能解释“池子少算输出 → 计算出较低输入 → 用户少付”的因果关系。
- [ ] 能清晰看到流动性被压低，而不只是显示一条红色曲线。
- [ ] 连续 Swap 的每个关键状态来自 Forge 数据，不是手工伪造。
- [ ] 单步误差、Invariant 变化、Token Balance 变化分别展示，不混为一个虚构的累计金额。
- [ ] 能区分 Vault Internal Balance 与真正转到外部钱包的 Withdrawal。
- [ ] 单枚 Coin 音效只用于单次关键订单 / Swap 提示；大量 Coins 音效保留给资产累积 / 最终提取高潮。
- [ ] 大量 Coins 音效与真实外部提款 / 粒子喷发同步，不提前播放。
- [ ] 所有高精度数值以字符串 / BigInt 处理，避免 JavaScript 浮点精度污染。
- [ ] 没有把 17.988 → 17 的教学示例误标为真实攻击交易数据。
- [ ] 没有把 Balancer 自有 V2 池的约 $94.8M 与整个生态超过 $120M 的估计混成一个口径。
- [ ] 使用真实证据标签，观众能在需要时回到交易 / 源码 / 报告。
- [ ] 旁白清楚、音效不过量、画面没有为了炫酷牺牲事实准确性。

---

## 9. Agent 的实施优先级

### P0：核心视觉样片

1. 检查当前 Remotion 项目并确认现有渲染命令。
2. 定位用户提供的两种 Coin 音效。
3. 建立数据 Schema 和假数据开发样例（明确标记 `illustrative`）。
4. 完成 RoundingCutaway、SwapStepPlayer、InvariantChart、TokenParticleFlow、VaultLedger。
5. 完成四个核心场景并输出短样片。

### P1：完整纪录片章节

1. 接入真实 Forge Fork 导出数据。
2. 完成池子准备 / 流动性压低 / 重复 Swap / 资产提取的连续叙事。
3. 添加多池 / 多链影响及响应阶段。
4. 将旁白、字幕、交易证据标签和音效完全绑定到 storyboard。

### P2：视觉打磨

1. 镜头运动和景深。
2. 粒子材质、光照、运动模糊（注意渲染成本）。
3. 颜色 / 字幕一致性。
4. 音效混音、旁白 ducking、关键瞬间留白。
5. 逐段检查视觉信息是否准确、易懂。

---

## 10. 事实口径与参考资料

### 技术机制

- Certora — Breaking Down the Balancer Hack：解释 `_swapGivenOut` 中输出数量缩放向下取整、协议保护的常见经验法则，以及低流动性如何放大误差。  
  https://www.certora.com/blog/breaking-down-the-balancer-hack#section-2
- Balancer 官方 — Nov 3 Exploit Post-Mortem：解释 Exact-Out 舍入错误、攻击前提、Composable Pool / Batch Swap 的作用、连续 Swap 降低 Invariant，以及 Internal Balance 后续提款。  
  https://medium.com/balancer-protocol/nov-3-exploit-post-mortem-51dcbeb6b020
- OpenZeppelin — Understanding the Balancer v2 Exploit：更深入的调用路径、Scaling Factor 和舍入细节。  
  https://www.openzeppelin.com/news/understanding-the-balancer-v2-exploit

### 损失口径

- Balancer 官方 Post-Mortem：约 `$94.8M`，指 Balancer 自己部署的 V2 池用户资金估计被盗。  
- OpenZeppelin：超过 `$120M`，指 Balancer 与其 Forks 的更广泛影响范围。  
- 不得在标题、字幕、图表或旁白中混淆两种统计范围。

### 重要事实边界

- 本次攻击并不意味着 Balancer 所有版本或所有池类型都存在相同漏洞。
- 官方报告指出，受影响主体是特定的 V2 Composable Stable Pools；V3 具有不同架构和代码库，不受该次漏洞影响。
- Internal Balance 本身不是漏洞根因，只是部分资金在最终提现前的记账位置。
- 17.988... 向下截断为 17 的展示数字是舍入教学示例。正式攻击数值、误差、Swap 顺序和状态必须取自本地 PoC / Forge 输出。

---

## 最终创作原则

**让观众先看见一个微小错误，再亲眼看见它如何改变整个池子的状态。**

不要用术语压倒观众，不要用炫酷动画掩盖机制，也不要只展示最后的损失数字。每一个镜头都要回答一个简单问题：

- 刚刚发生了什么？
- 为什么会发生？
- 池子因此发生了什么变化？
- 这一步如何为下一步攻击创造条件？
- 最后，真实资产究竟在什么时候离开了 Vault？

如果观众看完以后，能够用自己的话解释“为什么一个本来想保护协议的向下取整，在低流动性条件下反而让攻击者少付钱”，这期视频就完成了最重要的任务。
