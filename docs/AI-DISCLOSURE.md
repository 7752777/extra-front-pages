# AI参与、核查与素材说明

| 工作 | 工具和版本可知范围 | 参与方式 | 人类状态 |
| --- | --- | --- | --- |
| 策划、程序、关卡、交互 | Devin / Cognition；底层模型版本未披露 | 规则、React代码、调试 | 用户提供需求与视觉反馈；待参赛者终审 |
| 来稿、信件与误报 | 同上 | 固定锚点周围预先创作情境，本地随机抽选 | AI辅助网页比对，非真人逐条核查 |
| 报馆原画与人物 | Infinite Canvas 1.0.0；用户指定渠道返回的模型标识 `gpt-image-2.5-sunburst` | 六关原画、十二个完整人物；整图抠底、裁切和WebP转换 | 用户指定模型；AI目视筛查，1695初稿的竣工穹顶已移除；非器物考古复原 |
| 竞报与机遇插画 | 同一Infinite Canvas与模型 | 一张1536×1024四格原画，等比例裁出四幅768×512 WebP，表现竞报、来信、印刷维修与发行 | AI目视筛查；属于原创情境插画，不是历史事件记录 |
| 编辑桌与实体道具 | 同一Infinite Canvas与模型 | 木桌背景、两张1536×1024道具图集；稿纸、信封、印章、报纸、黄铜钟、档案本、蜡封和标签，经色键、连通域清理与整物裁切，保留原比例 | 原创教学道具，不是历史器物复原；代码用镜头、拆信、飞纸和盖章按需展开信息 |\n| 可切换立体工作台 | Devin；Three.js 0.170 | 程序化几何、材质、灯光、人物和印刷动作；CSS纸纹 | 按需加载，也用于原画加载失败时的备用场景；非考古复原 |
| 音乐和音效 | Devin编排；Python / NumPy / SciPy、FFmpeg离线制作；Web Audio运行 | 六段32小节原创旋律、和声与配器，以VSCO 2 CE的CC0真实乐器采样渲染；纸张、木印章、印刷与核实音效程序合成 | 原创游戏配乐，非历史曲目、历史演奏或真人音乐家为本作录制；非实时生成 |
| 五种角色试玩 | AI代理：新手、硬核、教授、美术、乱点 | 依报告修复玩法和布局 | **不是五位真人，也不是教授终审** |

## 运行时边界

无实时大模型请求、密钥或玩家数据上传。AI先创作，历史锚点固定，再由浏览器抽选五张来稿及读者来信；不是每局生成新的历史事件。“AI编造稿”是当代事实核查的历史化隐喻，不暗示历史报馆使用过AI。

北街、橡树、铜钟等竞争报馆均为虚构角色，抢印时间、机遇、五报摊胜负与因果分值均为教学规则，不代表真实报馆或发行史。对手由本地规则驱动，不是实时AI。玩家的辟谣模式只在虚构来稿被两路反驳后启用，成品明确刊登核查结论，不改写真实历史。抢印留存当时内容和证据快照，之后改排不能抹去已经传播的失实内容。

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

## 音乐与声音\n\n六个时代各有一段32小节配乐，约55—101秒：1695小提琴与竖琴、1785长笛室内乐、1855钢琴圆舞曲、1896切分钢琴、1914克制的小调钢琴与弦乐、1922单簧管与低音提琴。旋律、和声、配器、力度和短室内混响由AI编程编排，以[VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE)的CC0单音采样离线渲染，音乐和音源的准确记录、上游固定版本、MIDI根音、哈希及实际文件见[AUDIO-MANIFEST](AUDIO-MANIFEST.json)。上游CC0许可证随站存放于`public/AUDIO-LICENSE.txt`；认可来源：Versilian Studios及VSCO 2 CE贡献者。\n\n默认静音；用户操作后才建立音频上下文并加载当前时代的一首配乐，不一次下载六首。总音量、配乐和音效独立持久化。截稿前60秒叠入机械节拍，暂停与失焦淡出，阅读弹窗和付印时压低音乐。机械声由Web Audio噪声滤波、木质共振和短泛音原创合成，非外部音效录音。没有使用生成音乐服务，也不把采样编排说成真人为本作演奏或历史音乐复原。\n\n## 其他授权

- 原创代码、Three.js几何、CSS纸纹、程序合成音效及原创配乐编排：项目MIT许可证；配乐所用VSCO 2 CE单音录音为CC0 1.0 Universal，完整许可证及来源另附。
- 生成原画和人物：来源、模型及处理记录如上；使用资格须依用户所用图像服务条款核对并留档。代码MIT许可证不替代生成服务的授权条款；当前不虚填已确认的商用授权。
- React、Vite、Three.js：MIT；Lucide界面图标：ISC。
- 本地Noto Serif CJK SC WOFF2子集：SIL OFL 1.1，来自[notofonts/noto-cjk](https://github.com/notofonts/noto-cjk)，许可证随站提供；不依赖Google Fonts网络加载。
- 未使用《News Tower》或参考网页的代码、美术、角色、音频。

## 人类补录

新增1896、1914、1922研究由AI代理并行整理后筛选用于游戏，采用来源及具体限制见[批次记录](RESEARCH-BATCH-1.json)。1896首日销量的当事方记载不一致，不在作品中写死单一数字；1914区分法律授权与送审实践；1922区分Company与Corporation，并保留首播6点和12月23日起7点限制的时间差。未把未读原报扫描、未核页码、电话核实情境或AI目视筛查写成真人核查。

尚未有人类编辑完成历史终审，不虚填姓名、日期、书目页码或“人工确认”。参赛前对照原书核验日期、译名、制度和引文，在匿名规则允许的独立表格记录核查范围与修改；公开游戏不署参赛者姓名和学校。
