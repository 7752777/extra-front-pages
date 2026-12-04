# AI参与、核查与素材说明

| 工作 | 工具和版本可知范围 | 参与方式 | 人类状态 |
| --- | --- | --- | --- |
| 策划、程序、关卡、交互 | Devin / Cognition；底层模型版本未披露 | 规则、React代码、调试 | 用户提供需求与视觉反馈；待参赛者终审 |
| 来稿、信件与误报 | 同上 | 固定锚点周围预先创作情境，本地随机抽选 | AI辅助网页比对，非真人逐条核查 |
| 报馆美术 | 同上；Three.js 0.170 | 程序化几何、材质、灯光、人物和印刷动作；CSS纸纹 | 用户否定旧扁平版后重做；非器物考古复原 |
| 音乐和音效 | 同上；Web Audio API | 原创短旋律、机械声，无采样或录音 | 时代氛围设计，不是历史演奏 |
| 五种角色试玩 | AI代理：新手、硬核、教授、美术、乱点 | 依报告修复玩法和布局 | **不是五位真人，也不是教授终审** |

## 运行时边界

无实时大模型请求、密钥或玩家数据上传。AI先创作，历史锚点固定，再由浏览器抽选五张来稿及读者来信；不是每局生成新的历史事件。“AI编造稿”是当代事实核查的历史化隐喻，不暗示历史报馆使用过AI。

Higgsfield已连接，但本版没有成功生成并采用图像或视频。**授权、报价及失败请求不计为素材产出**。后续采用时须补录实际模型、用途与生成记录。

## 史料影像

三张WebP由The Gazette原始PDF第一页转图，裁去顶部约16%的徽章区，仅供版式对读。未改写原报文字；不冒充游戏虚构报馆的当日原件，也不用它们证明情境来稿真假。

| 素材 | 原件 | 日期与边界 |
| --- | --- | --- |
| `public/gazette-1695.webp` | [London Gazette 3131](https://www.thegazette.co.uk/London/issue/3131/data.pdf) | 1695年11月11—14日，英国旧历；不是5月事件证据 |
| `public/gazette-1785.webp` | [London Gazette 12610](https://www.thegazette.co.uk/London/issue/12610/data.pdf) | 1785年1月8日；不是Daily Universal Register创刊号 |
| `public/gazette-1855.webp` | [London Gazette 21735](https://www.thegazette.co.uk/London/issue/21735/data.pdf) | 1855年6月26日；不是废税法案原文 |

包含依[Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)使用的公共部门信息。来源：The Gazette，Crown copyright；政策：[Re-using our data](https://www.thegazette.co.uk/data)。不用其现代Logo，不暗示官方背书。PyMuPDF 1.24.14只在制作阶段转图，未随游戏交付。

## 其他授权

- 原创代码、Three.js几何、CSS纸纹、Web Audio音频：项目MIT许可证。
- React、Vite、Three.js：MIT；Lucide界面图标：ISC。
- 本地Noto Serif CJK SC WOFF2子集：SIL OFL 1.1，来自[notofonts/noto-cjk](https://github.com/notofonts/noto-cjk)，许可证随站提供；不依赖Google Fonts网络加载。
- 未使用《News Tower》或参考网页的代码、美术、角色、音频。

## 人类补录

尚未有人类编辑完成历史终审，不虚填姓名、日期、书目页码或“人工确认”。参赛前对照原书核验日期、译名、制度和引文，在匿名规则允许的独立表格记录核查范围与修改；公开游戏不署参赛者姓名和学校。
