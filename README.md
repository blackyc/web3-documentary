# web3-documentary

**用 0 元新增软件成本，把一次链上攻击做成 1080p 技术纪录片。**

不需要剪辑软件、素材库、配音演员或商用 API。Remotion 管时间线与动效，Manim 管数学，
Three.js 管 3D，FFmpeg 管转码与质检；攻击路径用 Foundry + [DeFiHackLabs](https://github.com/SunWeb3Sec/DeFiHackLabs)
在本地 fork 上复现。画面里的余额、汇率、步数、损失额都来自链上导出，不靠估算。

> **English** — A zero-software-cost pipeline for Web3 incident explainers: Foundry +
> DeFiHackLabs for verifiable PoCs, Remotion / Manim / Three.js for visuals, FFmpeg for
> mux and QA. Every on-screen number comes from a local fork export. See
> [`docs/attack-video-playbook.md`](docs/attack-video-playbook.md).

> **仅用于安全研究、教学和已公开事件的复盘。所有 PoC 只在本地 fork 运行，不要打到线上协议。**

---

## 成品

| 片子 | 时长 | 内容 | 形式 | 状态 |
| --- | --- | --- | --- | --- |
| `Episode-Balancer-V2` | 3:24 | 2025-11-03 Balancer V2 舍入漏洞：两笔交易、226 次 swap、约 $1.2 亿损失 | 1920×1080 / 30fps / 无旁白，BGM + 音效 | 已完成 |
| `Episode-BTC-Quantum` | 3:58 | AI 与量子计算时代的 Bitcoin 安全升级 | 1920×1080 / 30fps / 中文旁白 + 烧录字幕 + 本地配乐 | 已完成 |
| Aramid Bridge | — | Base / Algorand / Voi 三链签名重放 | 线索表 + 隔离 PoC + 链上校验脚本 | 研究样例，未出片 |

成片不放在仓库里，原因见 [什么没有上传](#什么没有上传)。渲染命令见[快速开始](#快速开始)。

## 成本

| 环节 | 用什么 | 现金成本 |
| --- | --- | --- |
| 时间线 / 动效 / 字幕 / 混音 | Remotion 4 + React 19 + TypeScript | 0（个人与 ≤3 人团队免费；商业授权另计） |
| 数学 / 密码学动画 | Manim CE | 0 |
| 3D | Three.js + @react-three/fiber + drei | 0 |
| 转码 / 抽帧 / 质检 | FFmpeg / ffprobe | 0 |
| 中文配音 | edge-tts | 0，无需 API key |
| 配乐 | YuE2 Studio 本地 MCP（可选） | 0，模型在本机跑 |
| PoC / 攻击路径 | Foundry + DeFiHackLabs | 0 |
| 字体 | Inter / JetBrains Mono / Noto Sans SC（OFL） | 0 |
| 画面素材 | 自绘 SVG、屏幕录制、本地生成 | 0 |
| AI 编码助手 | 可选 | 已有订阅则边际成本 0 |

合计：**除机器、网络和可选的 AI 订阅外，新增软件支出 0 元**。
一条 3 分半的 1080p 成片，本机渲染约 3.5 分钟；渲染失败重跑只花时间，不花授权费。

## 制作路径

```
公开线索 ──> 证据表 ──> DeFiHackLabs PoC（本地 fork）
               │                    │
               │                    v
               │           state.json / 调用栈 / 余额
               v                    │
       research/<slug>.md           │
               │                    │
               └──> script.json <───┘
                        │
          storyboard ───┤
                        v
              Remotion 场景（TSX）
                        │
        edge-tts / 本地配乐 / 音效
                        │
                        v
                 render.mjs → MP4
                        │
                        v
              qa.mjs + 抽帧目检
```

核心原则只有一条：**先证明，再讲故事。** 屏幕上的每个数字都要能回指一笔交易、一个
fork 区块或一份 `state.json`。视觉层不允许“猜一个差不多的数”。

## 环境

| 层 | 工具 | 本项目实测版本 |
| --- | --- | --- |
| 系统 | Windows 10 企业版 22H2 | macOS / Linux 也可，脚本按 Windows 写的 |
| 运行时 | Node.js / npm | 22.22.2 LTS / 10.9.7 |
| 视频引擎 | Remotion | 4.0.545（所有 `@remotion/*` 同版本） |
| UI | React / TypeScript | 19.3.1 / 5.9.3 |
| 3D | Three.js / R3F / drei | 0.187.0 / 9.8.2 / 10.7.9 |
| 数学动画 | Manim CE / Python | 0.22.1 / 3.12.10 |
| 公式排版 | MiKTeX | 25.12（可选，`MathTex` 才需要） |
| 转码 / 质检 | FFmpeg / ffprobe | 8.1.2 full build |
| PoC | Foundry | 1.10.0 |
| PoC 库 | DeFiHackLabs | commit `8a2b37f`，929 个 PoC |
| 浏览器 | Chrome Headless Shell | Remotion 自动下载，约 300 MB |
| 配音 | edge-tts | 免费在线语音，无 key |

## 安装

### 1. 基础工具

- **Node.js ≥ 20.19**（推荐 22 LTS）
- **FFmpeg ≥ 7**，`ffmpeg` 和 `ffprobe` 都在 `PATH`
- **Git**
- 可选：**Python 3.12**（Manim）、**Foundry**（PoC）、**MiKTeX**（公式）

Windows 下可用 winget：

```bash
winget install OpenJS.NodeJS.LTS
winget install Gyan.FFmpeg
winget install Python.Python.3.12
```

Foundry（Git Bash）：

```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

### 2. 项目依赖

```bash
git clone https://github.com/blackyc/web3-documentary.git   # 或你的 fork 地址
cd web3-documentary
npm ci
npx remotion browser ensure
```

`browser ensure` 会下载 Remotion 专用的 Chrome Headless Shell；不需要装系统 Chrome。
字体已经放在 `public/fonts/`（Inter、JetBrains Mono、Noto Sans SC，均为 OFL），
`assets/fonts/` 是拉丁字体的源副本。渲染不依赖 Google Fonts。

如果 `npm ci` 报 lockfile 不一致，用 `npm install` 重新解析一次。

### 3. 可选：Manim

```bash
# Windows
py -3.12 -m venv manim/.venv
manim/.venv/Scripts/python.exe -m pip install manim

# macOS / Linux
python3 -m venv manim/.venv
manim/.venv/bin/python -m pip install manim
```

Manim 用独立 venv，不污染系统 Python。`MathTex` 需要 LaTeX；没有 MiKTeX 时改用
`Text`，纯文字动画不受影响。

### 4. 可选：PoC

```bash
git clone https://github.com/SunWeb3Sec/DeFiHackLabs.git
git -C DeFiHackLabs checkout 8a2b37f
```

放在 `web3AttackRemotion/DeFiHackLabs/`（该目录已被 `.gitignore` 排除），
或任意路径，改 `pocs/*/remappings.txt` 即可。公共 RPC 够跑 fork 测试，但有速率限制；
需要稳定复现时换自己的 RPC，**不要把 key 写进仓库**。

### 5. 自检

```bash
npm run lint
npm run assets:test
npm run acceptance
npm run manim:test      # 可选，需要 Manim venv
```

`acceptance` 覆盖基础片、Three.js、音频字幕、FFmpeg 混流和抽帧；Manim 场景单独渲染，
结果会计入验收报告。全部通过才算环境就绪。

## 快速开始

### 预览

```bash
npm run studio          # http://localhost:3000
npm run compositions    # 列出所有 composition
```

### 5 分钟出一条片

Balancer 那集依赖三条音频（BGM、金币声、撒钱声）。没有原素材时先生成静音占位：

```bash
npm run assets:placeholder
npm run render:balancer
```

输出 `output/balancer-v2.mp4`。换成自己的音频后重跑同一条命令即可，代码不用改。

### 其他常用命令

```bash
npm run render:basics                                  # 10 秒环境测试片
npm run render -- Episode-BTC-Quantum --out output/btc.mp4
npm run render -- Episode-Balancer-V2 --frames 0-299 --out preview/slice.mp4

npx remotion still Episode-Balancer-V2 preview/s.png --frame=4000   # 只渲染一帧
npm run inspect -- output/balancer-v2.mp4                            # 时长/编码/流
npm run frames -- output/balancer-v2.mp4 --count 8                   # 抽帧到 preview/
npm run qa -- output/balancer-v2.mp4 --expect 204 --require-audio --name balancer
```

`qa` 只检查文件是否有效、分辨率/帧率/时长/音轨是否达标、有没有近黑帧；
**它不判断好不好看。** 出片前一定打开抽出来的帧看一眼。

## 制作一条新片

### 第 1 步：搜集线索

线索分四层，优先级从高到低：

| 层级 | 来源 | 用来确认 | 注意 |
| --- | --- | --- | --- |
| L1 链上 | Etherscan / BaseScan / 各链浏览器、BlockSec Phalcon、RPC `eth_getLogs` | tx hash、区块、UTC 时间、地址、金额、calldata、事件 | 一手证据；原始 CSV/JSON 原样保存 |
| L2 官方 | 协议 X、公告、incident 页面、post-mortem | 影响范围、暂停/恢复、官方损失口径 | 官方也会算错，必须和链上对账 |
| L3 安全研究 | Certora、OpenZeppelin、Trail of Bits、BlockSec、SlowMist、Bearby 等 | 根因、攻击步骤、修复建议 | 属于“解释层”，引用时署名 |
| L4 社区 | dork.fi、onchainattack.org、X 长帖、TG 讨论 | 线索入口、地址标签、待验证说法 | 只当线索，不当结论 |

每条线索按一行记录，写进 `research/<slug>.md`：

```markdown
| # | 事实 | 证据（tx / 区块 / 地址） | 来源 | 时间 | 置信度 |
| --- | --- | --- | --- | --- | --- |
| 1 | 第一笔攻击交易 07:46:47 UTC | 0x6ed0…9742 / block 23717397 | Etherscan | 2025-11-03 | 已上链 |
```

三条硬规则：

1. **金额分三列**：token 数量、USD 估值、估值时间与价格来源。不要把 27.1B 枚代币写成 27.1B 美元。
2. **地址分角色**：攻击者、受害者、套利者、白帽、桥/池子，不要合并成一个“黑客”。
3. **事实与推断分开**：`verified_facts` 和 `unverified_claims` 各放一边；片子里只讲前者。

线索够了再进下一步。不要一边写 JSX 一边猜攻击路径。

### 第 2 步：用 DeFiHackLabs 验证 PoC

DeFiHackLabs 收录了 929 个历史攻击 PoC（Apache-2.0），但**不要整库编译**：
不同年份的 Solidity 版本、接口和依赖会互相打架，编译一次要很久，还经常失败。

正确做法是**一条攻击一个隔离 Foundry 项目**，只拷需要的文件：

```bash
cd web3AttackRemotion/pocs
P=MyAttack
FILE=2026-11/Aramid_exp.sol            # 换成要复现的 PoC
mkdir -p $P/src/test
cp ../DeFiHackLabs/src/test/interface.sol $P/src/interface.sol
cp ../DeFiHackLabs/src/test/$FILE $P/src/test/
cp -r ../DeFiHackLabs/lib/forge-std $P/lib/forge-std
```

`foundry.toml` 关键项：

```toml
[profile.default]
src = "src"
test = "src/test"
libs = ["lib"]
evm_version = "shanghai"
optimizer = true

[rpc_endpoints]
mainnet = "https://eth-mainnet.public.blastapi.io"
```

fork 区块选**攻击交易前一块**，例如 Balancer 第一笔攻击在 `23717397`，PoC 里就写
`vm.createSelectFork("mainnet", 23717397 - 1)`。跑：

```bash
cd web3AttackRemotion/pocs/BalancerV2
forge test --match-test testPoC -vvvv     # 完整调用栈
forge test --match-test testExport -vv    # 导出每个阶段前后的池子状态
```

Aramid 样例还多一层**链上自证**：`chain_verify.py` 直接抓 Base 上的 `Claimed` 事件，
解 calldata，校验 `b_len + d_len == 68`、`offset_b/offset_d` 固定，确认 PoC 复现的是真实路径，
而不是写死了一个结果。

```bash
cd web3AttackRemotion/pocs/Aramid
forge test --match-test testExploit -vvv
python chain_verify.py
```

判断标准：

- PoC **PASS** 不等于路径正确。要看 `-vvvv` 的调用栈、事件和余额变化。
- 攻击者的初始资金从哪来、利润去了哪，必须能在 trace 里对上。
- 多链事件要分别 fork 每条链，不能拿一条链的结果代表全部。
- 公共 RPC 可能返回旧块或限流；关键数字用第二个 RPC 复核一次。

### 第 3 步：冻结事实

把 PoC 导出的数字写进 `src/content/episodes/<slug>/state.json`，作为画面唯一数据源。
Balancer 的 `state.json` 包含：fork 区块、两笔交易、两个池子的 before/after 余额、
BPT 供应量、`getRate()`、每段步数、单次截断的 `trick` 值。画面组件只读这些字段，
不在 TSX 里手写数字。

### 第 4 步：脚本与分镜

- `src/content/episodes/<slug>/script.json`：镜头 id、帧区间、屏幕文案、结论、来源。
- `storyboards/<slug>.md`：每个镜头一句结论 + 画面想法 + 旁白。
- `research/<slug>.md`：每条口播对应的事实与链接。

有旁白的集，先写 `script.json`，再跑 `node scripts/build-voiceover.mjs <slug>`，合成并**实测**
每段音频时长，生成 `timeline.json` 和 SRT。时间线跟着音频走，改稿不会漂。
仓库里的 `npm run episode:voice` 是 `btc-quantum` 的快捷方式。

### 第 5 步：画面

一镜头一个文件，放在 `src/scenes/`，在 `src/Root.tsx` 注册。动画只能由
`useCurrentFrame()` 驱动：不用 `Date.now()`、不用 `Math.random()`（用 `random(seed)`）、
不播 GSAP、不写 CSS transition。配色、字号、安全边距统一走 `src/theme.ts`。

迭代顺序：**静帧 → 30 帧切片 → 整片**。

```bash
npx remotion still Episode-Balancer-V2 preview/s.png --frame=4000
npm run render -- Episode-Balancer-V2 --frames 0-299 --out preview/slice.mp4
```

静帧里检查：字有没有被裁、卡片有没有压字幕、深色背景上对比够不够、空画面有没有信息。

### 第 6 步：声音

- 旁白：`scripts/build-voiceover.mjs` 调 `edge-tts`，每镜头一条 mp3，免费、无 key。
- 配乐：`scripts/music-mcp.mjs` 连本地 YuE2 Studio MCP，生成 instrumental，按旁白区间做 ducking。
- 音效：金币声、撒钱声等短素材，按帧位置放 `Sequence`，不要用 `<audio autoplay>`。
- 混音：每条轨独立音量、淡入淡出；目前没有总线压缩/LUFS 归一化，见[已知限制](#已知限制)。

### 第 7 步：渲染与 QA

```bash
npm run render -- Episode-Balancer-V2 --out output/balancer-v2.mp4
npm run inspect -- output/balancer-v2.mp4
npm run frames -- output/balancer-v2.mp4 --count 8
npm run qa -- output/balancer-v2.mp4 --expect 204 --require-audio --name balancer
```

`render.mjs` 渲染后会自动 ffprobe，探测失败即判失败并写 `reports/render-*.json`。
最后人工看抽帧：文字可读、没有空镜、数字与 `state.json` 一致、音画对得上。

## 仓库结构

```
src/
  Root.tsx                 composition 注册表
  theme.ts / fonts.ts      颜色、字号、安全区、本地字体
  scenes/
    balancer/              Episode-Balancer-V2 的 10 个镜头
    btc/                   Episode-BTC-Quantum 的分镜组件
    EpisodeBtcQuantum.tsx
  components/              Stage / Camera / Panel / Type / Subtitles …
  content/episodes/
    balancer-v2/           script.json + state.json + 说明
    btc-quantum/           script.json + timeline.json
  three/                   WebGL 节点网络
  audio/                   AudioBed / useSrt / TTS 接口
scripts/                   render / qa / frames / voice / music / manim / acceptance
manim/scenes/              Manim 场景（venv 与产物不入库）
docs/                      架构、开发、Agent 工作流、制作手册
research/                  事实表（claim → source）
storyboards/               分镜表
public/
  fonts/                   本地字体（OFL）
  images/                  封面
  audio/                   音频（不入库，自己放或生成占位）
web3AttackRemotion/
  pocs/                    每条攻击一个隔离 Foundry 项目
  web3attack remotion/     线索、草稿、导出数据（只保留文本）
output/ preview/ reports/  生成物（不入库）
```

## 什么没有上传

仓库只保留**能复现方法的东西**：代码、数据、文档、字体。下面这些要么太大，要么是环境，
要么有版权/隐私问题，一律不进 Git：

| 内容 | 为什么 | 怎么补 |
| --- | --- | --- |
| `output/**/*.mp4`、`web3AttackRemotion/**/*.mp4` | 成片和草稿几十到几百 MB | `npm run render:…` 重新出 |
| `node_modules/` | 约 1 GB，锁版本即可重建 | `npm ci` |
| `manim/.venv/`、`manim/media/` | Python 环境与渲染产物 | 见“安装”，重新渲染 |
| `web3AttackRemotion/DeFiHackLabs/` | 第三方仓库，34 MB，自带 `.git` | `git clone` + 切到 `8a2b37f` |
| `web3AttackRemotion/pocs/**/lib/forge-std` | Foundry 测试框架，1.1 MB | `forge install foundry-rs/forge-std` |
| `web3AttackRemotion/pocs/**/out`、`cache` | 编译产物 | `forge test` 重新生成 |
| `public/audio/**` | 配乐/音效体积与授权不明 | 用自己买的/自制的素材，或 `npm run assets:placeholder` |
| `preview/`、`reports/` | 本机生成物，含本地绝对路径 | 重新抽帧/跑 QA |
| `.agents/`、`.claude/`、`skills-lock.json` | Remotion Agent Skills，第三方内容 | `npx remotion skills add` |
| `*.csv`、`*.xlsx` | 区块浏览器原始导出，体积大且含第三方地址数据 | 自己从浏览器导出 |
| 本地音乐模型 / 模型权重 | 几个 GB，和视频工程无关 | 按 YuE2 Studio 文档本地部署 |

`.gitignore` 已按上面的规则写好；`git status` 里出现这些路径说明规则漏了，补规则，不要 `git add -f`。

## 常见问题

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `Composition id can only contain…` | id 里有 `/` 或空格 | 用 `<Folder>` 分组，id 只用字母数字和 `-` |
| 字体 404 / 中文变方块 | `public/fonts` 缺文件 | 从 `assets/fonts` 复制，或补 Noto Sans SC |
| 标题渲染成黑块 | `style={{ color: undefined }}` 覆盖了默认色 | 不要传 `undefined`，直接省略这个 key |
| WebGL 渲染失败 | Chromium 没开 ANGLE | 保留 `Config.setChromiumOpenGlRenderer("angle")` |
| `forge` 报 `os error 5` | 沙箱/权限拦了 solc 启动 | 在普通终端或有权限的会话里跑 |
| `pip install` 卡住 | 代理只设了环境变量 | 显式加 `--proxy http://127.0.0.1:<port>` |
| Manim 报 `latex` 找不到 | 没装 LaTeX | 装 MiKTeX，或把 `MathTex` 换成 `Text` |
| 渲染报音频文件不存在 | `public/audio` 是空的 | `npm run assets:placeholder` 或放自己的素材 |
| 公共 RPC 429 | 免费端点限流 | 换 RPC、降并发、加重试 |
| `npm ci` 失败 | lockfile 与 package.json 不一致 | `npm install` 后重新提交 lockfile |

## 已知限制

- **默认 1080p30。** 4K/60 需要改 composition 参数，渲染时间成倍增加；管线本身不挡。
- **QA 是机械检查。** 只验容器、编码、分辨率、帧率、时长、音轨和近黑帧，不判断构图与可读性。
- **没有响度归一化。** 每条轨独立增益和淡入淡出，没有总线压缩/EBU R128；发布前建议自己过一遍。
- **Manim 不会自动进时间线。** 渲染完要手动拷到 `public/`，用 `<OffthreadVideo>` 放进去。
- **脚本是 Windows 优先。** `scripts/manim.mjs` 写死了 `Scripts/python.exe`；macOS/Linux 改成
  `.venv/bin/python`。
- **公共 RPC 只适合复现。** 高频 fork 测试请用付费端点，但不要把 key 提交进仓库。

## 合规与授权

- 只复现**已公开**的攻击事件；不提供未披露漏洞的利用代码，不接攻击/洗钱需求。
- 所有 PoC 只在本地 fork 或测试网运行；不要用于攻击真实协议或转移他人资产。
- 引用第三方报告、推文、链上数据时保留出处；音乐、音效、图片请自行确认授权。
- **Remotion** 对个人、非营利和 ≤3 人公司免费；更大规模商业使用需购买
  [Remotion 商业授权](https://www.remotion.dev/license)。
- **DeFiHackLabs** 为 Apache-2.0；本仓库不内嵌整个仓库，只保留少量改编的 PoC 测试。
- **Balancer V2** 的数学/接口 shim 为 GPL-3.0-or-later，单独放在
  `web3AttackRemotion/pocs/BalancerV2/lib/balancer/`，不受本仓库 MIT 许可覆盖。
- 字体为 SIL Open Font License：Inter、JetBrains Mono、Noto Sans SC。

完整的第三方归属见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)。

## License

本仓库自有的代码与文档采用 [MIT](LICENSE)。第三方工具、字体、链上数据和引用内容
归各自作者所有，遵循各自许可。
