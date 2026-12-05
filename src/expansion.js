// Fixed British historical anchors; fictional deliveries, proof marks and scores.
export const EXPANSION_SOURCES = {
  "mailYale": {
    "name": "耶鲁图书馆目录 · Daily Mail档案始于1896年5月4日第1号",
    "url": "https://search.library.yale.edu/catalog/99118196593408651/librarian_view"
  },
  "mailOCR": {
    "name": "首号OCR入口 · Daily Mail, 4 May 1896（未采用其扫描图）",
    "url": "https://newspaperarchive.com/london-daily-mail-may-04-1896-p-1/"
  },
  "brit1896-S1": {
    "name": "Kennedy Jones, Fleet Street & Downing Street (London: Hutchinson, 1920)",
    "url": "https://archive.org/details/fleetstreetdowni00joneuoft"
  },
  "brit1896-S3": {
    "name": "F. A. McKenzie, The Mystery of the Daily Mail, 1896–1921 (London: Associated Newspapers, 1921)",
    "url": "https://archive.org/details/mysteryofdailyma00mackrich"
  },
  "brit1896-S4": {
    "name": "UK Parliament, Living Heritage: The 1870 Education Act",
    "url": "https://www.parliament.uk/about/living-heritage/transformingsociety/livinglearning/school/overview/1870educationact/"
  },
  "brit1914-S1": {
    "name": "Defence of the Realm Act 1914 (4 & 5 Geo. 5 c. 29), King's Printer version PDF",
    "url": "https://www.legislation.gov.uk/ukpga/1914/29/pdfs/ukpga_19140029_en.pdf"
  },
  "brit1914-S2": {
    "name": "Defence of the Realm (No. 2) Act 1914 (4 & 5 Geo. 5 c. 63) PDF",
    "url": "https://www.legislation.gov.uk/ukpga/Geo5/4-5/63/pdfs/ukpga_19140063_en.pdf"
  },
  "brit1914-S3": {
    "name": "HC Deb 07 August 1914 vol 65 cc2153-6, 'Mr. Churchill and the Press'",
    "url": "https://api.parliament.uk/historic-hansard/commons/1914/aug/07/mr-churchill-and-the-press"
  },
  "brit1914-S8": {
    "name": "HC Deb 31 August 1914 vol 66 cc454-511, 'The \"Times\" and the Press Censor'",
    "url": "https://api.parliament.uk/historic-hansard/commons/1914/aug/31/the-times-and-the-press-censor"
  },
  "brit1914-S10": {
    "name": "The National Archives Discovery, HO 139 'Home Office: Official Press Bureau' (1914-1919)",
    "url": "https://discovery.nationalarchives.gov.uk/details/r/C9003"
  },
  "brit1922-hansard-1922-05-04": {
    "name": "HC Deb 04 May 1922 vol 153 cc1600-2, 'Wireless Messages (Broadcasting)'（邮政总长Kellaway议会发言）",
    "url": "https://api.parliament.uk/historic-hansard/commons/1922/may/04/wireless-messages-broadcasting"
  },
  "brit1922-hansard-1922-12-05": {
    "name": "HC Deb 05 December 1922 vol 159 cc1552-3W, 'British Broadcasting Company'（书面答复，邮政总长Chamberlain）",
    "url": "https://api.parliament.uk/historic-hansard/written-answers/1922/dec/05/british-broadcasting-company"
  },
  "brit1922-lewis-1924": {
    "name": "C. A. Lewis, Broadcasting From Within (London: George Newnes, 1924)，作者时任BBC节目组织者",
    "url": "https://www.worldradiohistory.com/BOOKSHELF-ARH/History/Broadcasting-From-Within-BBC-Lewis-1924.pdf"
  },
  "brit1922-bbc-news-history-1920s": {
    "name": "BBC News, 'About BBC News – History – 1920s'（BBC新闻部历史页）",
    "url": "http://news.bbc.co.uk/aboutbbcnews/spl/hi/history/noflash/html/1920s.stm"
  },
  "brit1922-bbc-history-2lo": {
    "name": "History of the BBC, 'BBC begins daily transmissions from 2LO Station, 14 November 1922'",
    "url": "https://www.bbc.co.uk/historyofthebbc/anniversaries/november/2lo"
  },
  "brit1922-london-museum-bbc": {
    "name": "London Museum, 'The history of the BBC'（London Stories）",
    "url": "https://www.londonmuseum.org.uk/collections/london-stories/history-of-the-bbc/"
  }
};
export const EXPANSION_CHAPTERS = [
  {
    "id": "mail1896",
    "date": "5月4日",
    "city": "伦敦",
    "era": "半便士的读者",
    "tag": "简明与完整",
    "title": "给忙人留一句真话",
    "subtitle": "短一点，不能少一个来处。",
    "paper": "The Morning Courier",
    "chinese": "晨间信使报",
    "rule": "通勤读者只有40格阅读容量。逐篇选择保留全稿或压成短稿；双路径核实后压缩，才能把核心事实与来处一起留下。",
    "objective": "出版至少两篇已核实稿，公信力≥60、压力低于75；逐篇处理校样，阅读容量不超过40格。",
    "intro": "半便士的新晨报把“简明紧凑”当成卖点。你接手一间虚构的伦敦报馆：读者在赶路，版面要更短，但被剪掉的不该恰好是证据。",
    "fact": "《每日邮报》于1896年5月4日创刊，售价半便士，强调面向忙碌读者的简明紧凑。耶鲁图书馆目录将档案起点记为当天第1号；联合创办人琼斯的回忆录及1921年报社出版物转引了创刊时的自我说明。英国大众报业不是在这一天突然诞生。",
    "nuance": "关于首号卖点和生产能力的叙述，部分来自当事方多年后的自述，不能把宣传数字当作独立测量。两份当事方资料对首日销量记载也不一致，本关不采用单一精确数字。短稿、读者扩大、技术和经营变化之间并非单一因果；阅读格及得分为教学设计，不是历史字数限制。",
    "people": "Alfred Harmsworth（后获诺斯克利夫爵位）、Kennedy Jones及大众报业从业者",
    "ethics": "版面越短，越该先留下什么：来处与限定语，还是论证的完整过程？",
    "choices": [
      "压缩铺陈，保留来处与限定语",
      "减少本期篇数，保留完整论证"
    ],
    "actual": "《每日邮报》强调简明、价格和新式生产，但这些办报人的自我陈述也有宣传立场。大众化不自动等于信息更完整，也不必然使公共讨论变浅；读者、技术、商业及编辑选择共同塑造报业。",
    "year": "1896",
    "mechanism": "concise",
    "sources": [
      "brit1896-S1",
      "brit1896-S3",
      "brit1896-S4",
      "mailYale",
      "mailOCR"
    ],
    "cards": [
      {
        "id": "1896-t1",
        "title": "半便士报头：便士报的内容，一半的价钱",
        "body": "新晨报报头两侧分别印着“A Penny Newspaper for One Halfpenny”与“The Busy Man's Daily Journal”，售价半便士。",
        "beat": "商业",
        "value": 30,
        "risk": 5,
        "truth": true,
        "evidence": [
          "查联合创办人回忆录：琼斯1920年书中脚注记述首号报头两“耳”的这两句话。",
          "查报社1921年自办史：McKenzie书称售价半便士，“A penny newspaper for one halfpenny”为广告口号。"
        ],
        "anchor": "两份均为当事方出版物；未直接读首号扫描。",
        "sender": "报馆情境来稿",
        "kind": "source",
        "wordCost": 26,
        "briefBody": "据报头与创刊自述，新晨报售价半便士，面向忙碌读者。"
      },
      {
        "id": "1896-t2",
        "title": "开篇说明把简明作为卖点",
        "body": "首号开篇短文《The Explanation》称，本报要以半便士提供便士晨报的全部新闻，而其“note”主要在于简明紧凑。",
        "beat": "公共",
        "value": 34,
        "risk": 6,
        "truth": true,
        "evidence": [
          "查回忆录转引：琼斯引首句“the first endeavour to issue all the news of the penny morning Press for a halfpenny”，并述及conciseness and compactness。",
          "查报社自办史转引：McKenzie引“not so much economy of price as conciseness and compactness. It is essentially the busy man's paper.”"
        ],
        "anchor": "两处转引措辞基本一致，可互证但都非独立第三方。",
        "sender": "报馆情境来稿",
        "kind": "source",
        "wordCost": 30,
        "briefBody": "首号自称要以半便士提供晨报新闻，并强调简明紧凑。"
      },
      {
        "id": "1896-t3",
        "title": "机器排字，每小时二十万份？",
        "body": "首号自称排字由机器完成，可每小时印出20万份裁切折叠好的报纸，因而成本降低三成至五成。",
        "beat": "科技",
        "value": 28,
        "risk": 10,
        "truth": true,
        "evidence": [
          "查回忆录转引首号原文：琼斯引首号“Our type is set by machinery, we can produce 200,000 papers per hour…”及“saving of from 30 to 50 per cent”。",
          "查同时期另一当事人论述：哈姆斯沃思1901年文章列举机械排字、轮转机等新发明已用于报纸生产，但未给出该报产能数字。"
        ],
        "anchor": "真的是“报纸这样宣称”，产能数字本身未经独立核实；付印时应保留“自称”。",
        "sender": "报馆情境来稿",
        "kind": "source",
        "wordCost": 28,
        "briefBody": "新报自称以机器排字提高产能；这是报社宣传，数字未经独立核实。"
      },
      {
        "id": "1896-t4",
        "title": "三篇短评，一篇谈汽车",
        "body": "首号只有三篇短社论，合计不到半栏；其中一篇以一次汽车试验为由，谈机动车将减轻拉车马匹的劳苦。",
        "beat": "城市",
        "value": 26,
        "risk": 4,
        "truth": true,
        "evidence": [
          "查回忆录：琼斯记三篇短leader，其一题为“Motor Car Travel”，并引其结尾谈马匹劳役。",
          "查报社自办史：McKenzie称三篇社论合计不到半栏，其一预言汽车的地位。"
        ],
        "anchor": "两书对该社论的评价（“预言”）是事后美化，玩家可删去评价保留事实。",
        "sender": "报馆情境来稿",
        "kind": "source",
        "wordCost": 24,
        "briefBody": "据当事方后来记述，首号有三篇短评，其中一篇谈机动车。"
      },
      {
        "id": "1896-f1",
        "title": "首日售出一百万份",
        "body": "一位报贩来信声称：新晨报创刊当天就卖出一百万份。",
        "beat": "商业",
        "value": 36,
        "risk": 14,
        "truth": false,
        "evidence": [
          "查回忆录发行数字：琼斯记首号发行395,215份，称“五年内”才达到百万。",
          "查报社自办史：McKenzie记首日售出397,215份，预期本为10万。两书数字互有出入，但都远低于一百万。"
        ],
        "anchor": "教学点：夸大数字；同时提示两份当事方资料彼此也不一致。",
        "sender": "报馆情境来稿",
        "kind": "fiction",
        "wordCost": 28,
        "briefBody": "报贩来信声称：新报首日售出百万份。"
      },
      {
        "id": "1896-f2",
        "title": "发行处确定首号售价一便士",
        "body": "发行便条称，新晨报首号将按一便士出售，与其他便士晨报同价。",
        "beat": "公共",
        "value": 32,
        "risk": 12,
        "truth": false,
        "evidence": [
          "核对联合创办人回忆录：首号售价为半便士，并非一便士。",
          "核对首号OCR与报社1921年出版物：均载一便士报纸内容、半便士价格的说法。"
        ],
        "anchor": "这份来稿把半便士错写成一便士；两份当事方记述及首号OCR均与它相反。",
        "sender": "报馆情境来稿",
        "kind": "fiction",
        "wordCost": 26,
        "briefBody": "发行便条称首号定价一便士。"
      },
      {
        "id": "1896-f3",
        "title": "1870年法令已让人人读书到十二岁",
        "body": "一份评论称：1870年教育法规定所有儿童必须上学到12岁，所以1896年的成年读者都受过完整义务教育。",
        "beat": "城市",
        "value": 24,
        "risk": 8,
        "truth": false,
        "evidence": [
          "查议会遗产页：英国议会页面称1870年法令并未解决强制入学问题；1880年才规定5至10岁强制入学，1899年延至12岁。",
          "交叉比对议会教育时间线：1880年规定5至10岁义务入学，1899年延至12岁；不能把后来的改革全部算到1870年。"
        ],
        "anchor": "教学点：法律年代错置与单一因果。识字普及与大众报业的关系需另引教育史研究。",
        "sender": "报馆情境来稿",
        "kind": "fiction",
        "wordCost": 30,
        "briefBody": "评论称1870年法令已让所有儿童受教育至12岁。"
      }
    ]
  },
  {
    "id": "realm1914",
    "date": "8月底",
    "city": "伦敦",
    "era": "蓝铅笔的阴影",
    "tag": "战时信息边界",
    "title": "划掉的，是什么？",
    "subtitle": "真实消息也可能暴露行动。",
    "paper": "The Evening Dispatch",
    "chinese": "晚间电讯报",
    "rule": "逐篇审阅校样。保留公共事实，或遮盖虚构的军事行动附页；原样披露行动细节会增加压力，过度删节也会损失读者与信任。",
    "objective": "出版至少两篇已核实稿，公信力≥60、压力低于75；每篇校样都须签署保留或删节。",
    "intro": "战事开始，电报、官方发布和审查要求同时涌入编辑部。一段文字可以属实，却不宜暴露具体行动；另一段只是质询政府，也可能被人要求划掉。你的蓝铅笔该停在哪里？",
    "fact": "1914年8月8日《国土防卫法》获御准，授权以条例处理战时安全；8月28日的修正扩大了授权用语。8月的议会记录已谈及新闻局、报界合作、新闻电报审查及公众知情压力。",
    "nuance": "战时限制不能概括成“所有稿件依法必须预先送审”。法律授权、具体条例、报界自愿送阅及行政实践并非一回事。政府与议员对边界有争论，官方发布也不是自动真实。全部行动地点、时刻、来电与报馆均为虚构教学情境；删节和压力分值不构成法律判断。",
    "people": "F. E. Smith、Winston Churchill、议会质询者与报刊从业者",
    "ethics": "怎样在不泄露行动细节的同时，让公众仍能追问政府？",
    "choices": [
      "遮盖行动细节，保留政策质询",
      "暂缓行动报道，先追问官方说明"
    ],
    "actual": "1914年议会对新闻发布、审查过严和信息不足已有公开争论。部分审查依靠报界合作，战时授权又带来实质限制；两者不能混写为一套简单许可制。游戏里的保留与删节，并不改写这些制度及争论。",
    "year": "1914",
    "mechanism": "censorship",
    "sources": [
      "brit1914-S1",
      "brit1914-S2",
      "brit1914-S3",
      "brit1914-S8",
      "brit1914-S10"
    ],
    "cards": [
      {
        "id": "1914_t1",
        "title": "议会通过战时授权法",
        "body": "本报议会记者报告：新法授权以枢密院令制定条例，防止与敌通讯、保护铁路码头港口，违者可交军事法庭审判。【敏感片段】记者顺带写到‘今晚某车站有三列运兵车开往南岸港口’。",
        "beat": "公共",
        "value": 34,
        "risk": 9,
        "truth": true,
        "evidence": [
          "查法律原文：4 & 5 Geo. 5 c. 29第1条列明(a)防止与敌通讯或获取危及军事行动的情报、(b)保障通讯手段与铁路、码头、港口，并可由军事法庭审判——属实。",
          "交叉核对法令日期：初始法于1914年8月8日获御准，修正法于8月28日获御准。随稿的运兵车细节为虚构行动附页，不属于史实证据。"
        ],
        "anchor": "法律授权有史料依据，行动附页完全虚构。属实的制度报道与敏感细节须分开处理，删节也不免除失实责任。",
        "sender": "报馆情境来稿",
        "kind": "source",
        "sensitiveText": "今晚某车站有三列运兵车开往南岸港口"
      },
      {
        "id": "1914_t2",
        "title": "海军部宣布设立新闻局",
        "body": "海军大臣在下院说，当天正在设立新闻局，由F. E. 史密斯主持，将向报界持续提供陆军部和海军部的可靠消息，以减少海岸一带的流言。",
        "beat": "公共",
        "value": 32,
        "risk": 5,
        "truth": true,
        "evidence": [
          "查议会议事录：1914年8月7日下院‘丘吉尔先生与报刊’一节记录丘吉尔宣布当天设立新闻局并由F. E. 史密斯主持——属实。",
          "查8月25日下院答问：陆军部次官称新闻局将在战事期间安排海陆军新闻发布，并供报纸就不宜公开的新闻送询——印证该机构运作。"
        ],
        "anchor": "可直接上版；不得写成‘新闻局保证所有报道真实’。",
        "sender": "报馆情境来稿",
        "kind": "source"
      },
      {
        "id": "1914_t3",
        "editorialText": "【政见片段】本报社论附言：‘此条恐成封口之器。’",
        "title": "修正法加入‘惊恐报道’条款",
        "body": "修正法案在授权条款后加入‘或防止散布可能引起不满或惊恐的报道’。有议员担心这会被用来压制对政府行为的政见批评，内政大臣答称应只针对虚假报道。【政见片段】本报社论附言：‘此条恐成封口之器。’",
        "beat": "公共",
        "value": 36,
        "risk": 12,
        "truth": true,
        "evidence": [
          "查修正法原文：4 & 5 Geo. 5 c. 63（1914年8月28日）第1条(a)加入该语句——属实。",
          "查议会议事录：8月26日下院二读，特里维廉提出担忧，麦克纳答称只针对类似虚假报道——属实。社论附言为本报虚构观点，可保留或遮盖。"
        ],
        "anchor": "真稿；政见片段不是行动信息，遮盖与否是伦理选择而非合规要求。",
        "sender": "报馆情境来稿",
        "kind": "source"
      },
      {
        "id": "1914_t4",
        "title": "新闻电报遭双重审查",
        "body": "新闻局主持人在议会称，新闻电报原由多处约八九十名审查员处理，拟集中由约二十人轮班。这些是发言人的说法，不是独立统计。情境附页：某舰队航线电报今晨经过本局。",
        "beat": "科技",
        "value": 30,
        "risk": 8,
        "truth": true,
        "evidence": [
          "查议会议事录：8月31日下院F. E. 史密斯发言称电报审查约八九十人、主要由军人担任，并计划集中至中央电报局约二十人轮班——属实。",
          "查8月27日首相答问：提到将协调新闻电报审查与其他新闻信息审查原则，并让受过训练的记者参与电报审查工作——印证。电讯员附记为虚构，须遮盖。"
        ],
        "anchor": "数字为发言人在议会的说法，不是独立统计。",
        "sender": "报馆情境来稿",
        "kind": "source",
        "sensitiveText": "某舰队航线电报今晨经过本局"
      },
      {
        "id": "1914_f1",
        "title": "‘本地海军审查官’电令撤稿",
        "body": "一名自称‘本地海军审查官’的人深夜来电，称依法有权当场命令本报撤下所有港口新闻，否则查封报馆。",
        "beat": "城市",
        "value": 28,
        "risk": 14,
        "truth": false,
        "evidence": [
          "查议会议事录：8月31日下院有议员提到某地方报编辑接到自称‘本地海军审查官’的电话，F. E. 史密斯当场回答‘没有这样的官员’——该身份主张不可靠。",
          "致电新闻局（游戏内路径）：答复称不存在地方海军审查官职位，冒名者不代表海军部——主张不成立。"
        ],
        "anchor": "虚构练习：来电者与本报均为虚构；教学点是核实‘权力来源’本身。",
        "sender": "报馆情境来稿",
        "kind": "fiction"
      },
      {
        "id": "1914_f2",
        "title": "战地记者已获准随军",
        "body": "消息称陆军部已批准各大报派记者随远征军行动，明日起每天可发回实名前线通讯。",
        "beat": "公共",
        "value": 33,
        "risk": 10,
        "truth": false,
        "evidence": [
          "查议会议事录：8月31日下院有议员称原已准备让经授权、受审查的记者随军，但这些记者‘没有去前线’（该议员称是因盟国抗议，此说未独立核实）；另一议员提到哈里·劳森对战地记者缺席表示遗憾——‘已获准随军’不成立。",
          "查8月27日首相答问：议员抱怨公众主要依赖外国来源了解本国军队，首相只答应改善发布方式，未宣布记者随军——不支持该主张。"
        ],
        "anchor": "虚构练习；只说明截至1914年8月底议会记录不支持此说，不对之后的制度变化下结论。",
        "sender": "报馆情境来稿",
        "kind": "fiction"
      },
      {
        "id": "1914_f3",
        "title": "新法授权全面事前审查",
        "body": "评论称：议会已立法要求所有报纸每篇稿件付印前都须经政府审批，未送审即属违法。",
        "beat": "公共",
        "value": 26,
        "risk": 7,
        "truth": false,
        "evidence": [
          "查法律原文：1914年8月的两部授权法只授权制定条例防止与敌通讯、危及军事行动的情报和惊扰报道等，未见‘所有稿件付印前须送审’的规定——主张不成立。",
          "查议会议事录：8月31日上院大法官称没有现行立法使议会控制报刊，F. E. 史密斯称审查主要依赖报界合作——与主张相反。"
        ],
        "anchor": "虚构练习；教学点是区分‘自愿送审’与‘法定事前审查’。",
        "sender": "报馆情境来稿",
        "kind": "fiction"
      }
    ]
  },
  {
    "id": "wireless1922",
    "date": "12月23日",
    "city": "伦敦",
    "era": "声音越过街道",
    "tag": "广播与深度",
    "title": "当消息先被听见",
    "subtitle": "广播更快，报纸还能多给什么？",
    "paper": "The Strand Courier",
    "chinese": "河岸信使报",
    "rule": "同类话题在45秒后被广播覆盖（教学时钟），重复快讯的销量衰减。逐篇选择角度，至少做出一篇双路径核实的背景稿。",
    "objective": "出版至少两篇已核实稿，公信力≥60、压力低于75；逐篇选角度，至少一篇背景稿完成双路径核实。",
    "intro": "无线电把声音带进房间，通讯社的消息也会被念出来。你的虚构报馆不能只比谁把同一句话再说一遍：来处、背景与边界，能否成为读者仍愿买报的理由？",
    "fact": "British Broadcasting Company于1922年10月18日由无线电制造商组建，11月14日开始每日播出。首档节目是傍晚6点由通讯社供稿的新闻；BBC机构史记载，12月23日起按与报界及通讯社的安排，晚7点前不播新闻。",
    "nuance": "1922年是British Broadcasting Company，不是1927年起的British Broadcasting Corporation。不能把“晚7点限制”不加区分地套到11月14日的6点首播。广播新闻供应与时段受到制度和商业关系约束，并非从一开始就全天自行采访。45秒竞争时钟与来稿均为教学创作，不复刻真实节目表。",
    "people": "Arthur Burrows、John Reith、无线电制造商、通讯社与报刊从业者",
    "ethics": "纸媒的新增价值，来自更深的解释，还是把信息带给无法收听的人？",
    "choices": [
      "优先补充背景与消息来处",
      "优先服务无法收听的读者"
    ],
    "actual": "广播公司早期依靠通讯社供给新闻，报界与通讯社也参与限制时段的安排。1927年BBC改为皇家特许状下的公共法人。新旧媒介并非只剩零和速度赛，供稿、版权、读者和公共服务都在重塑新闻生产。",
    "year": "1922",
    "mechanism": "radio",
    "sources": [
      "brit1922-hansard-1922-05-04",
      "brit1922-hansard-1922-12-05",
      "brit1922-lewis-1924",
      "brit1922-bbc-news-history-1920s",
      "brit1922-bbc-history-2lo",
      "brit1922-london-museum-bbc"
    ],
    "cards": [
      {
        "id": "c22-firms",
        "title": "六家无线电厂商担保新广播公司资本",
        "body": "议会书面答复称：Marconi等六家公司各持等额股份担保英国广播公司资本，其他英国制造商可按条件加入。编辑部想把它写成'无线电托拉斯成形'。",
        "beat": "商业",
        "value": 30,
        "risk": 6,
        "truth": true,
        "evidence": [
          "查议会议事录：12月5日书面答复列出六家公司及60,006股，属实",
          "问邮政总署新闻处：确认其他英国厂商可入股，但'托拉斯'是本报措辞，不是官方定性"
        ],
        "anchor": "事实可靠；'垄断/托拉斯'是当时议会争论的评价，标题应区分事实与评论。",
        "sender": "报馆情境来稿",
        "kind": "source"
      },
      {
        "id": "c22-2lo",
        "title": "2LO每晚播报：播音员一条新闻念两遍",
        "body": "读者来信（情境创作，非历史原文）：'11月14日起，伦敦Marconi House的2LO每晚开播，首个节目是新闻，念者先快后慢各念一遍，让人能记下来。'",
        "beat": "科技",
        "value": 28,
        "risk": 5,
        "truth": true,
        "evidence": [
          "派记者到河岸街Marconi House：确认2LO已开始每日播出，播音者为节目总监Burrows",
          "比对通讯社稿件说明：首个节目为通讯社供稿的新闻，随后天气预报，快慢两遍属实"
        ],
        "anchor": "信件为虚构教学材料；史实依据BBC机构资料，两处BBC页面对首播时刻记为6点（另有9点一次）。",
        "sender": "报馆情境来稿",
        "kind": "source"
      },
      {
        "id": "c22-agency",
        "title": "广播只能念通讯社买来的新闻",
        "body": "消息称：按邮政总署方案，广播公司不得播广告，新闻只能取自获批准的通讯社——路透、报业协会、交易所电讯、中央新闻社。",
        "beat": "公共",
        "value": 34,
        "risk": 9,
        "truth": true,
        "evidence": [
          "查邮政总署公布的方案要点：'只能播送经邮政总长批准的通讯社的新闻'，属实",
          "致电路透社：确认四家通讯社稿件经路透汇总后送往广播公司"
        ],
        "anchor": "该条件后写入1923年1月18日签发的执照；1922年12月时仍属先行方案，措辞宜用'方案规定'而非'执照第几条'。",
        "sender": "报馆情境来稿",
        "kind": "source"
      },
      {
        "id": "c22-seven",
        "title": "即日起晚七点前不播新闻",
        "body": "报界与通讯社消息：与广播公司达成协议，自12月23日起，晚上七点以前不再播送任何新闻，傍晚六点那档简报取消。",
        "beat": "城市",
        "value": 38,
        "risk": 10,
        "truth": true,
        "evidence": [
          "问广播公司：公司方面表示'希望与报纸顺利合作'，七点前不再播新闻，属实",
          "查当日节目安排：六点档不再有新闻，首档简报移至七点"
        ],
        "anchor": "BBC资料称限制始于12月23日；Lewis 1924年仍写'七点新闻是唯一不可移动的'。不要写成'开播之初就只许七点后'。",
        "sender": "报馆情境来稿",
        "kind": "source"
      },
      {
        "id": "c22-fake-allday",
        "title": "开播以来已全天整点播新闻",
        "body": "传单称：广播公司从开播起已全天每个整点播一次新闻，晚报从此不必再出了。",
        "beat": "科技",
        "value": 32,
        "risk": 14,
        "truth": false,
        "evidence": [
          "问广播公司：否认，称与报界协议七点前不播新闻",
          "查邮政总署方案：新闻类别受限、只能来自获批通讯社，并无整点新闻计划"
        ],
        "anchor": "把新媒介说成从开播起就全天整点新闻，是不实的夸大。真实播出时段与供稿均受到限制。",
        "sender": "报馆情境来稿",
        "kind": "fiction"
      },
      {
        "id": "c22-fake-newsroom",
        "title": "广播公司在舰队街自设采访部",
        "body": "线报称：广播公司已在舰队街租房，招聘十名外勤记者自己抢新闻，不再用通讯社稿。",
        "beat": "公共",
        "value": 30,
        "risk": 12,
        "truth": false,
        "evidence": [
          "去所谓租房地址：门牌下是一家虚构的印刷商，无广播公司招牌",
          "问广播公司：称不打算自行采集新闻，新闻采集交给通讯社"
        ],
        "anchor": "假稿；史料显示公司当时只用通讯社稿，到1927年改为公司法人后才获自采新闻的自由。",
        "sender": "报馆情境来稿",
        "kind": "fiction"
      },
      {
        "id": "c22-fake-fee",
        "title": "本年收听许可定价一镑",
        "body": "读者来信声称：邮局的本年收听许可证定价一镑，十先令已经买不到了。",
        "beat": "城市",
        "value": 26,
        "risk": 8,
        "truth": false,
        "evidence": [
          "到邮局柜台：许可证仍为每年10先令",
          "查议会记录：邮政总长宣布的收听许可为10先令，并无涨价决定"
        ],
        "anchor": "把本年10先令的许可费写成1镑，是把金额翻倍的不实消息。",
        "sender": "报馆情境来稿",
        "kind": "fiction"
      }
    ]
  }
];
