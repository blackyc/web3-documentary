# 线索 6：Aramid 三链攻击的真实损失、资产缺口与恢复模拟器

> **交付对象：** 后续调查 Agent  
> **调查主题：** Base / Algorand / Voi 三链攻击路径、真实资金损失口径、恢复模拟器及待补齐证据  
> **资料基准：** 2026-11-27；Aramid Incident Map 页面标注最近同步时间为 2026-11-26 14:05 CET。  
> **重要原则：** 本文是调查线索与数据口径说明，不是最终审计结论。不要把报告披露、模拟器假设、地址余额、交易事实和推断混成同一类数据。

---

## 0. 给 Agent 的任务说明

请围绕 Aramid Bridge 2026-11-21 事件，完成一次**以真实经济损失和恢复方案为中心**的补充调查。

用户已负责主要技术分析、攻击代码和攻击时间线追踪。当前重点不是重复解释签名重放漏洞，而是：

1. 解释 Base、Algorand、Voi 三条链在事件中的不同角色。
2. 核实 27.1B / 24.67B / 24.56B 等 aVOI 数字的统计口径。
3. 区分攻击者直接兑现收益、协议真实资产流出、流动性池损失、无背书代币数量、恢复/兑付缺口。
4. 检查 Aramid Incident Map & Recovery Proposal 的模拟器数据和恢复选项。
5. 追踪 125.03M VOI Escrow 出金、79.07M 左右返还、当前 79.12M Escrow 余额之间的完整资金关系。
6. 检查各类数字是否有重复计算、统计时间不同、代币数量与美元价值混淆等问题。
7. 输出可以作为视频视觉素材的数据：三链资金流、主要损失构成、恢复前后资产负债变化、未解决缺口。

### 必须遵守的调查规则

- 不要把 27.1B aVOI 或 24.56B 无背书 aVOI 写成美元损失。
- 不要把 125.03M VOI 全部算成原始攻击者个人获利；其中包括其他套利地址收到的资产。
- 不要把 TP33C、UC3I6、KXMDJ 等事后套利者自动归类为最初攻击者。
- 不要把 DEX 池内持有的 aVOI 全部等同为 LP 的美元损失；必须同时检查配对资产余额、LP 可提取资产和池子状态。
- 不要把恢复模拟器中的 Council Grant、套利者自愿返还、OTC 买入或社区注资算作已到账资金。
- 不要把“清理 24.56B 代币成本 $0”解释为整个事件修复没有成本；这只表示模型中旧代币供应清理本身不需要按市场价回购。
- 所有金额保留原始 Token 精度；美元估值必须标注价格来源、估值时间和计算方式。
- 每一条关键事实都尽可能给出交易哈希、区块/round、UTC 时间、地址、资产数量和来源链接。
- 官方报告的时间、页面标注时间、链上时间如有冲突，逐项列出，不得自行强行统一。

---

## 1. 当前核心结论（待 Agent 逐项核验）

### 1.1 一句话理解三链角色

- **Base：漏洞发生地。** Aramid Base Bridge 接受重复 Claim，释放原本锁在桥合约中的 aVOI / aALGO，制造大规模无背书代币供应。
- **Algorand：兑换与流动性受损地。** 无背书 aVOI 进入 Tinyman / Pact 等池子，形成大量异常代币余额，并伴随真实 ALGO、USDC 等配对资产流出或流动性损失。
- **Voi Network：原生 VOI 实际出金地。** Voi Escrow 在收到对应跨链请求后释放原生 VOI；公开事件资料称约 125M VOI 在攻击期间离开 Escrow。

三条链均为独立网络；Algorand 和 Voi 都是 AVM 网络，但不能把二者视作同一条链。Aramid 文档列出的 Chain ID：Base 8453、Algorand 416001、Voi 416101。

### 1.2 关键规模数字

