# Web3 攻击视频制作手册

这份文档记录 `web3-documentary` 的完整制作路径：从一条推文/一笔异常交易，到一条
可验证的 1080p 技术纪录片。目标不是“做个酷炫动画”，而是让观众看完能复述：

1. 协议原来是怎么运转的；
2. 攻击者具体改了哪个变量、绕过了哪条检查；
3. 钱怎么一步步离开协议；
4. 哪个数字是链上事实，哪个只是推断。

> 只做已公开事件的复盘。PoC 只在本地 fork 运行。

---

## 0. 一页流程

```
选题 → 线索表 → 隔离 PoC → fork trace → state.json
     → 脚本 → 分镜 → Remotion 场景 → 声音 → 渲染 → QA → 发布
```

时间分配大致是 **5:3:2**：一半时间在查证据和跑 PoC，三成在写脚本/分镜，两成在写画面和调渲染。
反过来做（先写动画再补事实）一定返工。

## 1. 选题

适合：

- 有明确攻击交易、且能在 fork 上复现的公开事件；
- 根因能用一句话说清（舍入、重放、价格操纵、权限配置……）；
- 损失/影响有多个独立来源可交叉验证；
- 有足够链上数据支撑 3–10 分钟的叙事。

不适合：

- 只有一张截图、没有交易哈希的“听说被盗”；
- 未披露的漏洞或正在进行的攻击；
- 需要猜测攻击者身份/动机才能讲的故事；
- 损失数字本身存在严重争议、且无法在片中标注口径的事件。

## 2. 搜集线索

### 2.1 来源分层

| 层级 | 典型来源 | 能提供什么 | 使用方式 |
| --- | --- | --- | --- |
| L1 链上 | Etherscan、BaseScan、Arbiscan、Algorand/Voi explorer、BlockSec Phalcon、RPC `eth_getLogs` | tx、block、UTC 时间、from/to、calldata、logs、token transfer、余额 | 最终事实，必须自己复核 |
| L2 官方 | 协议 X、Mirror/Medium、incident 页面、治理论坛 | 影响范围、暂停/恢复时间、官方损失口径、恢复方案 | 与链上对账后再用 |
| L3 安全研究 | Certora、OpenZeppelin、Trail of Bits、BlockSec、SlowMist、Bearby、SEAL 911 | 根因、攻击路径、修复建议 | 解释层，引用署名 |
| L4 社区 | dork.fi、onchainattack.org、X 长帖、TG/Discord | 线索入口、地址标签、待验证说法 | 只当线索，不当结论 |

### 2.2 证据表

每条线索一行，写进 `research/<slug>.md`：

```markdown
| # | 事实 | 证据（tx / 区块 / 地址） | 来源 | 时间 | 置信度 |
| --- | --- | --- | --- | --- | --- |
| 1 | 第一笔攻击交易 07:46:47 UTC | 0x6ed0…9742 / block 23717397 | Etherscan | 2025-11-03 | 已上链 |
| 2 | 第二笔提现间隔 84 秒 | 0xd155…8569 / block 23717399 | Etherscan | 2025-11-03 | 已上链 |
| 3 | 根因是 `_upscale` 使用 `mulDown` | Certora 分析 | certora.com/blog/… | 2025-11-07 | 高（待 PoC 复核） |
```

置信度只写三档：**已上链 / 多源一致 / 待验证**。不要写“应该”“可能”混进事实表。

### 2.3 金额对账

同一事件经常出现三个完全不同的“损失”：

| 口径 | 例子 | 能不能当标题数字 |
| --- | --- | --- |
| 代币数量 | 27.1B aVOI | 不能，除非同时给价格和估值时间 |
| 协议自有资金损失 | Balancer 自有 V2 池约 $94.8M | 可以，标注“自有池” |
| 多链/含 Fork 合计 | 约 $121.18M | 可以，标注“第三方统计、多链合计” |
| 攻击者直接套现 | Aramid 约 $8.5K | 可以，但不能等同于协议总损失 |

规则：

