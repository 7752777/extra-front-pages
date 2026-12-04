// Historical anchors are immutable. Headlines and correspondents are dramatizations.
export const RELEASE_CHAPTERS = 3;
export const SOURCES = {
  mhs: { name: '马萨诸塞历史学会 · The Boston News-Letter, No. 1', url: 'https://www.masshist.org/database/186' },
  zenger: { name: '纽约法院历史学会 · Crown v. John Peter Zenger (1735)', url: 'https://history.nycourts.gov/case/crown-v-zenger/' },
  sun: { name: '美国国会图书馆 · The Sun (New York, 1833–1916)', url: 'https://www.loc.gov/item/sn83030272/' },
  moon: { name: 'HISTORY · The Great Moon Hoax (1835)', url: 'https://www.history.com/this-day-in-history/august-25/the-great-moon-hoax' },
  ap: { name: '美国国会图书馆 · Associated Press 时间表', url: 'https://www.loc.gov/collections/associated-press-news-dispatches-1915-to-1930/articles-and-essays/timeline/' },
  tax: { name: '北卡州立大学 · History of C19th British Newspapers', url: 'https://ncna.dh.chass.ncsu.edu/infonetworks/history.php' },
  mail: { name: '英国国家档案馆 · Daily Mail, 1896', url: 'https://www.nationalarchives.gov.uk/education/resources/bound-for-britain/daily-mail/' },
  yellow: { name: '美国国会图书馆 · The World, 1898 历史报纸', url: 'https://www.loc.gov/item/sn83030193/' },
  jungle: { name: '美国国家档案馆 · 1906年纯净食品与药品法', url: 'https://www.archives.gov/milestone-documents/pure-food-and-drug-act' },
  bbc: { name: 'BBC机构史 · 1920s', url: 'https://www.bbc.com/historyofthebbc/timeline/1920s' },
  murrow: { name: 'CBS · Edward R. Murrow’s historic McCarthy report', url: 'https://www.cbsnews.com/news/edward-r-murrow-joseph-mccarthy-report-1954/' },
  pentagon: { name: '判决原文 · New York Times Co. v. United States, 403 U.S. 713 (1971)', url: 'https://supreme.justia.com/cases/federal/us/403/713/' },
  watergate: { name: '美国国家档案馆 · Watergate', url: 'https://www.archives.gov/research/investigations/watergate' },
  felt: { name: '华盛顿邮报 · Deep Throat身份公开 (2005)', url: 'https://www.washingtonpost.com/politics/fbis-no-2-was-deep-throat-mark-felt-ends-30-year-mystery-of-the-posts-watergate-source/2012/06/04/gJQAwseRIV_story.html' },
};

const card = (id, title, body, beat, value, risk, truth, evidence, opts = {}) => ({
  id, title, body, beat, value, risk, truth, evidence,
  sender: ['码头通讯员', '匿名来信', '街头访谈', '档案摘录'][id.length % 4],
  versions: [title, `独家追问：${title}`, `读者关注｜${title}`],
  ...opts,
});