| 指标 | 当前页面 / 报告披露 | 正确解释 | 不应如何解释 |
|---|---:|---|---|
| Base 侧重复 Claim 释放 | 约 27.1B aVOI | 攻击过程中重复领取的桥内资产规模；Voi Network 报告口径 | 不是 27.1B 美元损失 |
| 事件后旧 aVOI 总流通量 | 约 24.67B | Aramid 恢复页面用于清理前的总流通量快照 | 不是全部都是攻击者钱包余额 |
| 无背书旧 aVOI | 约 24.56B | 恢复方案希望清理/作废的异常代币数量 | 不代表需要花 24.56B 美元回购 |
| Primary Attacker Take | 约 $8,546 | Aramid Incident Map 当前列出的直接可兑现收益口径：58.8K ALGO + 约 $4.1K Base Uniswap + $84 Tinyman | 不是协议全部经济影响 |
| Hard Cash Bridge Deficit | $6,434 | 页面列出的 aAlgo 缺口约 $4,572 + aUSDC 缺口约 $1,862 | 不等于攻击者直接收到的金额；不可直接与 $8,546 相加当作无重叠总损失 |
| Voi Escrow 攻击期出金 | 约 125.03M VOI | 原生 VOI 真实流出规模；包含不同事后接收地址 | 不是全部由最初攻击者本人兑现 |
| Voi Escrow 当前余额 | 约 79.12M VOI | 页面 2026-11-26 同步时余额 | 不是净追回金额的直接替代值 |
| 11 月 25 日自愿返还 | 页面写约 79.07M VOI | 当前 Escrow 余额的重要来源之一，需要逐笔核验 | 不能把“自愿返还”全部理解为攻击者原路返还 |
| 1:1 正常 aVOI 兑付需求 | 约 102.15M VOI | 清理旧代币后，恢复方案准备 1:1 覆盖的合法持有人 / LP 需求 | 不等于旧 aVOI 总供应量 |
| 仍需覆盖的 VOI 缺口 | 页面写约 23.02M VOI | 按页面当前选择/口径，含 Base Uniswap LP 需求 | 不应与 125.03M 出金简单相减替代 |

### 1.3 核心结论

当前公开恢复页面显示，这次事件的**直接液态套现规模约 $8.5K**，另有约 **$6.434K 的 aAlgo / aUSDC 桥接现金缺口**，以及需要单独处理的 VOI 兑付、LP 和旧代币清理问题。

因此更准确的定性是：

> **小规模直接套现 + 大规模无背书代币供应 + 桥接储备与 LP 资产缺口 + 生态迁移/恢复成本。**

不要将其简单包装成“数十亿美元被盗”。27.1B、24.67B、24.56B 都是代币数量，不是 USD 价值。

---

## 2. 三链攻击路径摘要

### 2.1 Base（EVM）：签名重放发生地

关键对象：

- Aramid Base Bridge：`0xc7faa8f8c6d9dc05abf3c5aa741a38f9a6d1c263`
- aVOI：`0xb40c776253c4bbc18a9e635acc183359e5fa22f9`
- Primary attacker：`0x99ed4bed57855bccdd1cf2127220c3119ec21ba4`
- Post-crash arbitrageur #1：`0x6a172cddd17caf1918fe01179441866c6302be93`
- USDC 后续接收地址：`0xa5c1ce365ddb5a91ff466774ec4bdf8f97cb9f55`

事件资料描述：

- 同一源交易与同一组验证者签名被多次 Claim。
- Voi Network 报告称各笔 Algorand → Base 存款在 Base 上被 Claim 约 5–18 次。
- Voi Network 报告统计：约 1.73B aVOI 存入对应约 27.1B aVOI 在 Base 释放。
- 事件恢复页快照：Base 约 22.17B aVOI 流通，其中约 22.14B 无背书。
- 0x99ed 卖出约 550M+ aVOI，恢复页列出转出约 $4,110 USDC；目前仍标记约 499.5M aVOI，旧代币作废后价值按页面为 $0。
- Base Uniswap V3 LP 攻击前快照：约 29.33M aVOI + $3,989 USDC；目前可提取 USDC 约 $417，页面估计净 USDC 损失约 $3,572。

**需要 Agent 核实：**

1. 550M+ aVOI 的准确 Swap 列表、交易哈希、每笔输出 USDC。
2. Voi Network 报告中的 50M aVOI → $2,292，以及 500M aVOI → $1,144，合计约 $3,436；这与恢复页列出的 $4,110 USDC 转出金额并不完全相同。查明 $4,110 是否包含其他卖出、余额转移或其他来源。
3. 27.1B 释放量、22.17B 当前流通量、22.14B 无背书量之间的统计差异。
4. Base Uniswap V3 池的完整地址（恢复页目前只显示 `0x11de...`）、LP 快照区块 60523959 及 LP 提取记录。
5. 0x99ed 的 499.5M aVOI 最终状态，以及 4,110 USDC 到 `0xa5c1...` 后的后续流向。