- 每个 USD 数字都要有**价格来源 + 估值时间 + 统计范围**。
- 不要把“无背书代币数量”乘一个现价当成损失。
- 不要把“攻击者收到”“协议流出”“LP 账面损失”“恢复缺口”混成一个数。
- 片中至少给一次口径说明；片尾再列一次来源。

### 2.4 地址角色

给每个地址建一行，不要合并：

```json
{
  "0x99Ed…1Ba4": "Base 侧攻击者",
  "0x6a17…2be93": "第二个 Base 钱包（事后买入崩溃的 aVOI）",
  "TP33C…": "Voi 侧接收/兑换地址",
  "0xc7fa…c263": "Aramid Base Bridge"
}
```

“攻击者”“套利者”“白帽”“受害者”“桥/池子”是不同角色。角色判断错了，叙事就错了。

### 2.5 目录

```
research/<slug>.md              事实表 + 来源链接
research/<slug>/raw/            原始 CSV/JSON（不入库）
storyboards/<slug>.md           分镜
src/content/episodes/<slug>/     script.json + state.json
```

原始导出（Etherscan CSV、xlsx）只放本地，仓库只保留整理后的事实表和交易哈希。

## 3. 用 DeFiHackLabs 验证 PoC

### 3.1 为什么隔离

DeFiHackLabs 有 929 个 PoC，覆盖 2018 至今的各种 Solidity 版本和 fork。整库编译会：

- 拉起几十个 solc 版本，耗时且容易失败；
- 历史接口与新接口冲突；
- 一个文件报错，整库都跑不了。

所以**一条攻击一个 Foundry 项目**，只拷这次需要的 PoC、接口和 `forge-std`。

### 3.2 建工作区

```bash
cd web3AttackRemotion/pocs
P=MyAttack
mkdir -p $P/src/test
cp ../DeFiHackLabs/src/test/interface.sol $P/src/interface.sol
cp ../DeFiHackLabs/src/test/<YYYY-MM>/<Xxx>_exp.sol $P/src/test/
cp -r ../DeFiHackLabs/lib/forge-std $P/lib/forge-std
```

`foundry.toml`：

```toml
[profile.default]
src = "src"
test = "src/test"
libs = ["lib"]
evm_version = "shanghai"
optimizer = true
optimizer_runs = 200
via_ir = true

[rpc_endpoints]
mainnet = "https://eth-mainnet.public.blastapi.io"
```

`remappings.txt`：

```
forge-std/=lib/forge-std/src/
```

不同 PoC 需要的链和接口不同：按 `vm.createSelectFork("mainnet"|"bsc"|"base"|…)` 补
`[rpc_endpoints]`；Balancer 的 PoC 还需要 `@balancer-labs/…` 的 remapping。

### 3.3 fork 区块

选**攻击交易前一块**：

```solidity
vm.createSelectFork("mainnet", 23717397 - 1);
```

这样攻击者的初始余额、池子状态、价格都和攻击前一致。用攻击后一块会复现失败，
或者得到一个已经被改变的状态。

### 3.4 读 trace

```bash
forge test --match-test testPoC -vvvv
```

重点看：

- 攻击者的第一笔资金从哪来（闪电贷/自有资金/授权转账）；
- 每次 `call` 的 `msg.sender`、目标合约、calldata；
- `Transfer` / `Sync` / `Swap` / `Claimed` 等事件的数量和顺序；
- 攻击合约最后把利润转给谁；
- 有没有 `revert` 被 catch 掉（有些 PoC 会 try/catch 多次尝试）。

PoC PASS 只说明“能跑通”，不说明“路径和真实攻击一致”。必须和链上 tx 的 trace 对照：
函数选择器、参数、调用顺序、事件数量。

### 3.5 导出画面数据

写一个独立的 `Export.sol` / `testExport()`，在关键阶段边界打印状态：

```solidity
console2.log(string.concat(tag, "|", phase, "|rate|", vm.toString(p.getRate())));
console2.log(string.concat(tag, "|", phase, "|bal|", vm.toString(token), "|", vm.toString(balance)));
```

输出整理成 `state.json`，只保留画面要用的字段：