export const CHAPTERS = [
  {
    id: 'boston1690', year: '1690', date: '9月25日', city: '波士顿', era: '殖民地的铅字', tag: '许可与权力',
    title: '一张报纸的寿命', subtitle: '当印刷本身，就是一次冒险。', paper: 'Publick Occurrences', chinese: '公共事件',
    mechanism: 'license', rule: '没有出版许可，真实也未必能让报纸活下去。核实消息，衡量政治风险。',
    objective: '出版至少两篇稿件，公信力达到60。', intro: '本杰明·哈里斯准备出版《公共事件》。码头传闻、邻里见闻与殖民地当局的目光，一同涌进这间小印刷所。你能留下怎样的第一期？',
    fact: '1690年9月25日，本杰明·哈里斯在波士顿出版《公共事件》（Publick Occurrences Both Forreign and Domestick）。未经许可及内容触怒当局，该报只出一期。9月29日，当局下令禁止未经许可的印刷出版。',
    nuance: '这是英属北美殖民地的第一份多页报纸，不是世界第一份报纸。即使你谨慎选稿，历史上的查封也不会被游戏改写。',
    people: '本杰明·哈里斯 / 印刷者理查德·皮尔斯', sources: ['mhs'],
    ethics: '如果真实的消息会让报纸被查封，你会保留哪一种责任？', choices: ['先保住报纸，让信息继续流通', '让这唯一一期，说出值得说的话'],
    actual: '哈里斯仍然出版了未经许可的报纸。当局的查封说明：新闻是否真实，与权力是否允许它被传播，是两个不同的问题。',
    cards: [
      card('b-fire', '波士顿火灾：重建仍在继续', '一位居民来信描述近期火灾留下的房屋损失，建议提醒市民防火。', '城市', 24, 6, true, ['走访两户居民，损失情况彼此吻合。', '比对原报：火灾是首期涉及的本地议题之一。'], { anchor: '原报曾报道波士顿火灾；本稿细节为情境创作。', sender: '居民来信' }),
      card('b-court', '法国宫廷的惊人秘闻', '一名旅人声称掌握法国王室私生活丑闻，保证“全港口都在谈论”。', '传闻', 42, 32, false, ['追问旅人：他没有到过法国，也拿不出原信。', '只有同一传闻的多次转述，无法构成独立证实。'], { anchor: '原报确曾刊登法国王室传闻；这里不把传闻当作史实。', sender: '咖啡馆耳语' }),
      card('b-print', '印刷所拟按月汇集各地见闻', '编辑希望报纸每月出版，遇到重大消息则增刊，让读者免于纷乱的流言。', '公共', 19, 5, true, ['核对创刊声明：计划每月提供值得注意的消息。', '“遇重大事件可更频繁出版”亦见创刊声明。'], { anchor: '创刊声明确有此意；此处是中文意译。', sender: '创刊声明' }),
      card('b-order', '未经许可，印刷面临禁令', '一名知情者警告：当局要求出版许可。这张报纸尚未获得批准。', '政治', 31, 22, true, ['查问印刷所：确实没有获得许可。', '史料证实9月29日禁令；此时的警告为戏剧化前置。'], { anchor: '禁令日期为9月29日，不是出版当日。', sender: '印刷所便条' }),
      card('b-gold', '港口发现满船黄金？', '陌生水手要求预付钱，声称一艘装满黄金的船刚刚靠岸，催你立刻登头条。', '奇闻', 38, 12, false, ['到码头核对：并没有这艘船的到港记录。', '所谓第二位目击者，转述的仍是这名水手。'], { sender: '陌生水手', anchor: '完全虚构的核实练习，不对应真实事件。' }),
    ],
  },
  {
    id: 'boston1704', year: '1704', date: '4月24日', city: '波士顿', era: '大西洋的慢消息', tag: '船讯与时差',
    title: '迟到四个月的头条', subtitle: '消息抵达时，世界早已向前。', paper: 'The Boston News-Letter', chinese: '波士顿新闻信',
    mechanism: 'stale', rule: '伦敦消息漂洋过海。核对发信日期，为旧闻标明时间；不要冒充今日快讯。',
    objective: '标明旧闻日期，出版两篇以上稿件，公信力达到60。',
    intro: '邮政局长约翰·坎贝尔等来了跨越大西洋的邮船。伦敦报纸上的“最新消息”，已是数月前的世界。当地读者还需要一点身边的新闻。',
    fact: '1704年4月24日，约翰·坎贝尔创办的《波士顿新闻信》首期问世，成为英属北美第一份持续出版的报纸。首期所摘录的伦敦报讯包括1703年12月的消息。',
    nuance: '“持续出版的第一份”不等于“第一份”。报纸获当局认可；跨洋航运让新闻传播存在显著时差。首期标示日期为4月17日至24日。',
    people: '约翰·坎贝尔 / 巴塞洛缪·格林', sources: ['mhs'],
    ethics: '一条经过核实但已经过时的新闻，应该怎样刊登？', choices: ['标明原始日期并补充背景', '优先保留版面给本地读者'],
    actual: '坎贝尔大量摘录英国报纸，同时刊载少量本地消息。早期报纸的新闻价值，离不开交通、邮政与殖民地关系。',
    cards: [
      card('n-queen', '安妮女王向议会发表讲话', '邮船带来伦敦报讯，转述女王谈及苏格兰局势的讲话。纸上的日期似乎不是本月。', '海外', 32, 9, true, ['报讯摘自1703年12月的伦敦报纸，已有数月时差。', '马萨诸塞历史学会对首期内容的说明可交叉印证。'], { stale: true, anchor: '首期确有女王讲话摘要；中文为概括。', sender: '伦敦邮船' }),
      card('n-harbor', '本港船舶到离，商人留意', '航海活动是居民赖以安排生意的消息，港口通讯员送来简短动态。', '城市', 25, 4, true, ['核对码头簿与港口通讯员，信息一致。', '首期第二版确有船舶到离等航海简讯。'], { anchor: '航海消息见原报；人物细节为模拟。', sender: '码头通讯员' }),
      card('n-peace', '欧洲已全面停战？', '一封没有署名的信声称战争已经结束，鼓动你用最大字号印出。', '传闻', 40, 24, false, ['信件无日期、无署名，也没有可核对的抄件。', '当时仍处于西班牙王位继承战争期间。'], { anchor: '虚构误报，用于训练跨洋消息核实。', sender: '匿名来信' }),
      card('n-judge', '拜菲尔德获任海事法官', '本地简讯：纳撒尼尔·拜菲尔德获任海事法庭法官。', '政治', 22, 6, true, ['核对本地任命消息。', '首期内容介绍明确提及这项任命。'], { anchor: '此项任命见首期史料说明。', sender: '本地通报' }),
      card('n-paper', '本报征订与广告启事', '坎贝尔宣布本报计划每周发行，接受订阅，也欢迎刊登广告。', '商业', 20, 2, true, ['编辑亲自确认每周出版与征订计划。', '首期末尾确有征订及广告启事。'], { anchor: '原报启事的中文概括。', sender: '编辑启事' }),
    ],
  },
  {
    id: 'zenger1735', year: '1735', date: '8月4日', city: '纽约', era: '陪审团面前', tag: '真实与诽谤',
    title: '把真相带上法庭', subtitle: '说的是实话，就一定无罪吗？', paper: 'New-York Weekly Journal', chinese: '纽约周报',
    mechanism: 'trial', rule: '批评总督可能构成煽动性诽谤。查证后出版，并在庭审中选择你的辩护。',
    objective: '核实并刊登一篇政治稿，完成庭审辩护，公信力达到60。',
    intro: '印刷者约翰·彼得·曾格已因《纽约周报》批评总督而被监禁。律师安德鲁·汉密尔顿即将面对陪审团。你的每一条指控，都需要站得住。',
    fact: '1735年8月4日，曾格在煽动性诽谤审判中获陪审团无罪裁决。律师安德鲁·汉密尔顿要求陪审员考虑报道的真实性；法官仍坚持当时法律下真实性与罪名无关。',
    nuance: '此案没有立即创设“真实即抗辩”的约束性先例，更没有一举确立现代新闻自由。其重要性首先在于政治文化与新闻自由的象征意义。',
    people: '约翰·彼得·曾格 / 安德鲁·汉密尔顿 / 威廉·科斯比', sources: ['zenger'],
    ethics: '如果法律把真实的批评也当成犯罪，报纸该如何承担责任？', choices: ['以可验证的证据挑战权力', '保留批评，但更谨慎保护记者'],
    actual: '汉密尔顿承认曾格印过报纸，转而诉诸真实性与自由。陪审团不顾法官的限制性指示作出无罪裁决，但法律并未因此立即改变。',
    cards: [
      card('z-dismiss', '总督撤换首席法官引发争议', '科斯比在莫里斯发表不利于自己的意见后将其撤职。编辑希望追问权力的边界。', '政治', 36, 27, true, ['核对1733年莫里斯被撤职的记载。', '纽约法院历史学会对撤职与办报背景有明确说明。'], { anchor: '1733年的真实事件，1735年回顾报道。', sender: '法庭档案' }),
      card('z-bribe', '总督收受秘密贿赂？', '匿名者递来一张没有签名的纸条，要求把未经证明的金钱交易直接印上头条。', '政治', 45, 35, false, ['找不到账本或独立证人支持这项具体指控。', '纸条的来源无法追溯；批评权力不等于可以编造罪名。'], { anchor: '虚构指控，不是对历史人物的事实陈述。', sender: '匿名纸条' }),
      card('z-jail', '印刷者因报纸言论被捕', '曾格自1734年11月起被监禁；高额保释金使他难以获释。', '公共', 30, 20, true, ['逮捕日期为1734年11月17日。', '法庭设定400英镑保释金，曾格无力缴纳。'], { anchor: '逮捕与保释金额据纽约法院历史学会。', sender: '狱中来信' }),
      card('z-truth', '法庭会接受“报道属实”吗', '汉密尔顿准备请求陪审团考虑真实性；但法官未必承认这一辩护方向。', '法律', 27, 17, true, ['当时煽动性诽谤规则不把真实性当作有效抗辩。', '汉密尔顿仍向陪审团诉诸真实性与自由。'], { anchor: '法律与辩护策略的真实张力。', sender: '律师便笺' }),
      card('z-free', '英国已宣布全面新闻自由？', '一位自称懂法律的读者说，任何批评总督的文字都不可能违法。', '传闻', 38, 25, false, ['没有这项宣布；此时仍存在煽动性诽谤指控。', '曾格审判本身就说明真实批评仍可能遭到追诉。'], { anchor: '虚构误解，用于区分现代权利与殖民地法律。', sender: '读者来信' }),
    ],
  },
];

export const TONES = [
  { id: 'measured', label: '严肃', hint: '克制准确 · 公信力优先' },
  { id: 'sensational', label: '煽情', hint: '吸引眼球 · 销量上升，风险增加' },
  { id: 'watchdog', label: '揭黑', hint: '追问权力 · 核实充分才有分量' },
];

export const LETTERS = [
  '总编辑先生：比起远方的传闻，我更想知道这条街发生了什么。——一位订户',
  '有人说，大字总比小字卖得好。可我买报，是为了看清世界，不是更害怕它。——读者来信',
  '请记下消息从哪里来。明日有人追问，愿你仍能从容作答。——一位老排字工',
  '隔壁报馆已经在催印了。我们是抢先一步，还是再等一个信源？——编辑部便条',
];