### 2.2 Algorand：真实 ALGO 和 DEX 流动性受损地

主要攻击者地址：

`LCP2QD4UJC6BMSPFJP2QQWYPMYKS234HMN5SBTHIPGJ5SBOV26PXMWTDUY`

事件恢复页地址表：

- 攻击者净余额约 57,211 ALGO。
- 合计攻击者取走约 58.8K ALGO，其中约 57.2K 来自桥接储备，另约 1.6K 来自 Tinyman；恢复页还指出约 3.3K 预攻击 Escrow fee surplus 影响净 aAlgo 缺口统计。
- 主要攻击者曾将约 58K ALGO 汇总至另一个地址（页面只缩写为 `7KSWO2WG...`），并标注 OSINT CEX trace，尚需 Agent 复核完整资金链。
- 图示资料称攻击者将约 460M aVOI 投入 Tinyman，得到约 1,590 ALGO（约 $84）。
- 另一个事后套利地址从 Base 侧购入崩盘 aVOI 后，向 Algorand / Voi 桥接；KXMDJ 地址收到约 2.05B aVOI，卖出约 1.55B，获得约 $4,325 USDC，剩余约 500M aVOI。

恢复页列出 Algorand 5 个 AMM 池合计持有约 635.5M aVOI：

| 池 | DEX / 配对 | aVOI 数量 | 配对资产 / 余额备注 |
|---|---|---:|---|
| `D6NWRMDOIBMOTAQABMZQW5FO3E5JS4K3ING73FM3YZVFYPS4DQ4NMSQZNA` | Tinyman V2 aVOI/USDC | 265.1M | 约 $119 USDC |
| `XYVVJV4DHW3SKW4FAJYWDQREQOLSZTFSWJFLUIFVWCPBVYOBF7FKWRMKTE` | Tinyman V2 aVOI/ALGO | 85.4M | 约 434 ALGO |
| `3UL4DIAQ6FKXHC7BZQSBQRMY6CT2KWCMRSM5AOHVAIULE2MYSJ3WKBRA2Q` | Pact aVOI/USDC | 136.4M | 约 $57 USDC |
| `TTGIMTSEL56QG23M4Y2J3HBGKDQNVTCUNM27ZJYYN6JY2KT4Q3Q256EKMY` | Multi-pool HLTPv01 | 110.8M | 需核实具体池内配对资产 |
| `VPI7XRNX4HON3NJDRK5WQG6ASKJ44ML7E2ZXWHOR3VDSPV3W2CCOM7KNGA` | Pact aVOI/POW | 37.8M | 约 60,291 POW |
| **合计** | 5 个池 | **635.5M** | 不应将 aVOI 数量直接换算为美元损失 |

恢复页提示：Tinyman V2 / Pact 可能把 AMM 内部储备状态和 ASA 余额分别记录。如果直接 clawback 池内 aVOI，可能导致内部状态不一致、Swap 失败或 LP 无法移除流动性。因此恢复方案倾向于不破坏旧池，改为退役旧 ASA 并发行 v2 ASA。

**需要 Agent 核实：**

1. 每个池在攻击前、攻击期间、当前的 aVOI 与配对资产余额。
2. 460M aVOI 倾销、1.55B aVOI 出售、约 $4,325 USDC 收入的交易集合与真实 Tx ID。
3. `7KSWO2WG...` 汇总地址的完整地址及后续 CEX 资金流；不要仅凭标签就认定 CEX 已确认归属。
4. 两个 Tinyman 池 350.52M aVOI 与五个 Algorand 池 635.5M aVOI 是不同统计范围，不能混用。
5. 评估真实 LP 配对资产损失，不要按池内 aVOI 面值计算。

### 2.3 Voi Network：原生 VOI Escrow 出金地

官方桥接地址（Aramid 文档）：

`ARAMIDFJYV2TOFB5MRNZJIXBSAVZCVAUDAPFGKR5PNX4MTILGAZABBTXQQ`

主要地址：

- Post-crash arb #2 / Voi 侧接收者 TP33C：`TP33CGHWFSRX5FPVRUF2M2QXUMZE25KBUTYY3FQD34RDQF2B5Z6B4YKJXU`
- 对应 Algorand 地址 H3A7：`H3A7GQA62RWHF2B7M7VOB3WFEZXCTL63J56SFITK7PAJ6OWLCCQYVR6UTI`
- Post-crash arb #1 的 Voi / Algorand 相关地址见第 4 节。

