# AI参与、核查与素材说明

| 工作 | 工具和版本可知范围 | 参与方式 | 人类状态 |
| --- | --- | --- | --- |
| 策划、程序、关卡、交互 | Devin / Cognition；底层模型版本未披露 | 规则、React代码、调试 | 用户提供需求与视觉反馈；待参赛者终审 |
| 来稿、信件与误报 | 同上 | 固定锚点周围预先创作情境，本地随机抽选 | AI辅助网页比对，非真人逐条核查 |
| 报馆原画与人物 | Infinite Canvas 1.0.0；用户指定渠道返回的模型标识 `gpt-image-2.5-sunburst` | 六关原画、十二个完整人物；整图抠底、裁切和WebP转换 | 用户指定模型；AI目视筛查，1695初稿的竣工穹顶已移除；非器物考古复原 |
| 可切换立体工作台 | Devin；Three.js 0.170 | 程序化几何、材质、灯光、人物和印刷动作；CSS纸纹 | 按需加载，也用于原画加载失败时的备用场景；非考古复原 |
| 音乐和音效 | 同上；Web Audio API | 原创短旋律、机械声，无采样或录音 | 时代氛围设计，不是历史演奏 |
| 五种角色试玩 | AI代理：新手、硬核、教授、美术、乱点 | 依报告修复玩法和布局 | **不是五位真人，也不是教授终审** |

## 运行时边界

无实时大模型请求、密钥或玩家数据上传。AI先创作，历史锚点固定，再由浏览器抽选五张来稿及读者来信；不是每局生成新的历史事件。“AI编造稿”是当代事实核查的历史化隐喻，不暗示历史报馆使用过AI。

六关场景与人物实际通过[Infinite Canvas](https://github.com/basketikun/infinite-canvas)生成。原画在制作阶段生成、转换后自托管；游戏不连接生成服务。人物精灵从两张人物原画分别整人裁切，不拼接躯干与腿部。原画尺寸、提示词、模型、节点记录、后处理及文件哈希见[素材记录](ART-MANIFEST.json)。1695初稿误画已竣工的圣保罗穹顶，发现后重新编辑，未采用该初稿作为场景。

Higgsfield已连接，但没有成功生成并采用其图像或视频。**授权、报价及失败请求不计为素材产出**。

## 史料影像

六张WebP由The Gazette原始PDF第一页转图，裁去顶部约16%的徽章区，仅供版式对读。未改写原报文字；不冒充游戏虚构报馆的当日原件，也不用它们证明情境来稿真假。

| 素材 | 原件 | 日期与边界 |
| --- | --- | --- |
| `public/gazette-1695.webp` | [London Gazette 3131](https://www.thegazette.co.uk/London/issue/3131/data.pdf) | 1695年11月11—14日，英国旧历；不是5月事件证据 |
| `public/gazette-1785.webp` | [London Gazette 12610](https://www.thegazette.co.uk/London/issue/12610/data.pdf) | 1785年1月8日；不是Daily Universal Register创刊号 |
| `public/gazette-1855.webp` | [London Gazette 21735](https://www.thegazette.co.uk/London/issue/21735/data.pdf) | 1855年6月26日；不是废税法案原文 |
| `public/gazette-1896.webp` | [London Gazette 26736](https://www.thegazette.co.uk/London/issue/26736/data.pdf) | 1896年5月5日；不是Daily Mail创刊号 |
| `public/gazette-1914.webp` | [London Gazette 28881](https://www.thegazette.co.uk/London/issue/28881/data.pdf) | 1914年8月28日；版式对读不代替法规解释 |
| `public/gazette-1922.webp` | [London Gazette 32779](https://www.thegazette.co.uk/London/issue/32779/data.pdf) | 1922年12月22日；不是广播节目记录 |

包含依[Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)使用的公共部门信息。来源：The Gazette，Crown copyright；政策：[Re-using our data](https://www.thegazette.co.uk/data)。不用其现代Logo，不暗示官方背书。PyMuPDF 1.24.14只在制作阶段转图，未随游戏交付。

## 其他授权

- 原创代码、Three.js几何、CSS纸纹、Web Audio音频：项目MIT许可证。
- 生成原画和人物：来源、模型及处理记录如上；使用资格须依用户所用图像服务条款核对并留档。代码MIT许可证不替代生成服务的授权条款；当前不虚填已确认的商用授权。
- React、Vite、Three.js：MIT；Lucide界面图标：ISC。
- 本地Noto Serif CJK SC WOFF2子集：SIL OFL 1.1，来自[notofonts/noto-cjk](https://github.com/notofonts/noto-cjk)，许可证随站提供；不依赖Google Fonts网络加载。
- 未使用《News Tower》或参考网页的代码、美术、角色、音频。

## 人类补录

新增1896、1914、1922研究由AI代理并行整理后筛选用于游戏，采用来源及具体限制见[批次记录](RESEARCH-BATCH-1.json)。1896首日销量的当事方记载不一致，不在作品中写死单一数字；1914区分法律授权与送审实践；1922区分Company与Corporation，并保留首播6点和12月23日起7点限制的时间差。未把未读原报扫描、未核页码、电话核实情境或AI目视筛查写成真人核查。

尚未有人类编辑完成历史终审，不虚填姓名、日期、书目页码或“人工确认”。参赛前对照原书核验日期、译名、制度和引文，在匿名规则允许的独立表格记录核查范围与修改；公开游戏不署参赛者姓名和学校。
