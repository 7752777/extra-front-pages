# 号外！三百年头版 · 英国卷

**Extra! Three Centuries of Front Pages** — 关于销量、真相与权力的英国新闻史策略游戏。当前开放**1695／1785／1855／1896／1914／1922六关英国版**；不以未完成章节充数。

[打开游戏](https://extra-front-pages.pages.dev/) · [研究与来源](docs/RESEARCH.md) · [AI制作说明](docs/AI-DISCLOSURE.md) · [参赛介绍](docs/SUBMISSION.md)

**对手快印了，你的证据呢？** 每局有一间虚构竞争报馆押注一条消息。玩家只有两位记者和有限经费：抢自己的独家，或双核对手的传言、写成辟谣稿反击；截稿前做一张站得住的头版，争下五个报摊中的三个。来稿上直接派人和入版，不想等就推进到下一件事——对手也会同步前进。

- **抢印一次**：首条可先花1经费出快报；早出且属实有收益，失实则反噬，后来换头版也不能撤回。
- **反证也值钱**：虚构来稿经两条独立路径反驳后，可改成辟谣稿；刊印的是核查结论，不是把传言变真。
- **门外有人敲门**：每期一次随机机遇，可买急件、预订发行位置，或卖出明确标注的广告夹页换采访钱、让出第三新闻版位。
- **亲手排版**：五份随机来稿逐封送达，选择版位、措辞与字号，再为销量、公信力、压力和竞报结果负责。

| 年代 | 历史锚点 | 取舍 |
| --- | --- | --- |
| 1695 | 英格兰1662年许可法最终未获续行 | 扩大的出版空间与出版责任 |
| 1785 | John Walter创办The Daily Universal Register，1788才改名The Times | 广告收入与新闻背书 |
| 1855 | 取消强制报纸印花税；纸张税1861年才取消 | 扩印占用两份采访经费，或保留核实预算 |
| 1896 | 《每日邮报》创刊，半便士与简明紧凑 | 逐篇压稿；40格教学阅读容量不能删掉来处 |
| 1914 | 《国土防卫法》及战时新闻限制 | 校样逐篇保留或遮盖虚构行动细节 |
| 1922 | British Broadcasting Company成立并开始每日广播 | 快讯被覆盖；双路径核实制作背景稿 |

压力达到75会阻止过关；不合格的报纸不能赢得竞报。双重核实增加信任、降低风险并收窄预估；煽情、揭黑和大字号各有代价。通过即保存星级和解锁，不必先答伦理题；本卷完成后有总结。前期记录可带来经费、信任或遗留压力。竞争报馆、抢印时钟、报摊归属和随机机遇均为教学虚构，不冒充真实发行史；对手由规则驱动，不是运行时大模型。

首页以一张可翻年的实体期号进入报馆；从桌上信封、纸样与手记切换工作视角，信笺、头版和竞报按需展开。付印后在“这一期头版／去看报摊／历史与选择”之间切换，而不是一次摊开全部信息。\n\n六时代各有约55—101秒、32小节的原创采样配乐；纸张、木印章、核实与印刷有独立音效，最后一分钟叠入紧张节拍。默认静音，三路音量独立保存。\n\n## 本地运行

需要Node.js 22+（在Node 24验证）。

```sh
npm ci
npm run dev
```

```sh
npm test        # 规则、随机稿池、原子派遣、存档
npm run check   # 测试与生产构建
npm run build
npm run preview # 4173端口
```

React 19、Vite 6、可选Three.js；无后端、账户、实时模型请求、客户端密钥或玩家数据上传。localStorage存档，声音默认关闭、设置持久化，失焦自动暂停。默认使用自托管的六时代情境原画和完整人物精灵，无需WebGL；切换“立体工作台”或原画加载失败时，才按需加载Three.js。轻量原画提供960px响应式版本，低性能3D模式按操作更新。

音乐文件随站提供，正常构建不需要音频工具。如需重新编排，离线脚本`scripts/render-music.py`需Python、NumPy、SciPy和FFmpeg，运行`python scripts/render-music.py --cache /absolute/path/to/vsco-cache`；会按固定版本下载CC0采样，重渲染六首配乐并更新[音频记录](docs/AUDIO-MANIFEST.json)。\n\n构建会检查所有界面汉字是否包含在两个字体字重里，防止新增文案产生方框。改文案后如缺字，安装Python的`fonttools`和`brotli`后运行`npm run fonts:subset`，一并提交两个字体及其manifest；正常运行与构建不需要Python。

## 部署

```sh
npm run build
npx wrangler pages deploy dist --project-name extra-front-pages --branch main
```

凭据仅在部署环境注入`CLOUDFLARE_API_TOKEN`和`CLOUDFLARE_ACCOUNT_ID`，不放入源码。`dist`也可部署到其他静态服务。

## 史实与AI边界

- 六关真实锚点固定；情境报馆、信件、人物和计分不冒充历史记录。
- 核实后以“史料有载／合理推演／虚构练习”分层，核实前不泄露真假。
- 玩家报纸为教学设计；另列同年《伦敦公报》影像，不冒充本关报馆原件。
- Devin（Cognition；底层模型具体版本未披露）参与策划、编程、程序化美术和文案；预先创作后本地抽选，不是实时生成历史事实。
- 六关原画与十二个人物通过Infinite Canvas 1.0.0和指定模型`gpt-image-2.5-sunburst`生成；提示词、实际尺寸、后处理与哈希见[素材记录](docs/ART-MANIFEST.json)。AI情境图不冒充史料。
- 已做AI辅助网页比对，**未完成人类历史终审**；不把AI角色试玩称作真人教授评审。
- 新三关的采用来源与限制见[批次研究记录](docs/RESEARCH-BATCH-1.json)；45秒广播时钟、阅读格和压力分值均为教学设计。
- 当前未采用Higgsfield生成素材。作品内无参赛者姓名、学校。

## 授权

代码、程序化场景、CSS纸纹、原创音效与配乐编排：MIT；VSCO 2 CE真实乐器采样：CC0 1.0，见`public/AUDIO-LICENSE.txt`和[音频记录](docs/AUDIO-MANIFEST.json)；Lucide：ISC；React、Vite、Three.js：MIT；本地Noto Serif CJK SC字体子集：SIL OFL 1.1，见`public/FONT-LICENSE.txt`。生成图的使用资格须按所用服务条款核对，代码MIT不替代平台授权。The Gazette影像含按[OGL v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/)使用的公共部门信息，来源与裁切记录见[制作说明](docs/AI-DISCLOSURE.md)。未使用参考游戏素材；外部乐器录音仅采用所列CC0采样，不把它们冒充原创录音或历史演奏。