事件数据：

- Voi Escrow 在攻击期间总计释放约 125.03M 原生 VOI。
- TP33C 收到约 91.64M VOI，随后将其包装为 wVOI 并在 HumbleSwap 出售；恢复页记录出售获得约 844.67 aUSDC，随后约 $845 aUSDC 跨回 Algorand，TP33C 剩余约 10.88 VOI。
- HumbleSwap 页面 / 用户流程图标注池子目前持有约 61.45M VOI；需要通过池子交易和余额变动确认。
- UC3I6 + KXMDJ 相关地址合计持有约 30.07M 未售出原生 VOI（约 20.08M + 9.99M）。
- 小型套利地址 DLSTY / DH34M / SJGKM 合计约 1.21M VOI（用户提供的图示线索）。
- 页面标注 2026-11-25 有约 79.07M VOI 自愿返还，2026-11-26 Escrow live balance 为约 79.12M VOI。

**需要 Agent 核实：**

1. 125.03M VOI 的每笔 Escrow 出金交易哈希、接收地址、UTC 时间和金额。
2. 79.07M VOI 的返还交易哈希、原始发送方、接收方、备注字段，以及是否全部可归因于套利地址的自愿返还。
3. 79.07M 返还、79.12M 当前余额、此前 Escrow 存量之间的差额和时间变化。
4. TP33C 收到 91.64M VOI 的完整交易序列、HumbleSwap 每笔 Swap、844.67 aUSDC 的实际交易输出及后续跨链记录。
5. UC3I6 / KXMDJ 的 30.07M VOI 当前是否仍然可用、冻结或已返还；模拟器的 90% voluntary return (27.06M) 是假设值还是已达成安排。
6. HumbleSwap 约 61.45M VOI 的池子库存、对手资产余额、LP 份额及当前可兑换价值。

---

## 3. 真实套现、真实缺口和非现金损失必须分开

### 3.1 直接攻击者套现（Primary Attacker Take）

Aramid Incident Map 页面列出：

- 约 58.8K ALGO；
- 约 $4.1K Base Uniswap；
- 约 $84 Tinyman；
- 合计约 **$8,546**（页面取整值）。

页面的脚注还解释：攻击者取得约 58.8K ALGO，其中 57.2K ALGO 来自 bridge，约 1.6K 来自 Tinyman；而 live aAlgo deficit 是 53,920 ALGO（约 $4,572），因为约 3.3K 预攻击 escrow fee surplus 改变了净储备缺口口径。

**注意：** 58.8K ALGO 的直接拿走量与 53,920 aAlgo 的净缺口是不同口径，不要将二者简单相加。

### 3.2 其他桥接现金缺口（Hard Cash Bridge Deficit）

恢复页目前列出：

- aAlgo：约 $4,572；
- aUSDC：约 $1,862；
- 合计：**$6,434**。

这是协议资产负债/储备缺口，不是一个单独攻击者的钱包收入，也不一定与直接收益完全独立。Agent 必须检查是否存在交叉计数。

### 3.3 VOI 资产流出和恢复需求

- 攻击期出金：约 125.03M VOI。
- Escrow 余额（页面同步时）：约 79.12M VOI。
- 1:1 合法 aVOI backing 目标：页面 headline 约 102.15M VOI。
- 含 Base LP 的页面 VOI 缺口：约 23.02M VOI。
- 不含 Base LP 时，页面称需求可降至约 0M / 有约 6.3M VOI surplus（受页面模型选项影响）。

这些是**资产数量与 backing 模型**，不能直接用单一 VOI 市价乘以所有数字得出损失。尤其 VOI 在浅流动性市场上的现货价格可能无法代表大额变现价格。

### 3.4 旧 aVOI 清理与用户迁移

恢复页将 24.56B 无背书旧 aVOI 标记为 `$0 Token Cost`，核心是将旧 Base token 和旧 Algorand ASA 退役 / 排除在桥接白名单之外，再以 1:1 快照方式为事故前合法持有人部署干净 v2 aVOI。

这意味着：

- 大量异常 token 供应可以通过合约/资产退役和快照清理，不需要按旧币面值花钱回购。
- 事故前合法持有人仍需要被 1:1 覆盖。
- LP 的配对资产、桥接现金缺口、DorkFi 借贷头寸、迁移和重新做市仍然有实际成本。
- 不能说“清理成本为零，所以没有损失”。

---