```json
{
  "source": "Forge fork @ block 23717396 · DeFiHackLabs BalancerV2 PoC",
  "block": 23717396,
  "pools": {
    "oseth": {
      "rate": { "before": "1.0273…", "after": "0.0201…" },
      "balances": { "before": { "WETH": "4922.35…", "osETH": "6851.58…" } },
      "steps": { "drain": 22, "loop": 90, "settle": 9, "total": 121 }
    }
  }
}
```

### 3.6 链上自证

PoC 是“在 fork 上能重放”，还需要证明“重放的是真实路径”。两种做法：

1. **日志级校验**：直接抓链上事件，解 calldata，验证不变量。
   Aramid 的 `chain_verify.py` 校验 `b_len + d_len == 68`、`offset_b/offset_d` 固定，
   并统计同一源交易被重复 claim 的次数。
2. **状态级校验**：把 fork 导出值和链上 `eth_call` / archive node 的读数逐项对比。

```bash
cd web3AttackRemotion/pocs/Aramid
python chain_verify.py --json out.json
```

能自证到什么程度，片子里就敢说到什么程度。不能自证的部分，标注“据官方/据第三方”。

### 3.7 常见坑

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `os error 5` | 沙箱/权限拦了 solc | 在普通终端或有权限的会话里跑 |
| fork 超时/429 | 公共 RPC 限流 | 换 RPC、降并发、加重试 |
| `Stack too deep` | 本地变量太多 | 开 `via_ir = true`，或拆函数 |
| 余额对不上 | fork 区块选错 | 用攻击前一块，核对 block number |
| 事件数量对不上 | 漏了 internal tx / 多笔 batch | 用 trace + 浏览器 internal tx 一起看 |

## 4. 冻结事实

`state.json` 是画面唯一数据源。规则：

- 所有数字来自 PoC 导出或链上查询，不手写；
- 每个字段带来源注释（block、tx、脚本名）；
- 同一字段只出现一次，场景通过 `state.json` / `script.json` 读取；
- 事实变更时，改 `state.json` 并重跑 QA，不在 TSX 里打补丁。

## 5. 剧本

### 5.1 结构

3–5 分钟片建议 8–10 个镜头：

1. **Cold open**：一个反直觉的数字/动作，先抓人，不解释代码。
2. **正常状态**：用柜台/水池/账本类比讲清协议怎么运转。
3. **规则**：这次被利用的规则，原本是做什么的。
4. **攻击准备**：攻击者如何把状态推到可利用的区间。
5. **第一笔**：最小可复现单元，逐帧拆。
6. **放大**：重复/批量，展示规模。
7. **提现**：利润怎么落地。
8. **时间线/响应**：暂停、白帽、追回。
9. **结尾**：一句可复述的结论 + 口径/来源。

### 5.2 文案规则

- 一句结论 ≤ 22 个汉字，屏幕上不要铺满。
- 术语第一次出现：中文通俗说法 + 小号英文原名（如“平衡分 / INVARIANT”）。
- 不把“Invariant”说成“池子总资产”；它是数学状态指标。
- 不把“舍入向下”一概说成漏洞；要说清变量语义和资金流向。
- 损失数字必须带口径标签，不能混用。

### 5.3 数据格式

`src/content/episodes/<slug>/script.json`：

```json
{
  "slug": "balancer-v2",
  "fps": 30,
  "totalFrames": 6120,
  "shots": [
    {
      "id": "cold-open",
      "from": 0,
      "durationInFrames": 450,
      "kicker": "COLD OPEN",
      "number": "17.987862",
      "line1": "程序把小数点后面，丢掉了。",
      "source": "Certora · Balancer Post-Mortem · OpenZeppelin"
    }
  ]
}
```

有旁白的集，`script.json` 写 `narration`，`npm run episode:voice` 生成
`public/audio/vo/*.mp3`、`public/subtitles/<slug>.srt`、`timeline.json`。
时间线由**实测音频**生成，不手填秒数。

## 6. 分镜与画面

### 6.1 视觉语法

- 深色、克制，不做廉价 Cyberpunk HUD。
- 颜色有语义：正常=青蓝，流入=蓝绿，流出=金，误差=橙，风险=红，示意=灰。
- 重要数字出现时留白 0.5–1 秒，让观众读完。
- 一个镜头只推进一步；不要把三个概念塞进一屏。