## 4. Aramid Incident Simulator / Recovery Proposal

主页面：<https://incident.aramid.finance/#sim>

页面标题：**Aramid Bridge — Incident Map & Recovery Proposal**  
页面说明：可视化链上参与者、链、资产、美元价值和恢复计划；与 `explorer.aramid.finance/funds` 同步。  
页面状态：**Draft Proposal · Voi Council & Ecosystem Discussion**。不是最终已执行的恢复方案。

### 4.1 模拟器的主要输入项

| 输入 / 选项 | 页面内容 | 正确理解 |
|---|---|---|
| Voi Council Grant Under Review | 50M VOI | Council 讨论中的资金支持，不是已到账资金 |
| Additional VOI Recovery / Future Support | 初始 0.0M VOI | 未来 HumbleSwap buyback / OTC / ecosystem support 的模型输入，不是承诺 |
| Arb #1 Voluntary VOI Return | 90% / 27.06M VOI | 按 UC3I6 + KXMDJ 持有 30.07M VOI 计算的假设返还场景，不应视为已完成返还 |
| Include Base Uniswap LP aVOI | +29.33M VOI | 是否把 Base Uniswap LP 的合法 pre-hack aVOI 也纳入 1:1 backing |
| Include Minor Wrapped Shorts | aETH 0.1785 (~$500)、acbBTC 0.0111 (~$995)、aWBTC 0.0029 (~$260) | 次要 wrapped token 缺口估值约 $1,755，需确认是否纳入最终方案 |
| Community / OTC LP Seed Reference | ~$1,500 HumbleSwap + ~$3,000 v2 Tinyman = ~$4,500 | 做市参考规模，不是已筹集资金 |

### 4.2 恢复方案 Option A / Option B

**Option A — 保留 Algorand ASA 2320775407，执行 clawback**

- 保留旧 Algorand ASA（Base 旧 aVOI token 仍将退役）。
- clawback 事故后约 2.42B Algorand 无背书余额。
- 需要解决 5 个 AMM 池内部 reserve state 与 ASA 余额不同步的风险。
- 若直接从 Tinyman V2 / Pact 池 clawback aVOI，可能造成 Swap 失败、remove_liquidity 回滚，导致 LP 的 ALGO、USDC、POW 被困。
- 如果不处理池子，则 635.5M 无背书 aVOI 仍在池中，桥重新开放后可能继续形成再抽取风险。

**Option B — 退役旧 ASA 2320775407，发行干净 v2 ASA**

页面标记为 Recommended / Zero AMM Risk，但仍是 draft proposal：

- 保留旧 AMM 池，让 LP 自行提取剩余 ALGO / USDC / POW，避免直接 clawback 导致 LP 资产被困。
- 永久将旧 Algorand ASA 2320775407 和 Base 旧 aVOI token 0xb40C 从 Aramid bridge 中 delist。
- 旧池里的 635.5M aVOI 和约 1.8B 买入者持有的异常 aVOI 不再能通过桥兑付真实 VOI。
- 新建 Algorand v2 aVOI，按 2026-11-21 21:06 UTC 快照为合法持有人 1:1 分配；页面给出的 Algorand 合法用户需求约 69.95M。
- Base 非 LP 合法钱包约 2.82M aVOI；Base Uniswap LP 另有约 29.33M aVOI。
- 代价是用户需要 opt-in 新 ASA，DEX / DorkFi 需要重新上架和迁移。

### 4.3 页面提出的执行顺序

1. **Containment & Outreach：** 对 KXMDJ 的 500M Algorand aVOI 进行处理；与 0x6a17 / UC3I6 / KXMDJ 协调 30.07M VOI 自愿返还。
2. **Reset aVOI Supply：** 退役 Base 旧 aVOI；Algorand 在 Option A 与 Option B 中选择。
3. **Patch & Upgrade：** 审计验证 patch `3f5b8949`，并加入 governance domain separation、pause；部署 reserve monitor 和自动 circuit breaker。
4. **Refill & Price Reset：** 补足 aUSDC / aAlgo 缺口，完成剩余 VOI backing，重新做市。
5. **Phased Relaunch：** 先验证 1:1 backing，再逐步开放 Voi ↔ Algorand 和 Base v2。

Agent 需确认以上项目的实际执行状态；不能仅凭页面中的执行步骤推断已经完成。

---

## 5. 关键地址索引

### 5.1 Base

| 角色 | 地址 | 说明 |
|---|---|---|
| Aramid Bridge | `0xc7faa8f8c6d9dc05abf3c5aa741a38f9a6d1c263` | Base / EVM bridge contract |
| aVOI | `0xb40c776253c4bbc18a9e635acc183359e5fa22f9` | Base 上旧 aVOI token |
| Primary attacker | `0x99ed4bed57855bccdd1cf2127220c3119ec21ba4` | 直接重复 Claim 的主要攻击地址 |
| Arb #1 | `0x6a172cddd17caf1918fe01179441866c6302be93` | 崩盘后买入旧 aVOI 的套利地址，不是原始攻击者 |
| USDC destination | `0xa5c1ce365ddb5a91ff466774ec4bdf8f97cb9f55` | 页面标记为收到约 $4,110 USDC 的后续地址 |
| Base Uniswap V3 pool | `0x11de...`（页面截断） | 需要查完整地址 |

### 5.2 Algorand

| 角色 | 地址 | 说明 |
|---|---|---|
| Primary attacker | `LCP2QD4UJC6BMSPFJP2QQWYPMYKS234HMN5SBTHIPGJ5SBOV26PXMWTDUY` | 初始攻击者 Algorand 地址 |
| Arb #1 / UC3I6 | `UC3I6EHSEP3DWMCR6IUGLOEPBAXFUOPIIZ56FX5WUHANXSSP5BY4WWXRPM` | 持有约 20.08M VOI（页面地址表） |
| Arb #1 / KXMDJ | `KXMDJ2UTDFPMZW5EQQJ3G222G7CC4NWSK4VCBKLP6MIPAADTB6N3YQLHOE` | 持有约 9.99M VOI + 500M Algo aVOI（页面地址表） |
| Arb #2 / H3A7 | `H3A7GQA62RWHF2B7M7VOB3WFEZXCTL63J56SFITK7PAJ6OWLCCQYVR6UTI` | 后续向 Voi 桥接的地址 |
| Tinyman V2 pool #1 | `D6NWRMDOIBMOTAQABMZQW5FO3E5JS4K3ING73FM3YZVFYPS4DQ4NMSQZNA` | aVOI / USDC |
| Tinyman V2 pool #2 | `XYVVJV4DHW3SKW4FAJYWDQREQOLSZTFSWJFLUIFVWCPBVYOBF7FKWRMKTE` | aVOI / ALGO |
| Pact pool | `3UL4DIAQ6FKXHC7BZQSBQRMY6CT2KWCMRSM5AOHVAIULE2MYSJ3WKBRA2Q` | aVOI / USDC |
| Multi-pool HLTPv01 | `TTGIMTSEL56QG23M4Y2J3HBGKDQNVTCUNM27ZJYYN6JY2KT4Q3Q256EKMY` | 需要核对池结构 |
| Pact pool | `VPI7XRNX4HON3NJDRK5WQG6ASKJ44ML7E2ZXWHOR3VDSPV3W2CCOM7KNGA` | aVOI / POW |

### 5.3 Voi

| 角色 | 地址 | 说明 |
|---|---|---|
| Aramid Escrow | `ARAMIDFJYV2TOFB5MRNZJIXBSAVZCVAUDAPFGKR5PNX4MTILGAZABBTXQQ` | 官方文档中的 Voi / Algorand bridge address；两个 AVM 网络使用此地址 |
| Arb #2 / TP33C | `TP33CGHWFSRX5FPVRUF2M2QXUMZE25KBUTYY3FQD34RDQF2B5Z6B4YKJXU` | 收到约 91.64M VOI 后在 HumbleSwap 出售 |
| HumbleSwap pool | `H4F46...`（页面/用户图示截断） | 需要查完整池地址 |
| Small arb #1 | `DLSTY...`（截断） | 用户图示称收到约 1.21M VOI 中的一部分 |
| Small arb #2 | `DH34M...`（截断） | 同上 |
| Small arb #3 | `SJGKM...`（截断） | 同上 |

---

## 6. 需要重点解释和核对的数字矛盾

以下不是要自动“修正”的错误，而是交给 Agent 做源头核对的 discrepancy list。