### 6.2 组件复用

| 组件 | 用途 |
| --- | --- |
| `Stage` | 背景、网格、粒子、暗角、颗粒 |
| `Camera` | 推/移/荷兰角/失焦，关键帧驱动 |
| `Display / Lead / Mono / Kicker` | 字号层级 |
| `Panel` | 玻璃 HUD 卡片、角标 |
| `CipherGlyph` | 六边形/钥匙孔密码封印 |
| `FlowLines` | 曲线连接 + 数据包 |
| `Subtitles` | SRT 烧录字幕 |
| `AudioBed` | 多轨音量/淡入淡出 |
| `NodeNetworkScene3D` | WebGL 节点球 |

新视觉重复两次以上，就提升为 `src/components/` 组件。

### 6.3 帧驱动

- 动画只由 `useCurrentFrame()` 推导。
- 不用 `Date.now()`、`Math.random()`（用 `random(seed)`）、CSS transition、GSAP 播放。
- 所有素材走 `staticFile()`，字体本地加载。
- 文本放在 `VIDEO.safe` 内；有字幕时避开底部 150 px。

### 6.4 迭代

```bash
npx remotion still <Id> preview/s.png --frame=<n>
npm run render -- <Id> --frames 0-299 --out preview/slice.mp4
```

先看静帧，再看切片，最后整片。每改一次布局至少看 3 个时间点。

## 7. 声音

| 轨道 | 做法 | 注意 |
| --- | --- | --- |
| 旁白 | `edge-tts`，`zh-CN-YunyangNeural`，rate `-4%` | 每镜头一条，实测时长写时间线 |
| 配乐 | 本地 YuE2 Studio MCP 生成 instrumental | 按旁白区间 ducking，-23 LUFS 参考 |
| 音效 | 金币/撒钱/whoosh 等短素材 | 按帧位置放 `Sequence`，独立音量 |
| 字幕 | 按旁白文本分句，比例分配时间 | 烧录在画面底部，不遮主体 |

没有总线压缩/限幅。发布前用播放器听一遍：人声是否被音乐压住、音效是否刺耳、结尾是否突然截断。

## 8. 渲染与 QA

```bash
npm run render -- <Id> --out output/<name>.mp4
npm run inspect -- output/<name>.mp4
npm run frames -- output/<name>.mp4 --count 8
npm run qa -- output/<name>.mp4 --expect <seconds> --require-audio --name <name>
```

`render.mjs` 会在渲染后 ffprobe，失败即判失败；`qa.mjs` 检查容器、编码、分辨率、帧率、
时长、音轨、近黑帧。**QA 绿不等于能发**，必须人工看抽帧：

- 文字是否被裁/压字幕/对比不足；
- 是否有空镜、黑帧、错位；
- 数字是否与 `state.json` 一致；
- 音画是否对齐，字幕是否提前/滞后；
- 片尾来源和口径是否完整。

## 9. 新事件 checklist

- [ ] 事件已公开，有至少一笔可查攻击交易
- [ ] 线索表 ≥ 10 条，关键事实有 tx/block
- [ ] 金额口径分清：token / USD / 自有资金 / 多链合计
- [ ] 地址角色分清：攻击者 / 套利者 / 白帽 / 协议
- [ ] DeFiHackLabs 找到同类 PoC，或自己写了 fork test
- [ ] fork 区块 = 攻击前一块，`forge test -vvvv` 通过
- [ ] 关键路径有链上自证（日志/状态）
- [ ] `state.json` 字段全部可回指来源
- [ ] 脚本每句旁白在 `research` 有对应行
- [ ] 静帧检查 3 个时间点，切片检查 1 段
- [ ] `qa` 通过 + 人工看 8 帧
- [ ] 片尾列出口径、来源、免责声明

## 10. 发布

- 成片放视频平台；仓库只放代码、数据、文档。
- 简介里写清：事件日期、损失口径、PoC 仓库/commit、主要来源。
- 不放攻击者地址的“追凶”式指控；角色未确认时写“关联地址”。
- 收到更正时，优先改 `research` 和 `state.json`，再重渲染，不在评论区打补丁。