| 项目 | 资料 A | 资料 B | Agent 需要做什么 |
|---|---:|---:|---|
| 重复 Claim 释放量 | Voi Network 报告约 27.1B aVOI | 用户前期图示约 22.14B 无背书 Base aVOI | 区分累计释放、事件后流通、无背书余额和 snapshot cutoff |
| 旧 aVOI 总量 / 无背书量 | 恢复页约 24.67B circulating | 无背书约 24.56B | 核实约 0.11B 合法/已有 backing 部分及各链拆分 |
| Base 当前流通量 | 恢复页约 22.17B | 用户图标注约 22.14B unbacked | 这两者一个是 circulating，一个是 unbacked，不能直接比较 |
| 主攻击者 Base 出售所得 | Voi 报告两笔卖出约 $2,292 + $1,144 = $3,436 | 恢复页说扫出约 $4,110 USDC | 核实 $4,110 是 proceeds、balance transfer 还是更大范围收入 |
| VOI Escrow 返还 | 恢复页 headline 约 79.07M voluntary return | 当前 Escrow 余额约 79.12M | 逐笔重建返还和原有余额；检查页面约 0.05M 误差/口径差 |
| Escrow 余额构成 | 页面某处写 78.87M + 0.20M voluntary returns | 文字另处写 79.07M / 79.12M | 页面数字内部存在约 0.05M 算术/口径差，要求链上复核 |
| 正常 1:1 backing 需求 | 页面写 102.15M | simulator 计算段落写 102.09M | 查精度、Base LP、Arb 与具体 toggle 选择 |
| VOI 剩余缺口 | 页面 headline 约 23.02M | simulator 某计算区写 25.03M remaining after grant & arb return | 检查不同输入选项、grant/return 是否默认启用，保存 UI 状态和计算公式 |
| ALGO 损失 | 攻击者净 57,211 ALGO | 恢复页直接 taken 58.8K ALGO（57.2K bridge + 1.6K Tinyman） | 区分攻击者余额净值、总流出和卖出来源 |
| VOI 返还与 125M 出金 | 约 125.03M 出金 | 约 79.07M 返还 + 79.12M 当前余额 | 不可将余额直接等同为返还总量；按逐笔交易重建完整余额桥接表 |

---

## 7. Agent 最终需要交付的成果

### 7.1 数据文件

建议输出如下文件：

```text
aramid_clue6_analysis/
├── executive_summary.md
├── three_chain_flow.md
├── loss_reconciliation.csv
├── recovery_simulator_inputs.md
├── recovery_scenarios.csv
├── verified_addresses.csv
├── base_transactions.csv
├── algorand_transactions.csv
├── voi_transactions.csv
├── escrow_balance_reconciliation.csv
├── lp_pool_snapshots.csv
├── discrepancies.md
└── sources_and_evidence.md
```

### 7.2 每笔交易字段

```json
{
  "chain": "Base | Algorand | Voi",
  "tx_id": "",
  "block_or_round": "",
  "timestamp_utc": "",
  "sender": "",
  "receiver": "",
  "asset_id_or_contract": "",
  "asset_symbol": "",
  "raw_amount": "",
  "decimals": null,
  "human_amount": "",
  "usd_value": null,
  "usd_price_source": "",
  "usd_valuation_time": "",
  "event_category": "attacker_proceeds | protocol_outflow | arb_flow | lp_inventory | return | recovery | migration",
  "evidence_url": "",
  "confidence": "verified | source_reported | inferred | unresolved",
  "notes": ""
}
```

### 7.3 最终分析必须有的图表

1. **三链资金流 Sankey：** Base → Algorand / Voi，各类 token 和真实资产分开画。
2. **Primary Attacker vs Arbitrageur 对照：** 原始攻击者、Arb #1、Arb #2、无辜 LP 不能混色。
3. **攻击前 / 攻击后 / 恢复方案后的资产负债表：** 旧 aVOI 供应、合法 backing、Escrow 储备、现金缺口分开显示。
4. **Voi Escrow 流水瀑布图：** 初始余额 + 每笔出金 − 每笔返还 = 当前余额。
5. **LP 资产损失图：** aVOI 数量与配对资产（USDC / ALGO / POW）分列，不把无背书代币数量当作美元损失。
6. **恢复模拟器情景对比：** Option A / Option B、是否纳入 Base LP、是否假设 Council Grant、是否假设 Arb return。

---

## 8. 视频叙事可使用的准确表达

建议采用以下表达，避免夸大损失：

- “数百亿枚 aVOI 被重复领取”——用于描述代币释放规模。
- “攻击者直接可兑现收益约 8.5K 美元”——引用 Aramid 当前 incident map 的口径，并标注来源。
- “约 125M 原生 VOI 曾从 Voi Escrow 流出”——描述真实资产流出，不等于全部被攻击者套现。
- “约 91.64M VOI 被转入 HumbleSwap 路径，最终只抽出约 845 aUSDC”——需以逐笔池交易再次核实；重点表现流动性深度不足。
- “恢复工作的核心是清理约 24.56B 无背书旧 aVOI，并为约 102.15M 合法 aVOI 需求建立 1:1 backing”——这是恢复方案目标，不表示已完成。
- “模拟器展示的是方案情景，不是已经执行的追回结果。”

不建议使用：

- “攻击者盗走了 27.1B 美元”。
- “攻击者把 125M VOI 全部卖成现金”。
- “所有拿到 aVOI 的地址都是攻击者”。
- “50M VOI Council Grant 已经到账”。
- “79.07M VOI 已经全部追回自原始攻击者”。
- “恢复成本为零”。

---

## 9. 原始资料与查询入口

### 官方 / 项目方

- Aramid Incident Map & Recovery Proposal：<https://incident.aramid.finance/#sim>
- Aramid Supported Networks and Assets：<https://docs.aramid.finance/docs/supported-networks-and-assets/>
- Aramid Arbitrage & Claim 文档：<https://docs.aramid.finance/docs/arbitrage/>
- Aramid Bridge 使用文档：<https://docs.aramid.finance/docs/using-aramid-bridge/>
- Voi Network 事件报告：<https://x.com/Voi_Net/status/2124387898757611938>

### 独立分析 / 事件索引

- OAK — Aramid Bridge exploit analysis：<https://onchainattack.org/document/examples/2026-11-aramid-bridge-base-contract-signature-replay-unbacked-avoi-redemption/>
- DeFiHackLabs：<https://github.com/SunWeb3Sec/DeFiHackLabs>

### Explorer / Indexer

- BaseScan：<https://basescan.org/>
- Allo.info（Algorand）：<https://allo.info/>
- Voi Explorer：<https://explorer.voi.network/>
- Voi public Indexer：<https://mainnet-idx.voi.nodely.dev/>
- Tinyman：<https://app.tinyman.org/>
- Pact：<https://app.pact.fi/pools>
- HumbleSwap：<https://voi.humble.sh/>

### 页面当前数据的引用位置

Aramid Incident Map 页面（2026-11-26 同步）明确列出：

- Primary Attacker Take：约 $8.5K；
- Hard Cash Bridge Deficit：$6,434；
- Legit aVOI to Back：102.15M VOI；
- Voi Escrow Live Balance：79.12M VOI；
- 旧无背书 aVOI：约 24.56B；
- Option A / Option B 恢复模型；
- 5 个 Algorand AMM 池合计约 635.5M aVOI；
- Base Uniswap LP 约 29.33M aVOI 与 $3,989 USDC 攻击前快照；
- 当前页面列出的主要地址与余额。

OAK 独立分析明确提醒：它无法从公开信息独立核验每一跳链上资金流，完整主网交易哈希与完整事后报告仍需补齐。因此本文件所有“页面披露”数字仍应回到 explorer / indexer 做逐笔验证。

---

## 10. 本线索的最终调查问题

Agent 完成工作时，必须明确回答以下问题：

1. 原始攻击者实际拿走并可兑现的 USD 资产是多少？每个 token 分别多少？
2. 协议总的真实资产净流出是多少？其中有多少返还？
3. 125.03M VOI 是由哪些地址、哪些交易取走？79.07M 返还又由哪些地址、哪些交易组成？
4. 当前 79.12M Escrow 余额如何逐笔计算得出？
5. 102.15M 合法 backing 需求与 23.02M / 25.03M 缺口差异来自哪些模拟器开关？
6. 24.67B、24.56B、27.1B、22.17B、22.14B 分别代表什么统计概念？
7. Algorand 五个 AMM 池和 Base Uniswap LP 的真实配对资产损失各是多少？
8. Option A / Option B 哪个是页面当前推荐方案？截至调查日哪些步骤已完成、哪些仍是提案？
9. 将以上结果整理为一个不重复计数的最终损失表，并注明每个金额是直接套现、储备缺口、LP 损失、资产返还还是尚未承诺的恢复资金。

**最终目标：得到一份可审计、可追溯、可用于视频制作的 Aramid 三链资金与损失图，而不是只得到一个 headline 损失金额。**
