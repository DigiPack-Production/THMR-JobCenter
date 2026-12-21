/* 服務流程原型：取號機與取號後各裝置（電子看板、手機、櫃臺端、民眾端螢幕、接待臺、主管端）的互動模擬、右側的角色情境面板，以及畫面下方的流程列。
   所有畫面都由下方的硬編碼常數組成後以 innerHTML 寫入；日後若改接外部資料，須先轉義再插入。 */

/* 角色情境：每位角色在取號機上的步驟（steps）與視覺檢核（checks）。r：pass 達標、warn 留意 */
const PERSONAS = [
  {
    id: "p01", name: "王老師", who: "52 歲・補教老師，上月被資遣", goal: "第一次申請失業給付", block: "沒有預約，不知道屬於哪一項業務，心裡很急。", flags: {},
    steps: [
      {s: "home", a: "在右側找到「失業給付」並點選"},
      {s: "sub", svc: "cash", a: "選「初次申請」"},
      {s: "printing", svc: "cash", item: 0, a: "等號碼單印出"},
      {s: "done", svc: "cash", item: 0, a: "看號碼、前方人數與樓層，取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "3 秒內找到業務", b: "首頁同時有 24／28／32／36／40 與混排標題六種字級，視線沒有落點", a: "業務名稱一律「標題 44 Bold」，是右側唯一的大字"},
      {r: "pass", t: "副標說明一致", b: "「求職登記」副標 24，其餘五張卡 28", a: "全部改為「內文 28」"},
      {r: "pass", t: "知道前面還有幾個人", b: "只有等候人數", a: "維持只顯示等候人數，不另外估算分鐘"}
    ]
  },
  {
    id: "p02", name: "陳阿嬤", who: "71 歲・想二度就業，有老花", goal: "辦理求職登記", block: "字小看不清，不敢亂按。", flags: {"large":true},
    steps: [
      {s: "home", a: "已開啟「大字高對比」，點「求職登記」"},
      {s: "sub", svc: "job", a: "選「初次求職登記」"},
      {s: "printing", svc: "job", item: 0, a: "等號碼單印出"},
      {s: "done", svc: "job", item: 0, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "最小字級夠大", b: "最小 24（日期、掃描器位置、部分副標）", a: "最小 28；大字模式最小 34"},
      {r: "pass", t: "大字模式不破版", b: "原稿沒有大字模式的畫面", a: "已實作，12 個畫面皆無截字"}
    ]
  },
  {
    id: "p03", name: "林小姐", who: "34 歲・失業再認定，已由就服員預約", goal: "用預約單 QR Code 報到", block: "趕時間，不想排隊問人。", flags: {},
    steps: [
      {s: "home", a: "點左下角「我有預約」"},
      {s: "scanguide", a: "看說明，把預約單 QR Code 對準左下方掃描器（點畫面模擬）"},
      {s: "scanning", a: "等待讀取"},
      {s: "checked", a: "確認號碼與等候人數，取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "預約入口找得到，但不搶戲", b: "首頁左側整塊黃色掃描區，比主要業務更顯眼", a: "改為左下角「我有預約」卡，與業務卡同級；點入後才說明可掃描的文件與掃描器位置"},
      {r: "pass", t: "報到結果一眼看懂", b: "大標 68 Black 與業務名 52 Black 只差一級，兩者搶戲", a: "比照取號完成：號碼最大，業務名與三項資訊次之"}
    ]
  },
  {
    id: "p04", name: "張先生", who: "45 歲・有預約但沒帶身分證", goal: "輸入身分證字號報到", block: "擔心旁邊的人看到個資。", flags: {},
    steps: [
      {s: "home", a: "點左下角「我有預約」"},
      {s: "scanguide", a: "點「沒帶證件？輸入身分證字號」"},
      {s: "idinput", a: "輸入 A123456789 後按「送出報到」"},
      {s: "checked", a: "確認號碼，取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "鍵盤看得清楚", b: "鍵面 36 Regular、灰字 #45454B，且 R 鍵顏色與其他鍵不同", a: "鍵面「標題 44 Bold」、全部黑字"},
      {r: "pass", t: "個資遮罩", b: "中間四碼遮罩", a: "維持：A12••••789"}
    ]
  },
  {
    id: "p05", name: "阮氏梅", who: "28 歲・越南籍製造業移工，中文有限", goal: "詢問轉換雇主", block: "看不懂中文業務名稱。", flags: {"lang":"en"},
    steps: [
      {s: "home", a: "已切換 English，點 Migrant Worker Services"},
      {s: "sub", svc: "people", a: "選 Hiring & Transfer"},
      {s: "printing", svc: "people", item: 0, a: "等號碼單"},
      {s: "done", svc: "people", item: 0, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "英文版完整", b: "僅圖層名稱有英文，沒有英文畫面", a: "12 個畫面皆有英文，無殘留中文"}
    ]
  },
  {
    id: "p06", name: "李老闆", who: "58 歲・小型工廠負責人", goal: "刊登職缺", block: "以為機器是給求職者用的。", flags: {},
    steps: [
      {s: "home", a: "點「雇主徵才」"},
      {s: "sub", svc: "biz", a: "選「職缺刊登」"},
      {s: "printing", svc: "biz", item: 0, a: "等號碼單"},
      {s: "done", svc: "biz", item: 0, a: "看辦理樓層"}
    ],
    checks: [
      {r: "pass", t: "雇主找得到入口", b: "六張卡同級，雇主徵才在第二排第一張", a: "七張卡同級，雇主徵才在第一排第四張；標題與圖示辨識足夠"}
    ]
  },
  {
    id: "p07", name: "黃同學", who: "22 歲・應屆畢業生", goal: "請人看履歷、準備面試", block: "不確定履歷健診算哪一類。", flags: {},
    steps: [
      {s: "home", a: "點「求職登記」"},
      {s: "sub", svc: "job", a: "選「履歷與面試準備」"},
      {s: "printing", svc: "job", item: 3, a: "等號碼單"},
      {s: "done", svc: "job", item: 3, a: "取走號碼單"}
    ],
    checks: [
      {r: "warn", t: "副標能提示履歷服務", b: "副標「初次登記・就業諮詢」沒有提到履歷", a: "文字未改；建議副標改為「登記・諮詢・履歷」"},
      {r: "pass", t: "第二層選項清楚", b: "項目名 40 Bold、等候 28", a: "維持，只顯示等候人數"}
    ]
  },
  {
    id: "p08", name: "吳先生", who: "40 歲・輪椅使用者", goal: "報名職業訓練", block: "螢幕上緣摸不到。", flags: {},
    steps: [
      {s: "home", a: "點「職業訓練」"},
      {s: "sub", svc: "train", a: "選「報名與資格確認」"},
      {s: "printing", svc: "train", item: 1, a: "等號碼單"},
      {s: "done", svc: "train", item: 1, a: "從下方出票口取單"}
    ],
    checks: [
      {r: "pass", t: "主要操作在下半部", b: "業務卡與按鈕都在畫面中下段", a: "維持；主按鈕固定在底部"}
    ]
  },
  {
    id: "p09", name: "周小姐", who: "29 歲・聽覺障礙", goal: "更新求職資料", block: "聽不到叫號廣播。", flags: {},
    steps: [
      {s: "home", a: "點「求職登記」"},
      {s: "sub", svc: "job", a: "選「更新求職資料」"},
      {s: "printing", svc: "job", item: 1, a: "等號碼單"},
      {s: "done", svc: "job", item: 1, a: "用號碼單 QR Code 查進度"}
    ],
    checks: [
      {r: "pass", t: "不靠聲音也知道狀態", b: "取號完成頁有號碼、前方人數、樓層", a: "維持"}
    ]
  },
  {
    id: "p10", name: "鄭伯伯", who: "66 歲・識字有限，想學一技之長再找工作", goal: "不知道要辦什麼，想找人問", block: "看不懂業務名稱。", flags: {},
    steps: [
      {s: "home", a: "點右下角「還不確定？」"},
      {s: "sub", svc: "desk", a: "選「業務分流協助」"},
      {s: "printing", svc: "desk", item: 0, a: "等號碼單"},
      {s: "done", svc: "desk", item: 0, a: "拿號碼單到服務台"}
    ],
    checks: [
      {r: "pass", t: "求助入口找得到，但不搶戲", b: "唯一的黑色卡，比主要業務更顯眼", a: "改為外框卡，固定在右下角；頂部列另有「服務台協助」"},
      {r: "pass", t: "每個選項都有圖示", b: "六張卡皆有圖示", a: "維持：七張卡皆有圖示"}
    ]
  },
  {
    id: "p11", name: "蔡先生", who: "38 歲・紅綠色覺異常", goal: "辦理失業認定（現場號）", block: "分不出用顏色表示的狀態。", flags: {},
    steps: [
      {s: "home", a: "點「失業給付」"},
      {s: "sub", svc: "cash", a: "選「失業認定」"},
      {s: "printing", svc: "cash", item: 1, a: "等號碼單"},
      {s: "done", svc: "cash", item: 1, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "狀態不只靠顏色", b: "所有狀態頁都是黑底白圖示，錯誤與一般看起來一樣", a: "錯誤頁改橘底，並保留三角警示圖示與文字"},
      {r: "pass", t: "對比足夠", b: "灰字 #45454B 在淺灰綠底上 8.6:1", a: "全部文字對比 7:1 以上"}
    ]
  },
  {
    id: "p12", name: "許太太", who: "47 歲・記錯預約日期", goal: "報到失業認定", block: "掃描後查無預約，不知道怎麼辦。", flags: {"appt":false},
    steps: [
      {s: "home", a: "點左下角「我有預約」"},
      {s: "scanguide", a: "掃描預約單（點畫面模擬）"},
      {s: "scanning", a: "等待讀取"},
      {s: "noappt", a: "看到「查無預約」，按「改取現場號」"},
      {s: "home", a: "點「失業給付」"},
      {s: "sub", svc: "cash", a: "選「失業認定」"},
      {s: "printing", svc: "cash", item: 1, a: "等號碼單"},
      {s: "done", svc: "cash", item: 1, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "錯誤頁告訴我下一步", b: "有「改取現場號」「服務台協助」兩顆按鈕", a: "維持；下一步說明升為「標題 44 Bold」"},
      {r: "pass", t: "一眼知道出問題", b: "圖示區與「掃描中」同為黑色", a: "改為橘色警示"}
    ]
  },
  {
    id: "p13", name: "劉先生", who: "55 歲・手指較粗，常按錯", goal: "輸入身分證字號報到", block: "少打一碼就送出。", flags: {"typo":true},
    steps: [
      {s: "home", a: "點左下角「我有預約」"},
      {s: "scanguide", a: "點「沒帶證件？輸入身分證字號」"},
      {s: "idinput", a: "只輸入 9 碼就按「送出報到」"},
      {s: "iderror", a: "看到格式錯誤，按「重新輸入」"},
      {s: "idinput", a: "補上最後一碼再送出"},
      {s: "checked", a: "報到完成"}
    ],
    checks: [
      {r: "pass", t: "按鍵夠大", b: "114×88", a: "維持；所有可點元素高度 88 以上（原工具鈕 84）"},
      {r: "pass", t: "錯了不用重打", b: "未定義", a: "按「重新輸入」保留已輸入的字"}
    ]
  },
  {
    id: "p14", name: "何小姐", who: "31 歲・抱著小孩，單手操作", goal: "更新求職資料", block: "只想最快拿到號碼。", flags: {},
    steps: [
      {s: "home", a: "點「求職登記」"},
      {s: "sub", svc: "job", a: "選「更新求職資料」"},
      {s: "printing", svc: "job", item: 1, a: "等號碼單"},
      {s: "done", svc: "job", item: 1, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "兩次點擊拿到號碼", b: "兩層選單", a: "維持"}
    ]
  },
  {
    id: "p15", name: "Maria", who: "35 歲・菲律賓籍家庭看護", goal: "詢問在臺工作權益", block: "只會英文，雇主沒有陪同。", flags: {"lang":"en"},
    steps: [
      {s: "home", a: "點 Migrant Worker Services"},
      {s: "sub", svc: "people", a: "選 Rights at Work"},
      {s: "printing", svc: "people", item: 2, a: "等號碼單"},
      {s: "done", svc: "people", item: 2, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "英文不破版", b: "沒有英文畫面", a: "英文業務名可換成兩行，無截字"}
    ]
  },
  {
    id: "p16", name: "楊先生", who: "60 歲・退伍，想學第二專長", goal: "詢問職訓補助", block: "分不清課程諮詢和補助的差別。", flags: {},
    steps: [
      {s: "home", a: "點「職業訓練」"},
      {s: "sub", svc: "train", a: "選「訓練補助」"},
      {s: "printing", svc: "train", item: 2, a: "等號碼單"},
      {s: "done", svc: "train", item: 2, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "知道現在在哪一層", b: "麵包屑「職業訓練 >」28 Regular", a: "維持內文 28；大標 88 明確說明要做什麼"},
      {r: "pass", t: "選錯可以退回", b: "「返回上一頁」在左下", a: "維持"}
    ]
  },
  {
    id: "p17", name: "謝小姐", who: "26 歲・取號時印表機剛好沒紙", goal: "初次求職登記", block: "沒拿到號碼單，怕要重排。", flags: {"paper":false},
    steps: [
      {s: "home", a: "點「求職登記」"},
      {s: "sub", svc: "job", a: "選「初次求職登記」"},
      {s: "printing", svc: "job", item: 0, a: "等待列印"},
      {s: "paper", svc: "job", item: 0, a: "看到缺紙，記下號碼，按「服務台協助」"},
      {s: "desk", a: "到 1F 服務台"}
    ],
    checks: [
      {r: "pass", t: "號碼沒有不見", b: "「您的號碼：B127」只有 28 Regular，是整頁最小的字", a: "號碼升為「標題 44 Bold」"},
      {r: "pass", t: "知道不用重新取號", b: "說明 36 Regular", a: "升為「標題 44 Bold」"}
    ]
  },
  {
    id: "p18", name: "江阿姨", who: "65 歲・服務台志工", goal: "隔著兩公尺指導民眾操作", block: "要從遠處看出民眾卡在哪一頁。", flags: {},
    steps: [
      {s: "home", a: "請民眾按右上「服務台協助」"},
      {s: "desk", a: "按「取服務台協助號」"},
      {s: "sub", svc: "desk", a: "選「操作或無障礙協助」"},
      {s: "printing", svc: "desk", item: 1, a: "等號碼單"},
      {s: "done", svc: "desk", item: 1, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "遠處認得出是哪一頁", b: "大標 68 Black", a: "大標 88 Bold，每頁只有一個"},
      {r: "pass", t: "求助鈕顏色固定", b: "黃色膠囊", a: "維持"}
    ]
  },
  {
    id: "p19", name: "高先生", who: "43 歲・低視能", goal: "詢問失業給付金額", block: "淺灰色塊與細字看不到。", flags: {"large":true},
    steps: [
      {s: "home", a: "大字高對比已開，點「失業給付」"},
      {s: "sub", svc: "cash", a: "選「給付諮詢」"},
      {s: "printing", svc: "cash", item: 2, a: "等號碼單"},
      {s: "done", svc: "cash", item: 2, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "色塊邊界看得到", b: "淺灰綠色塊無外框", a: "大字模式改為白底加 3px 黑框"},
      {r: "pass", t: "沒有細字", b: "原規範有 300 細字與 900 特粗", a: "只留 Regular 與 Bold"}
    ]
  },
  {
    id: "p20", name: "簡先生", who: "50 歲・系統維護時到場", goal: "辦理失業認定", block: "機器不能用，不知道今天還能不能辦。", flags: {"online":false},
    steps: [
      {s: "offline", a: "看到「暫停服務」，按「服務台協助」"},
      {s: "desk", a: "到 1F 服務台"}
    ],
    checks: [
      {r: "pass", t: "暫停時有明確下一步", b: "有「服務台協助」按鈕", a: "維持；「請洽服務台」升為標題 44"}
    ]
  },
  {
    id: "p21", name: "彭先生", who: "45 歲・等候時離開座位", goal: "更新求職資料", block: "去洗手間幾分鐘，回來發現已經叫過自己的號碼。", flags: {},
    steps: [
      {s: "home", a: "點「求職登記」"},
      {s: "sub", svc: "job", a: "選「更新求職資料」"},
      {s: "printing", svc: "job", item: 1, a: "等號碼單"},
      {s: "done", svc: "job", item: 1, a: "取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "知道還要等多久才敢離開", b: "取號完成頁有前方人數與樓層", a: "維持"}
    ]
  },
  {
    id: "p22", name: "葉小姐", who: "29 歲・失業認定，上次辦理時由就服員協助預約", goal: "用手機掃預約單，看自己的號碼並報到", block: "不想到場才發現要重新排隊，也不確定當天要帶什麼。", flags: {},
    steps: [],
    checks: [
      {r: "pass", t: "預約只由服務人員建立", a: "預約入口只在櫃臺端後台的「預約」頁，民眾端沒有自助預約"},
      {r: "pass", t: "一張預約單帶走全部資訊", a: "預約單列出時段、地點、應備文件與 QR Code"},
      {r: "pass", t: "到場不用再取號", a: "手機掃預約單即可看號碼並報到；沒有手機的人仍可在取號機掃描預約單報到"}
    ]
  }
];

/* 取號之後的旅程：辦理業務與項目、遮罩後的姓名、是否用手機（phone）、拍證件（ocr）、簽名（sign），
   n 覆寫各階段的說明，before／pre 插在取號前，then 為轉案後的第二段，x 為取號後各裝置的檢核 */
const AFTER = {
  p01: {
    svc: "cash", item: 0, mask: "王○德", ocr: 1, sign: 1, first: 1, n: {"profile":"第一次來：就服員建立基本資料，說明失業給付流程"},
    x: [
      {r: "pass", t: "被叫到時看得到自己的號碼", a: "看板最新叫號為黃底、號碼 220px，並寫出櫃臺號"},
      {r: "pass", t: "知道要簽幾份、簽到第幾份", a: "民眾端螢幕列出 3 份文件並標示目前這一份"}
    ]
  },
  p02: {
    svc: "job", item: 0, mask: "陳○妹", ocr: 1, sign: 1, first: 1, n: {"call":"聽到廣播、看到看板，慢慢走到 2 號櫃臺"},
    x: [
      {r: "pass", t: "遠處看得到號碼", a: "看板號碼 220／96px，櫃臺號 56px"}
    ]
  },
  p03: {
    svc: "cash", item: 1, no: "A128", mask: "林○君", phone: 1, ocr: 1, sign: 1, n: {"wait":"已報到（預約 10:30），到 1F 等候區"},
    x: [
      {r: "pass", t: "預約者被認得出來", a: "櫃臺候位清單以底色與「預約／已報到」標籤區分"}
    ]
  },
  p04: {
    svc: "cash", item: 1, no: "A128", mask: "張○豪", ocr: 0, sign: 1, memo: "未攜帶身分證，口頭核對", n: {"profile":"沒帶身分證：就服員口頭核對資料，備註註記"},
    x: []
  },
  p05: {
    svc: "people", item: 0, mask: "NGUYEN ○ MAI", phone: 1, ocr: 0, sign: 0, first: 1,
    x: []
  },
  p06: {
    svc: "biz", item: 0, mask: "李○成", ocr: 0, sign: 0, first: 1, n: {"wait":"搭電梯到 2F 等候區"},
    x: []
  },
  p07: {
    svc: "job", item: 3, mask: "黃○恩", phone: 1, ocr: 0, sign: 0,
    x: [
      {r: "pass", t: "離開等候區也不會錯過", a: "手機剩 3 位時提醒，叫號時整頁轉黃"}
    ]
  },
  p08: {
    svc: "train", item: 1, mask: "吳○哲", ocr: 0, sign: 1, n: {"sign":"簽名板放在桌面，坐在輪椅上簽名"},
    x: []
  },
  p09: {
    svc: "job", item: 1, mask: "周○宜", phone: 1, ocr: 0, sign: 0, n: {"call":"聽不到廣播：手機整頁轉黃，看板同步顯示號碼"},
    x: [
      {r: "pass", t: "不靠聲音被叫到", a: "手機與看板同時以黃色大面積提示"}
    ]
  },
  p10: {
    svc: "desk", item: 0, mask: "鄭○福", ocr: 0, sign: 0, n: {"call":"看板叫到 S127，前往服務台","profile":"服務台人員了解狀況，當場說明各項業務在哪裡辦、要帶什麼"},
    x: [
      {r: "pass", t: "轉案不用重新取號", a: "號碼不變（S127），只換櫃臺與樓層；看板、廣播、櫃臺 LED 與手機同步更新"}
    ]
  },
  p11: {
    svc: "cash", item: 1, mask: "蔡○翰", ocr: 1, sign: 1,
    x: [
      {r: "pass", t: "看板不靠紅綠", a: "看板只用黑、白、黃三色"}
    ]
  },
  p12: {
    svc: "cash", item: 1, mask: "許○珍", ocr: 1, sign: 1,
    x: [
      {r: "pass", t: "現場號不會被當成預約", a: "櫃臺清單以「現場／預約」標籤區分"}
    ]
  },
  p13: {
    svc: "cash", item: 1, no: "A128", mask: "劉○國", ocr: 1, sign: 1, n: {"sign":"手不穩簽歪了，在簽名板按「清除」再簽一次"},
    x: []
  },
  p14: {
    svc: "job", item: 1, mask: "何○萱", phone: 1, ocr: 0, sign: 0,
    x: [
      {r: "pass", t: "不用一直盯著看板", a: "手機顯示前方人數，剩 3 位時提醒"}
    ]
  },
  p15: {
    svc: "people", item: 2, mask: "MARIA ○ SANTOS", phone: 1, ocr: 0, sign: 0, first: 1,
    x: []
  },
  p16: {
    svc: "train", item: 2, mask: "楊○雄", ocr: 0, sign: 0,
    x: [
      {r: "pass", t: "知道服務進行到哪一步", a: "民眾端螢幕列出四個步驟並標示目前位置"}
    ]
  },
  p17: {
    svc: "job", item: 0, mask: "謝○婷", ocr: 1, sign: 1, first: 1, pre: [{"d":"counter","p":"wait","a":"服務台人員在候位清單找到 B127，補印號碼單"}],
    x: [
      {r: "pass", t: "沒有號碼單也叫得到", a: "號碼已在候位清單，看板照常叫號"}
    ]
  },
  p18: {
    svc: "desk", item: 1, mask: "（志工協助的民眾）", ocr: 0, sign: 0, n: {"call":"看板叫到 S127，志工陪同到服務台"},
    x: [
      {r: "pass", t: "協助號與一般號分得開", a: "S 字首，看板與手機都寫「服務台」"}
    ]
  },
  p19: {
    svc: "cash", item: 2, mask: "高○文", ocr: 0, sign: 0,
    x: [
      {r: "warn", t: "看板上的小字", a: "看板最小字 32px（日期、跑馬燈）；低視能者仍需靠廣播或手機"}
    ]
  },
  p20: {
    svc: "cash", item: 1, mask: "簡○正", ocr: 1, sign: 1, pre: [{"d":"counter","p":"wait","a":"服務台以「人工取號」發給 A127，系統恢復後補登"}],
    x: []
  },
  p21: {
    svc: "job", item: 1, mask: "彭○凱", ocr: 0, sign: 0, miss: 1, n: {"call":"人在洗手間，沒聽到廣播；看板叫到 B127，但沒有人到 2 號櫃臺"},
    x: [
      {r: "pass", t: "過號後不用重新取號", a: "號碼保留 30 分鐘；報到後排在目前辦理者的下一位，由就服員重新叫號"},
      {r: "pass", t: "就服員不用自己計時", a: "叫號 1 分鐘自動重呼一次，3 分鐘未到才提醒，過號由就服員按鍵確認"}
    ]
  },
  p22: {
    svc: "cash", item: 1, no: "A128", mask: "葉○安", phone: 1, pcheck: 1, ocr: 1, sign: 1, before: [{"d":"counter","p":"book","a":"上次辦理結束前，就服員在後台「預約」頁選好下次認定的業務與時段"},{"d":"counter","p":"booked","a":"按「建立預約」，系統產生預約單（含 QR Code），列印交給民眾"},{"d":"phone","p":"appt","a":"預約當天到中心，用手機掃預約單上的 QR Code，看到自己的號碼與時段，按「報到」"}], n: {"pwait":"報到完成，手機頁面變成進度頁：到 1F 等候區，看前方人數"},
    x: [
      {r: "pass", t: "預約者被認得出來", a: "櫃臺候位清單以底色與「預約／已報到」標籤區分，個案來源帶入「預約」"}
    ]
  }
};

PERSONAS.forEach(p=>{p.af=AFTER[p.id]});
/* 接待臺與主管端角色：不經取號機，直接在各自的裝置上走一輪 */
PERSONAS.push({id:'rcp',name:'林佳慧',who:'竹北就業中心 1F 接待臺人員',goal:'幫民眾報到、分流，預約承辦不在時改派到可辦的櫃臺',block:'預約、現場、轉案同時進來，要一眼看出誰還沒報到、誰等太久',rcp:1,flags:{},steps:[],af:{svc:'cash',item:0,no:'A128'}});
PERSONAS.push({id:'mgr',name:'陳美玲',who:'竹北就業中心主任',goal:'掌握現場人流、即時處理求助、排好人力、審核錄音調閱',block:'櫃臺多、狀況同時發生，要一眼看出哪裡需要處理',mgr:1,flags:{},steps:[],af:{svc:'cash',item:0,no:'A127'}});
const LOGO='./images/logo-wda.webp';
/* 圖示：[viewBox 邊長, 線寬, path]，以 currentColor 描線，跟著所在元素的文字色 */
const IC = {
 globe:[32,2.4,'M29.33 16c0-3.54-1.4-6.93-3.9-9.43A13.33 13.33 0 0 0 16 2.67M29.33 16c0 3.54-1.4 6.93-3.9 9.43A13.33 13.33 0 0 1 16 29.33M29.33 16H21M16 2.67c-3.54 0-6.93 1.4-9.43 3.9A13.33 13.33 0 0 0 2.67 16M16 2.67C19.33 6 21 11 21 16M16 2.67C12.67 6 11 11 11 16M2.67 16c0 3.54 1.4 6.93 3.9 9.43A13.33 13.33 0 0 0 16 29.33M2.67 16H11M16 29.33C19.33 26 21 21 21 16M16 29.33C12.67 26 11 21 11 16M11 16h10'],
 view:[32,2.4,'M4 26.67 12 5.33l8 21.34M6.67 20h10.66M21.33 17.33c5.34-4 8-0 8 2.67v6.67M29.33 21.33C20 18.67 20 29.33 28 25.33'],
 help:[32,2.4,'M12 12a4 4 0 0 1 2.31-3.4 4 4 0 0 1 5.39 2.12 4 4 0 0 1-.62 4.06A4 4 0 0 1 17.33 16C16 16.67 16 17.33 16 18.67M16 22.67v.26M29.33 16A13.33 13.33 0 1 1 2.67 16a13.33 13.33 0 0 1 26.66 0Z'],
 qr:[37,3,'M21.58 21.58h4.63v4.63h6.17v6.17h-4.63M21.58 32.38v-4.63M32.38 21.58h.15M4.63 4.63h10.79v10.79H4.63V4.63ZM21.58 4.63h10.8v10.79h-10.8V4.63ZM4.63 21.58h10.79v10.8H4.63v-10.8ZM10.02 10.02h.15M26.98 10.02h.15M10.02 26.98h.15'],
 scan:[43,3,'M16.13 5.38H5.38v10.75M26.88 5.38h10.75v10.75M5.38 26.88v10.75h10.75M26.88 37.63h10.75V26.88M12.54 14.33v14.34M17.92 14.33v14.34M25.08 14.33v14.34M30.46 14.33v14.34'],
 downleft:[50,4.35,'M37.52 11.44 12.48 36.48M33.1 36.48H12.48V15.86'],
 down:[50,4.35,'M25 8v34M11 28l14 14 14-14'],
 next:[33,2.6,'M5.5 16.5h20.63M17.88 24.75l8.25-8.25-8.25-8.25'],
 back:[33,2.6,'M27.5 16.5H6.88M15.13 24.75 6.88 16.5l8.25-8.25'],
 train:[44,3.3,'M40.33 31.17V16.5L22 7.33 3.67 16.5 11 20.17M40.33 16.5 33 20.17M33 20.17 22 25.67l-11-5.5M33 20.17v11c-7.33 6.11-14.67 6.11-22 0v-11'],
 job:[44,3.3,'M14.67 12.83v-5.5h14.66v5.5M5.5 22h33M18.33 22v3.67h7.34V22M5.5 12.83h33V38.5h-33V12.83Z'],
 cash:[44,3.3,'M9.17 16.5h3.66M31.17 27.5h3.66M3.67 9.17h36.66v25.66H3.67V9.17ZM26.58 22a4.58 4.58 0 1 0-9.16 0 4.58 4.58 0 0 0 9.16 0Z'],
 biz:[44,3.3,'M7.33 38.5v-33h22v33M29.33 18.33h7.34V38.5M3.67 38.5h36.66M14.67 12.83H22M14.67 20.17H22M14.67 27.5H22'],
 people:[44,3.3,'M9.17 36.67v-1.84a12.83 12.83 0 0 1 25.66 0v1.84M34.83 9.17a5.5 5.5 0 0 1 0 11M38.5 27.5a9.17 9.17 0 0 1 3.67 7.33M27.5 12.83a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z'],
 check:[48,3.5,'M40 12 18 34 8 24'],
 offline:[120,8.75,'M20 45a60 60 0 0 1 80 0M35 65a40 40 0 0 1 50 0M50 85a15 15 0 0 1 20 0M60 105h.5M15 15l90 90'],
 alert:[120,8.75,'M60 45v25M60 85v1M60 15 10 105h100L60 15Z'],
 printer:[120,8.75,'M30 45V15h60v30M30 90H15V45h90v45H90M85 60h5M30 70h60v40H30V70Z']
};
function ico(n,size){const [vb,sw,d]=IC[n];return `<svg width="${size}" height="${size}" viewBox="0 0 ${vb} ${vb}" fill="none"><path d="${d}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`}

const SV = {
 train:{zh:'職業訓練',en:'Job Training',dzh:'課程諮詢・訓練補助',den:'Courses · Subsidies',wait:3,pre:'C',cn:7,sign:['職業訓練報名表','個資蒐集同意書'],floor:'2F',items:[['課程諮詢','Course Advice',3],['報名與資格確認','Enrollment & Eligibility',2],['訓練補助','Training Subsidy',1]]},
 job:{zh:'求職登記',en:'Job Seeking',dzh:'初次登記・就業諮詢',den:'Register · Advice',wait:12,pre:'B',cn:2,sign:['求職登記表','個資蒐集同意書'],floor:'1F',items:[['初次求職登記','First Registration',12],['更新求職資料','Update My Record',4],['就業諮詢與推介','Counseling & Referral',5],['履歷與面試準備','Résumé & Interview Prep',2]]},
 cash:{zh:'失業給付',en:'Unemployment Benefits',dzh:'初次申請・再次認定',den:'New Claim · Recertify',wait:12,pre:'A',cn:5,sign:['求職登記表','個資蒐集同意書','失業給付申請書'],docs:'身分證、存摺、離職證明單',floor:'1F',items:[['初次申請','New Claim',12],['再次認定','Recertification',7]]},
 biz:{zh:'雇主徵才',en:'For Employers',dzh:'職缺刊登・招募媒合',den:'Post Jobs · Hire',wait:1,pre:'D',cn:8,floor:'2F',items:[['職缺刊登','Post a Job',1],['招募媒合','Candidate Matching',2],['徵才活動諮詢','Job Fair Inquiry',1]]},
 people:{zh:'移工業務',en:'Migrant Workers',dzh:'聘僱諮詢・文件申辦',den:'Hiring · Documents',wait:4,pre:'E',cn:9,floor:'2F',items:[['聘僱與轉換諮詢','Hiring & Transfer',4],['文件申辦諮詢','Document Applications',2],['在臺工作權益','Rights at Work',3]]},
 hire:{zh:'求才業務',en:'Hiring & Migrant Workers',dzh:'家庭類・其他類',den:'Household · Other',wait:5,pre:'E',cn:9,floor:'2F',icon:'biz',items:[['家庭類','Household Employers',3,null,'看護工、幫傭','Caregivers, domestic helpers'],['其他類','Other Employers',2,null,'一般求才及移工業務','General hiring and migrant workers']]},
 proj:{zh:'專案申請',en:'Subsidy Programs',dzh:'',den:'',wait:6,pre:'F',cn:10,floor:'2F',icon:'cash',items:[]},
 desk:{zh:'還不確定？',en:'Not sure?',dzh:'取服務台協助號',den:'Ask the help desk',tzh:'服務台協助',ten:'Help Desk',wait:2,pre:'S',cn:0,floor:'1F',items:[['業務分流協助','Find the Right Service',2],['操作或無障礙協助','Kiosk or Accessibility Help',1],['其他問題','Something Else',2]],quiet:true,icon:'help'}
};
/* 首頁卡片順序（4 欄 × 2 列）：第二列第一格＝左下角「我有預約」，最後的「還不確定？」佔兩格 */
const ORDER=['train','job','cash','biz','appt','people','desk'];
/* 各中心取號選單：第一層大類與順序（order）、不經第二層直接取號的大類（direct）、專案申請的層級（proj） */
const PJ_EMP=[['僱用獎助','Hiring Subsidy',1],['職場學習再適應','Workplace Re-adaptation',1],['繼續僱用高齡者補助計畫','Senior Employment Subsidy',0],['勞工就業通-僱用獎助','Hiring Subsidy (Job Portal)',1],['臨時工作津貼','Temporary Work Allowance',2],['多元就業開發方案','Multi-employment Program',0],['施用毒品者-僱用獎助','Hiring Subsidy (Recovery)',0],['婦女再就業-職場支持輔導措施','Women Return-to-work Support',1],['55+就業獎勵-職場支持輔導措施','55+ Workplace Support',0]];
const PJ_PPL=[['缺工就業獎勵','Labor Shortage Incentive',2],['照服員就業獎勵','Care Worker Incentive',1],['跨域類就業獎勵','Cross-region Incentive',0],['青年職得好評','Youth Employment Program',1],['求職交通津貼','Job-search Transport Allowance',1],['服裝儀容整備計畫','Interview Outfit Program',0],['施用毒品者就業獎勵','Employment Incentive (Recovery)',0],['婦女再就業獎勵','Women Return-to-work Incentive',1],['55+就業獎勵','55+ Employment Incentive',0]];
const CTR={
 zb:{n:'竹北就業中心',en:'Zhubei Employment Center',order:['appt','train','job','cash','biz','people','proj','desk'],direct:['people'],
  proj:{dzh:'缺工獎勵・僱用獎助',den:'Shortage · Hiring',items:[['缺工類就業獎勵','Labor Shortage Incentives',4,null,'缺工就業獎勵、照服員就業獎勵','Shortage and care-worker incentives'],['僱用獎助類','Hiring Subsidies',2,null,'僱用獎助、勞工就業通-僱用獎助、施用毒品者-僱用獎助','Hiring subsidies of all programs']]}},
 hc:{n:'新竹就業中心',en:'Hsinchu Employment Center',order:['appt','train','job','cash','hire','proj','desk'],direct:[],
  proj:{dzh:'雇主申請・民眾申請',den:'Employers · Individuals',items:[['雇主','Employers',6,PJ_EMP,'僱用獎助、臨時工作津貼等 9 項','Hiring subsidies and 8 more'],['民眾','Individuals',6,PJ_PPL,'缺工就業獎勵、求職交通津貼等 9 項','Shortage incentives and 8 more']]}},
 ml:{n:'苗栗就業中心',en:'Miaoli Employment Center',order:['appt','train','job','cash','biz','people','desk'],direct:['people'],proj:null}};
const ctr=()=>CTR[S.ctr||'zb'];
function applyCtr(){const c=ctr();if(c.proj){SV.proj.dzh=c.proj.dzh;SV.proj.den=c.proj.den;SV.proj.items=c.proj.items}else SV.proj.items=[['專案申請','Subsidy Programs',6]]}
const curIt=()=>{const s=SV[S.svc];return s.items[S.item]||s.items[0]};
const SCREENS=[['home','K-01 首頁'],['scanguide','K-01A 預約報到'],['scanning','K-02A 掃描中'],['idinput','K-02 輸入身分證'],['iderror','K-02C 格式錯誤'],['noappt','K-02B 查無預約'],['checked','K-03 報到成功'],['sub','K-04 選擇項目'],['sub3','K-04B 第三層項目'],['printing','K-05A 列印中'],['paper','K-05B 缺紙'],['done','K-05 取號完成'],['desk','K-07 服務台協助'],['offline','K-06 暫停服務']];

const S={ctr:'zb',it3:null,sub2:0,mv:'live',mf:'1F',mq:0,mp:0,sos:null,ar:{sel:0,st:['wait','wait','ok'],m:null},bk:null,view:null,pm:'view',pq:{sel:0,mode:'detail',tab:0},dev:'kiosk',phase:'wait',rec:true,recAsk:false,multi:true,sk:0,oc:1,ocs:null,leg:0,no:null,screen:'home',lang:'zh',large:false,svc:'job',item:0,id:'',flags:{appt:true,paper:true,online:true,auto:false},persona:null,skill:null,hot:null,steps:[],step:0,count:10};
let timer=null,tick=null;
const L=(zh,en)=>S.lang==='en'?en:zh;
const waitTxt=n=>L(`等候 ${n} 人`,`${n} waiting`);
const stage=document.getElementById('stage');

const brand=(n,o)=>`<div class="brand" data-brand><img src="${LOGO}" alt="" width="64" height="63"><div><div class="b1">${n||L(ctr().n,ctr().en)}</div><div class="b2">${o||L('勞動部勞動力發展署桃竹苗分署','Taoyuan–Hsinchu–Miaoli Branch, WDA')}</div></div></div>`;
function nav(){
  const d=new Date(),p=n=>String(n).padStart(2,'0');
  const date=S.lang==='en'?`${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())}`:`${d.getFullYear()-1911}/${p(d.getMonth()+1)}/${p(d.getDate())}`;
  return `<div class="nav">
    ${brand()}
    <div class="tools">
      <div class="clock"><span class="body">${date}</span><span class="strong">${p(d.getHours())}:${p(d.getMinutes())}</span></div>
      <button class="tool strong" data-act="lang">${ico('globe',32)}${S.lang==='en'?'中文':'English'}</button>
      <button class="tool strong ${S.large?'on':''}" data-act="large">${ico('view',32)}${L('大字高對比','Large Text')}</button>
      <button class="tool help strong" data-act="go:desk">${ico('help',32)}${L('服務台協助','Help Desk')}</button>
    </div></div>`;
}
const btn=(act,label,primary,icon)=>`<button class="btn strong ${primary?'primary':''}" data-act="${act}">${icon==='back'?ico('back',33):''}${label}${icon==='next'?ico('next',33):''}</button>`;
function statusScreen({icon,alert,spin,h,t,b,left,right}){
  return `<div class="body-area">
    <div class="status ${alert?'alert':''}"><i class="${spin?'spin':''}">${ico(icon,120)}</i>
      <div class="msg"><div class="display">${h}</div><div class="title">${t}</div><div class="body">${b}</div></div></div>
    <div class="flex-1 min-h-0"></div>
    <div class="row between">${left||'<span></span>'}${right||''}</div></div>`;
}
const R={
 home(){
  const O=ctr().order,cards=O.map(k=>{
    if(k==='appt')return `<button class="card appt" data-act="go:scanguide">
    <div><div class="title">${L('我有預約','I have an appointment')}</div><div class="body muted">${L('預約單・身分證報到','QR slip · ID card')}</div></div>
    <hr><div class="row between"><span class="strong">${L('預約報到','Check in')}</span>${ico('qr',44)}</div></button>`;
    const s=SV[k];return `<button class="card ${s.quiet?'quiet':''} ${s.quiet&&O.length<8?'wide':''}" data-act="svc:${k}">
    <div><div class="title">${L(s.zh,s.en)}</div><div class="body muted">${L(s.dzh,s.den)}</div></div>
    <hr><div class="row between"><span class="strong">${waitTxt(s.wait)}</span>${ico(s.icon||k,44)}</div></button>`}).join('');
  return `<div class="body-area">
    <div class="display"><span class="light">${L('您好，','Hello, ')}</span>${L('今天要辦理什麼？','what brings you in today?')}</div>
    <div class="cards">${cards}</div></div>`;
 },
 /* 預約報到說明：兩種可掃描的文件與掃描器位置。實機上對準掃描器就會讀取，原型以點選這些區塊模擬掃描 */
 scanguide(){
  const doc=(ic,t,b)=>`<button type="button" class="scan-doc" data-act="scan"><i>${ico(ic,84)}</i><span><span class="title">${t}</span><span class="body">${b}</span></span></button>`;
  return `<div class="body-area">
    <div class="display"><span class="light">${L('預約報到　','Check in　')}</span>${L('請掃描其中一項','Scan one of these')}</div>
    <div class="scan-docs">
      ${doc('qr',L('預約單 QR Code','Appointment QR code'),L('印在預約單上的方形條碼','The square code printed on your slip'))}
      ${doc('scan',L('身分證條碼','ID card barcode'),L('國民身分證背面的條碼','The barcode on the back of your ID card'))}
    </div>
    <button type="button" class="scan-dir" data-act="scan"><i>${ico('downleft',50)}</i><span><span class="title">${L('掃描器在螢幕左下方','The scanner is at the lower left')}</span><span class="body">${L('對準後自動讀取，不用再按任何按鈕','It reads automatically. No need to tap anything.')}</span></span></button>
    <div class="row between">${btn('go:home',L('返回首頁','Back to Start'),0,'back')}${btn('go:idinput',L('沒帶證件？輸入身分證字號','No card? Type ID Number'),0,'next')}</div></div>`;
 },
 scanning(){return statusScreen({icon:'scan',spin:true,h:L('正在掃描','Scanning'),t:L('請將預約單 QR Code 或身分證條碼對準下方掃描器。','Hold your QR code or ID barcode over the scanner below.'),b:L('請稍候，勿移開文件。','Please keep it still.'),left:btn('go:home',L('返回首頁','Back to Start'),0,'back'),right:btn('go:idinput',L('改為輸入身分證字號','Type ID Number Instead'),1)})},
 noappt(){return statusScreen({icon:'help',alert:true,h:L('查無預約','No appointment found'),t:L('您可以改取現場號，或洽服務台。','Take a walk-in number, or ask the help desk.'),b:L('請確認預約日期與中心是否正確。','Please check the date and center of your appointment.'),left:btn('go:desk',L('服務台協助','Help Desk')),right:btn('go:home',L('改取現場號','Take a Walk-in Number'),1)})},
 iderror(){return statusScreen({icon:'alert',alert:true,h:L('身分證字號格式錯誤','ID number format is wrong'),t:L('請輸入 1 個英文字母及 9 個數字。','Enter 1 letter followed by 9 digits.'),b:L('例如 A12••••789','Example: A12••••789'),left:btn('go:home',L('返回首頁','Back to Start'),0,'back'),right:btn('go:idinput',L('重新輸入','Try Again'),1)})},
 printing(){return statusScreen({icon:'printer',spin:true,h:L('號碼單列印中','Printing your ticket'),t:L('號碼單將從下方出票口送出。','Your ticket will come out of the slot below.'),b:L('請勿拉扯尚未印完的號碼單。','Do not pull the ticket while it is printing.')})},
 paper(){return statusScreen({icon:'alert',alert:true,h:L('印表機缺紙，請洽服務台','Out of paper. Please see the help desk.'),t:L(`您的號碼：${tno()}，無須重新取號。`,`Your number is ${tno()}. You do not need a new one.`),b:L('請告知服務人員您的號碼。','Tell the staff your number.'),left:btn('go:home',L('返回首頁','Back to Start')),right:btn('go:desk',L('服務台協助','Help Desk'),1)})},
 desk(){return statusScreen({icon:'help',h:L('服務台協助','Help Desk'),t:L('需要操作或無障礙協助？請洽 1F 服務台。','Need help with the kiosk or accessibility? Go to the 1F help desk.'),b:L('也可以先取一張服務台協助號。','You can also take a help-desk number first.'),left:btn('go:home',L('返回首頁','Back to Start'),0,'back'),right:btn('svc:desk',L('取服務台協助號','Get a Help-desk Number'),1)})},
 offline(){return statusScreen({icon:'offline',alert:true,h:L('暫停服務','Out of service'),t:L('請洽服務台協助。','Please ask the help desk.'),b:L('系統維護或網路中斷，暫時無法取號。','Tickets are unavailable during maintenance or a network outage.'),left:btn('go:desk',L('服務台協助','Help Desk'),1)})},
 idinput(){
  const slots=Array.from({length:10},(_,i)=>{const c=S.id[i];const show=c?((i>=3&&i<=6)?'•':c):'–';return `<span class="slot title ${i===S.id.length?'cur':''}">${show}</span>`}).join('');
  const row=cs=>`<div class="r">${cs.split('').map(c=>`<button class="key title" data-act="key:${c}">${c}</button>`).join('')}</div>`;
  return `<div class="body-area">
    <div class="row between items-baseline"><div class="display">${L('輸入身分證字號','Type your ID number')}</div><div class="body">${L('1 個英文字母＋9 個數字','1 letter + 9 digits')}</div></div>
    <div class="field"><span class="strong">${L('身分證字號','ID number')}</span><span class="slots">${slots}</span><span class="body">${L('部分字元會隱藏','Middle digits are hidden')}</span></div>
    <div class="kb">${row('ABCDEFGHIJKLM')}${row('NOPQRSTUVWXYZ')}
      <div class="r">${'1234567890'.split('').map(c=>`<button class="key title" data-act="key:${c}">${c}</button>`).join('')}<button class="key wide title" data-act="del">${ico('back',33)}${L('刪除','Delete')}</button></div></div>
    <div class="flex-1 min-h-0"></div>
    <div class="row between">${btn('go:home',L('返回首頁','Back to Start'),0,'back')}<span class="body muted">${L('原型試用：A123456789','Prototype demo: A123456789')}</span>${btn('submit',L('送出報到','Check In'),1,'next')}</div></div>`;
 },
 checked(){return R.done(L('報到完成','Checked in'),L('失業給付（第 2 次認定）','2nd Recertification'))},
 sub(){
  const s=SV[S.svc];
  return `<div class="body-area">
    <div><div class="body">${L(s.tzh||s.zh,s.ten||s.en)}　›</div><div class="display">${L('請選擇辦理項目','What do you need today?')}</div></div>
    <div class="items">${s.items.map((it,i)=>`<button class="item" data-act="item:${i}"><div><div class="title">${L(it[0],it[1])}</div><div class="body">${it[3]?L(it[4],it[5]):(it[4]?L(it[4],it[5])+'・':'')+waitTxt(it[2])}</div></div>${ico('next',44)}</button>`).join('')}</div>
    <div class="flex-1 min-h-0"></div>
    <div class="row">${btn('go:home',L('返回上一頁','Back'),0,'back')}</div></div>`;
 },
 sub3(){
  const s=SV[S.svc].items.some(x=>x[3])?SV[S.svc]:{...SV.proj,items:CTR.hc.proj.items},p=s.items[S.sub2]||s.items[0],L3=p[3]||[];
  return `<div class="body-area">
    <div><div class="body">${L(s.tzh||s.zh,s.ten||s.en)}　›　${L(p[0],p[1])}　›</div><div class="row between items-baseline"><div class="display">${L('請選擇申請項目','Choose a program')}</div><span class="title">${waitTxt(s.wait)}</span></div></div>
    <div class="items3">${L3.map((it,i)=>`<button class="item" data-act="item3:${i}"><div class="title">${L(it[0],it[1])}</div></button>`).join('')}</div>
    <div class="row gap-6">${btn('go:sub',L('返回上一層','Back'),0,'back')}${btn('go:home',L('返回首頁','Back to Start'))}</div></div>`;
 },
 done(pill,name){
  const s=SV[S.svc],it=curIt();
  const m=(a,b)=>`<div class="metric"><span class="body">${a}</span><span class="title">${b}</span></div>`;
  return `<div class="body-area pt-8 pb-12">
    <div class="done">
      <span class="pill strong gap-3">${ico('check',32)}${pill||L('取號完成','Ticket issued')}</span>
      <div class="num">${tno()}</div>
      <div class="display">${name||(ctr().direct.includes(S.svc)?L(s.zh,s.en):S.it3!=null&&it[3]&&it[3][S.it3]?L(it[3][S.it3][0],it[3][S.it3][1]):L(it[0],it[1]))}</div>
      <div class="metrics">${m(L('前方等候','Ahead of you'),L(`${it[2]} 人`,`${it[2]}`))}${m(L('辦理樓層','Floor'),s.floor)}</div>
      <div class="row gap-4.5">${ico('down',56)}<span class="title">${L('請從下方出票口取走號碼單','Take your ticket from the slot below')}</span></div>
    </div>
    <div class="row justify-center gap-7"><span class="body" id="cd">${L(`${S.count} 秒後返回首頁`,`Returning to start in ${S.count} s`)}</span>${btn('go:home',L('立即返回','Back Now'))}</div></div>`;
 }
};
function tno(){return S.no||SV[S.svc].pre+'127'}
/* ───────── 取號之後：電子看板、手機、櫃臺端、民眾端螢幕 ───────── */
const PHASES=[['wait','等候中'],['near','剩三位輪到'],['call','叫號'],['missed','過號'],['back','回來報到'],['serve','開始服務'],['xfer','轉案'],['profile','民眾資料'],['ocr','文件拍攝'],['push','推送文件'],['agree','同意一簽多頁'],['sign','民眾簽名'],['signed','簽名完成'],['close','結案登錄'],['end','完成']];
/* 取號之前的階段：服務人員在後台協助預約、產生預約單，民眾用手機掃預約單報到。不放進 PHASES，避免影響其他裝置的階段順序 */
const PRE=[['book','協助預約','counter'],['booked','產生預約單','counter'],['appt','手機報到','phone']];
const isPre=p=>PRE.some(x=>x[0]===p),preDev=p=>(PRE.find(x=>x[0]===p)||[])[2];
const DEVS=[['kiosk','取號機'],['board','電子看板'],['phone','手機進度'],['counter','櫃臺端'],['citizen','民眾端螢幕'],['desk','接待臺'],['admin','主管端']];
const DEVN=Object.fromEntries(DEVS);
const af=()=>{let a=(S.persona&&S.persona.af)||null;if(a&&S.leg&&a.then)a=a.then;return a||{}};
const hasOcr=()=>S.persona?!!af().ocr:true;
const signDocs=()=>SV[S.svc].sign||[];
const hasSign=()=>(S.persona?!!af().sign:true)&&signDocs().length>0;
const cn=()=>SV[S.svc].cn;
const cLabel=()=>cn()?L(`${cn()} 號櫃臺`,`Counter ${cn()}`):L('服務台','Help Desk');
const svcName=()=>L(SV[S.svc].tzh||SV[S.svc].zh,SV[S.svc].ten||SV[S.svc].en);
const itemName=()=>{const it=curIt();return L(it[0],it[1])};
const ahead=()=>S.phase==='near'?3:curIt()[2];
const mask=()=>af().mask||'陳○玲';
const pi=p=>PHASES.findIndex(x=>x[0]===p);
const clock=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return [S.lang==='en'?`${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())}`:`${d.getFullYear()-1911}/${p(d.getMonth()+1)}/${p(d.getDate())}`,`${p(d.getHours())}:${p(d.getMinutes())}`]};
const DEV={};
/* 電子看板輪播廣告：圖檔取自桃竹苗分署官網最新消息。換廣告只要改這份清單：[檔名, 中文說明, 英文說明, 寬, 高] */
const ADS=[['ad-hsinchu-tech-job-fair.webp','新竹就業中心 1/15 半導體與科技產業現場徵才','Hsinchu job fair, Jan 15',778,1100],
 ['ad-silver-winter-puzzle.webp','銀髮中心 12/19 銀色計畫：冬日解謎任務','Senior talent center event, Dec 19',1100,1100],
 ['ad-silver-retail-recruit.webp','展售人才招募中：職場體驗徵才活動','Retail staff wanted: workplace trial',777,1100],
 ['ad-startup-market.webp','微光市集・創業分享會 12/19','Startup market and sharing day, Dec 19',778,1100],
 ['ad-labor-shortage-incentive.webp','專案缺工就業獎勵','Job incentive',700,583]];
const adSrc=n=>'./images/ads/'+n;
let adI=0;
setInterval(()=>{adI=(adI+1)%ADS.length;document.querySelectorAll('.bd .ad').forEach(ad=>{ad.querySelectorAll('.sl').forEach((e,k)=>e.classList.toggle('on',k===adI));ad.querySelectorAll('.pips b').forEach((e,k)=>e.classList.toggle('on',k===adI))})},5000);

/* 電子看板動態（整張卡片移動）：
   ・叫號：新卡片整張從上方推入；原本最上面的大卡往下移並縮成一般卡片，其餘卡片跟著被往下推，最底下那張被推出畫面（號碼仍有效，上方有人離開時會補回來）
   ・到櫃臺開始服務：該卡片向右滑出，下方卡片往上遞補，最上面那張放大成黃底大卡
   ・同一櫃臺叫了下一號：前一號原地淡出
   畫面在動態途中被重繪時，會從同一個時間點接續播放，不會中斷 */
let bdPrev=null,bdAnim=null;
function bdMotion(){
 const calls=stage.querySelector('.bd .calls');if(!calls)return;
 const els=[...calls.children];
 const cur=els.map(e=>{const n=e.querySelector('.num,.display'),cs=getComputedStyle(e);
  return {k:n.textContent,top:e.offsetTop,h:e.offsetHeight,fs:getComputedStyle(n).fontSize,bg:cs.backgroundColor,bc:cs.borderTopColor,html:e.outerHTML}});
 cur.fl=SV[S.svc].floor;
 els.forEach((e,i)=>{e.style.flex='none';e.style.height=cur[i].h+'px'}); /* 固定高度，動態途中版面才不會互相擠壓 */
 const prev=bdPrev;bdPrev=cur;
 if(!prev||prev.fl!==cur.fl||!cur.length||!prev.length){bdAnim=null;return}
 if(!els[0].animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const now=performance.now();
 if(prev.map(p=>p.k).join()!==cur.map(c=>c.k).join())bdAnim={t:now,prev,push:S.phase==='call'&&!prev.some(p=>p.k===cur[0].k)};
 else if(!bdAnim||now-bdAnim.t>900)return;
 bdPlay(calls,els,bdAnim.prev,cur,now-bdAnim.t,bdAnim.push);
}
function bdPlay(calls,els,prev,cur,at,push){
 const D=560,G=20,ease='cubic-bezier(.3,.7,.2,1)';
 const ck=cur.map(c=>c.k),gone=prev.filter(p=>!ck.includes(p.k)),wait=!push&&gone.length?240:0;
 const run=(el,frames,o)=>{const a=el.animate(frames,{duration:D,easing:ease,fill:'both',...o});if(at>16)a.currentTime=at;return a};
 els.forEach((e,i)=>{const c=cur[i],p=prev.find(x=>x.k===c.k);
  if(!p){run(e,push&&i===0?[{transform:`translateY(${-(c.h+G)}px)`},{transform:'none'}]:[{transform:`translateY(${c.h+G}px)`,opacity:0},{transform:'none',opacity:1}],{delay:push?0:wait});return}
  if(p.top===c.top&&p.h===c.h)return;
  run(e,[{transform:`translateY(${p.top-c.top}px)`,height:p.h+'px',marginBottom:(c.h-p.h)+'px',backgroundColor:p.bg,borderColor:p.bc},
         {transform:'none',height:c.h+'px',marginBottom:'0px',backgroundColor:c.bg,borderColor:c.bc}],{delay:wait});
  if(p.fs!==c.fs)run(e.querySelector('.num,.display'),[{fontSize:p.fs},{fontSize:c.fs}],{delay:wait});});
 gone.forEach(p=>{const t=document.createElement('template');t.innerHTML=p.html;const g=t.content.firstElementChild;
  g.style.cssText+=`;position:absolute;left:0;right:0;top:${p.top}px;height:${p.h}px;z-index:0`;calls.appendChild(g);
  const off=push&&p===prev[prev.length-1]&&prev.length>=cur.length; /* 最底下那張被推出畫面 */
  (off?run(g,[{transform:'none'},{transform:`translateY(${p.h+G}px)`}],{})
   :push?run(g,[{opacity:1},{opacity:0}],{duration:180,easing:'linear'})
   :run(g,[{transform:'none',opacity:1},{transform:'translateX(108%)',opacity:0}],{duration:380,easing:'ease-in'})).onfinish=()=>g.remove();});
}

DEV.board=()=>{const [dt,tm]=clock();const called=S.phase==='call'; /* 到櫃臺開始服務後，號碼就從看板移除 */
 /* 每層樓一面看板，只顯示該樓層櫃臺的叫號；看的是哪一層，跟著目前角色辦理的樓層走（櫃臺與號碼為示意值） */
 const fl=SV[S.svc].floor||'1F';
 const others=fl==='2F'?[['C012',L('職業訓練','Job Training'),10],['E008',L('移工業務','Migrant Workers'),3],['D031',L('雇主徵才','Employers'),5],['C011',L('職業訓練','Job Training'),1]]
  :[['A045',L('失業給付','Unemployment'),6],['B126',L('求職登記','Job Seeking'),3],['A044',L('失業給付','Unemployment'),4],['B125',L('求職登記','Job Seeking'),1]];
 const stay=others.filter(o=>o[2]!==cn()); /* 同一櫃臺叫了新號，前一號就不再顯示 */
 const list=called?[[tno(),svcName(),cn()],...stay]:pi(S.phase)>pi('call')?stay:others;
 const top=list[0];
 const rest=list.slice(1,4); /* 看板最多四張，超過的被推出畫面 */
 const cl=n=>n?L(`${n} 號櫃臺`,`Counter ${n}`):L('服務台','Help Desk');
 return `<div class="bd">
  <div class="row between"><div class="row gap-8">${brand()}<span class="body">${L(`${fl} 叫號服務`,`${fl} Now Serving`)}</span></div><div class="row gap-6 items-baseline"><span class="body">${dt}</span><span class="title">${tm}</span></div></div>
  <div class="cols"><div class="ad">${ADS.map((a,k)=>`<div class="sl ${k===adI?'on':''}"><img class="ad-fill" src="${adSrc(a[0])}" alt="" width="${a[3]}" height="${a[4]}"><img src="${adSrc(a[0])}" alt="${L(a[1],a[2])}" width="${a[3]}" height="${a[4]}"></div>`).join('')}<span class="tag body">${L('廣告','Ad')}</span><div class="pips">${ADS.map((a,k)=>`<b class="${k===adI?'on':''}"></b>`).join('')}</div></div>
  <div class="calls"><div class="now"><span class="num">${top[0]}</span><div class="to"><span class="strong">${top[1]}</span><span class="title">${cl(top[2])}</span></div></div>
  ${rest.map(o=>`<div class="rowc"><span class="display">${o[0]}</span><div class="to"><span class="strong">${o[1]}</span><span class="title">${cl(o[2])}</span></div></div>`).join('')}</div></div>
  <div class="mq"><span class="chip y strong">${L('公告','Notice')}</span><span class="body">${L('本週六上午 9 點於 1 樓舉辦現場徵才活動｜辦理失業給付請攜帶身分證與存摺','Job fair this Saturday 9 am on 1F | Bring your ID card and passbook')}</span></div></div>`};

DEV.phone=()=>{const p=S.phase,i=pi(p),no=tno(),fl=SV[S.svc].floor;
 const top=`<div class="row between">${brand(L('竹北就業中心','Zhubei Center'),L('桃竹苗分署','THM Branch'))}<span class="chip s strong">${isPre(p)?L('預約報到','Check-in'):L('進度查詢','My turn')}</span></div>`;
 if(isPre(p)){const bs=SV.cash,bi=bs.items[1],d=new Date(),day=L(`${d.getMonth()+1}/${d.getDate()}（${'日一二三四五六'[d.getDay()]}）`,`${d.getMonth()+1}/${d.getDate()} ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]}`),docs=L(bs.docs,'ID card, passbook, proof of separation');
  return `<div class="ph"><div class="pad">${top}<div class="display"><span class="light">${L('您的預約','Your appointment')}</span><br>${L('今天 10:30','Today 10:30')}</div>
   <div class="tcard"><span class="strong">${L(bs.zh,bs.en)}｜${L(bi[0],bi[1])}</span><div class="num">${S.no||'A128'}</div><div class="kv"><span class="body">${L('預約時段','Time')}</span><span class="title">${day} 10:30</span></div><div class="kv"><span class="body">${L('辦理位置','Where')}</span><span class="title">${L('竹北就業中心','Zhubei Center')}・${bs.floor}</span></div></div>
   <div class="note body">${L(`到中心後請按「報到」，不用再到取號機取號。當天請帶：${docs}。`,`Tap Check in when you arrive. No kiosk ticket needed. Bring: ${docs}.`)}</div><div class="flex-1"></div><button class="pbtn strong" data-act="checkin">${L('我到中心了，報到','I am here. Check in')}</button></div></div>`}
 if(p==='call') return `<div class="ph spot"><div class="pad">${top}<div class="flex-1"></div><div class="display"><span class="light">${L('輪到','Now it is')}</span><br>${L('您了','your turn')}</div><div class="num">${no}</div><div class="title">${L('請至 ','Go to ')}${cLabel()}・${fl}</div><div class="flex-1"></div><button class="pbtn strong" data-act="ph:serve">${L('我到櫃臺了','I am at the counter')}</button></div></div>`;
 if(p==='missed') return `<div class="ph"><div class="pad">${top}<div class="flex-1"></div><div class="display"><span class="light">${L('已過號','Turn missed')}</span><br>${L('號碼保留中','Number on hold')}</div><div class="num">${no}</div><div class="title">${L('30 分鐘內有效','Valid for 30 minutes')}</div><div class="note body">${L(`不用重新取號。回到 ${fl} 後按「我回來了」，或到服務台報到，會排在目前辦理中的下一位。`,`No new ticket needed. Back on ${fl}, tap the button below or tell the help desk. You will be next.`)}</div><div class="flex-1"></div><button class="pbtn strong" data-act="ph:back">${L('我回來了','I am back')}</button></div></div>`;
 if(p==='back') return `<div class="ph"><div class="pad">${top}<div class="flex-1"></div><div class="display"><span class="light">${L('已報到','Checked in')}</span><br>${L('下一位就是您','You are next')}</div><div class="num">${no}</div><div class="title">${fl}・${cLabel()}</div><div class="note body">${L('請留在等候區，留意看板與廣播。','Please stay in the waiting area and watch the board.')}</div><div class="flex-1"></div></div></div>`;
 const head=i<=0?[L('前面還有','Ahead of you'),L(`${ahead()} 位`,`${ahead()} people`)]:p==='near'?[L('再 3 位','3 more'),L('就輪到您','then you')]:p==='end'?[L('服務完成','All done'),L('謝謝您','Thank you')]:[L('服務進行中','In service'),cLabel()];
 const note=i<=0?L('輪到前 3 位時會提醒您，可以先到附近坐著等。','We will alert you when 3 people are left.'):p==='near'?L(`請回到 ${fl} 等候區，留意電子看板。`,`Please return to the ${fl} waiting area.`):p==='end'?L(`今天辦理：${svcName()}｜${itemName()}`,`Today: ${svcName()} | ${itemName()}`):L('辦理中，這個頁面可以關閉。','You can close this page.');
 return `<div class="ph"><div class="pad">${top}<div class="display"><span class="light">${head[0]}</span><br>${head[1]}</div>
  <div class="tcard"><div class="row between"><span class="strong">${svcName()}｜${itemName()}</span>${i<=1?'<span class="dot spin"></span>':''}</div><div class="num">${no}</div>
   <div class="kv"><span class="body">${L('前方等候','Ahead')}</span><span class="title">${i<=1?L(`${ahead()} 人`,`${ahead()}`):'0'}</span></div>
   <div class="kv"><span class="body">${L('辦理位置','Where')}</span><span class="title">${fl}・${cLabel()}</span></div></div>
  <div class="note body">${note}</div></div>
  <div class="island ${p==='near'?'spot':''}"><span class="row gap-2.5"><span class="dot"></span><span class="strong">${no}</span></span><span class="strong">${i<=1?L(`前方 ${ahead()} 位`,`${ahead()} ahead`):p==='end'?L('已完成','Done'):L('服務中','In service')}</span></div></div>`};

DEV.citizen=()=>{const p=S.phase,i=pi(p),[dt,tm]=clock(),docs=signDocs();
 const here=(p==='call'||i>=pi('serve'))&&p!=='end';
 const side=`<div class="side">${brand()}<div><div class="num leading-none">${cn()?String(cn()).padStart(2,'0'):'S'}</div><div class="title light">${cn()?L('號櫃臺','Counter'):L('服務台','Help Desk')}</div></div><hr>
  <div><div class="body">${L('服務人員','Your officer')}</div><div class="display">王小明</div><div class="body">${L('就業服務員','Employment officer')}</div></div><hr>
  <div><div class="body mb-3">${L('目前服務號碼','Now serving')}</div><div class="mynum"><div class="display">${here?tno():'— —'}</div><div class="body">${here?svcName()+'｜'+itemName():L('請等候叫號','Please wait')}</div></div></div>
  <div class="flex-1"></div>${i>=pi('serve')&&here&&S.rec?`<div class="chip w strong self-start"><span class="dot bg-alert"></span>${L('本次服務錄音中','This session is recorded')}</div>`:''}</div>`;
 let c;
 if(!here) c=p==='end'?`<div class="flex-1"></div><div class="row gap-6"><span class="mark">${ico('check',48)}</span><div class="display">${L('服務完成，謝謝您','All done. Thank you.')}</div></div><div class="title light">${L('請記得帶走您的證件與隨身物品。','Please take your ID and belongings.')}</div><div class="flex-1"></div>`
  :`<div class="display"><span class="light">${L('歡迎光臨','Welcome')}</span><br>${L('請等候叫號','Please wait to be called')}</div><div class="paper border-0 bg-sunken justify-end"><span class="chip strong self-start">${L('輪播廣告','Rotating notice')}</span><div class="title">${L('專案缺工就業獎勵','Job incentive')}</div></div>`;
 else if(p==='call') c=`<div class="flex-1"></div><div class="display"><span class="light">${tno()}</span><br>${L('請就座','Please take a seat')}</div><div class="title light">${SV[S.svc].docs?L(`請準備：${SV[S.svc].docs}`,'Please have your documents ready.'):L('就服員馬上為您服務。','Your officer will be right with you.')}</div><div class="flex-1"></div>`;
 else if(['agree','sign','signed'].includes(p)&&docs.length){const done=p==='signed',ag=p!=='agree',one=!S.multi&&ag,sk=Math.min(S.sk,docs.length-1);
  /* 畫面投射：民眾端直接顯示櫃臺端的「本次簽署文件」與文件內容（投射畫面不計入民眾端字級檢核） */
  c=`<div class="display leading-[1.2]">${done?L('簽名完成，謝謝您','Signed. Thank you.'):one?L(`第 ${sk+1}／${docs.length} 份，請在簽名板簽名`,`Doc ${sk+1} of ${docs.length}: sign on the pad`):ag?L('請在簽名板簽名','Sign on the pad'):L('請檢視文件內容','Review the documents')}</div>
  <div data-thumb class="proj"><div class="ct" data-proj><div class="pg">${signLR(p).replace(/ data-act=/g,' data-x=')}</div></div></div>
  <div class="row between"><span class="row gap-4"><span class="tick ${ag&&S.multi?'':'off'}">${ag&&S.multi?ico('check',22):''}</span><span class="strong">${!S.multi&&ag?L('未同意一簽多頁，改為逐份簽署','One signature per document'):L(`我同意以同一簽名套用至上列 ${docs.length} 份文件`,`I agree to use one signature for all ${docs.length} documents`)}</span></span><span class="body">${done?L('簽名已送出，承辦人會為您完成後續作業','Your signature has been sent.'):!S.multi&&ag?L('每份文件都在簽名板簽一次','Sign each document on the pad'):ag?L('簽錯了可在簽名板按「清除」重簽','To redo it, press Clear on the pad'):L('同意後由承辦人協助勾選','Your officer will tick this once you agree')}</span></div>`}
 else{const idx={serve:0,xfer:0,profile:0,ocr:1,push:2,agree:2,sign:2,signed:2,close:3}[p];
  const stp=[L('確認身分','Confirm identity'),L('拍攝文件','Scan documents'),L('簽署文件','Sign documents'),L('登錄結案','Wrap up')];
  c=`<div class="display"><span class="light">${L('服務進行中','In service')}</span><br>${itemName()}</div><div class="flex flex-col gap-4">${stp.map((t,k)=>`<div class="doc1 ${k===idx?'cur':''}"><span class="tick ${k<idx?'':'off'}">${k<idx?ico('check',22):''}</span><span class="title">${t}</span></div>`).join('')}</div>`}
 return `<div class="cz">${side}<div class="main"><div class="cont">${c}</div><div class="foot"><span class="row gap-5"><span class="chip y strong">${L('公告','Notice')}</span><span class="body">${L('本中心服務時間 08:00–17:00','Open 08:00–17:00')}</span></span><span class="body">${dt}　${tm}</span></div></div></div>`};

const cTop=tab=>`<div class="top"><div class="row">${brand()}
 <div class="tabs">${[['serve','叫號'],['profile','民眾資料'],['ocr','文件拍攝'],['sign','電子簽章'],['book','預約']].map(([p,t])=>`<button class="tab strong ${tab===p?'on':''}" data-act="${p==='profile'?'pp:open':'ph:'+p}">${t}</button>`).join('')}</div></div>
 <div class="row gap-4.5"><span class="chip s strong">${cn()?cn()+' 號櫃臺':'服務台'}・${SV[S.svc].floor}</span><span class="row body gap-2"><span class="dot bg-ok"></span>連線正常</span><span><span class="strong">王小明</span><br><span class="body muted">就業服務員</span></span><button class="cb strong">登出</button></div></div>`;
const cStrip=()=>{const i=pi(S.phase),st=[['profile','身分'],['ocr','文件'],['push','簽署'],['close','登錄']];
 const cur=p=>pi(p)===i||(p==='push'&&['agree','sign','signed'].includes(S.phase));
 return `<div class="strip"><span class="row gap-4"><span class="chip strong bg-success"><span class="dot bg-white"></span>服務中</span><span class="title text-spot">${tno()}</span><span class="body">${SV[S.svc].tzh||SV[S.svc].zh}｜${curIt()[0]}・${bp()?bp()[0]+' '+bp()[1]:'尚未指定民眾'}</span>${recChip()}</span>
 <span class="row gap-2">${st.map(([p,t])=>`<span class="chip strong ${cur(p)?'w':''} ${cur(p)?'':pi(p)<i?'bg-success':'bg-muted'}">${pi(p)<i&&!cur(p)?'✓ ':''}${t}</span>`).join('<span class="body">›</span>')}<button class="cb y strong ml-3" data-act="ph:close">完成服務</button></span></div>`};

/* 轉案：查詢號碼→檢視櫃臺狀態→選擇目標櫃臺→確認轉案。號碼不變，只換櫃臺與樓層；不印轉案單 */
const xferThen=()=>{const t=S.persona&&S.persona.af&&S.persona.af.then;return t&&!S.leg?t:null};
const xferTo=()=>{const t=xferThen();return t?t.svc:(S.svc==='train'?'job':'train')};
/* 櫃臺一覽（示意值）：[櫃臺號, 業務, 目前狀態]；狀態空字串＝可叫號，其餘為服務中的號碼、pause、off */
const XC=[[1,'cash','A044'],[2,'job','B126'],[3,'job',''],[4,'cash','pause'],[5,'cash','A045'],[6,'train','C012'],[7,'train',''],[8,'biz','pause'],[9,'people','E008'],[10,'people','off']];
function xferModal(){const to=xferTo(),ts=SV[to],th=xferThen(),ti=th?th.item:0,src=SV[S.svc];
 const tile=([n,k,v])=>{const on=n===ts.cn,st=v==='pause'?'pause':v==='off'?'off':v?'':'free';
  return `<div class="xt ${st}${on?' on':''}"><div class="row between"><span class="strong">${n} 號</span>${on?'<span class="strong pick">✓ 已選擇</span>':''}</div><span class="title">${st==='pause'?'∥ 暫停':st==='off'?'⊘ 離線':st==='free'?'○ 可叫號':v}</span><span class="body">${SV[k].zh}</span></div>`};
 const fl=f=>`<span class="strong">${f==='1F'?'一樓':'二樓'}</span><div class="xg">${XC.filter(c=>SV[c[1]].floor===f).map(tile).join('')}</div>`;
 const lg=(c,t)=>`<span class="row gap-2"><i class="sw ${c}"></i>${t}</span>`;
 return `<div class="modal"><div class="dlg">
  <div class="row between"><span class="row gap-4"><span class="title">轉案</span><span class="row gap-1.5"><span class="chip s strong">一樓</span><span class="chip s strong">二樓</span><span class="chip strong">全部</span></span></span><span class="body muted">選擇要轉往的櫃臺</span></div>
  <div class="row gap-6 items-stretch">
   <div class="col flex-1 gap-3">${fl('1F')}${fl('2F')}<div class="row body gap-5 mt-1">${lg('','服務中')}${lg('free','可叫號')}${lg('pause','暫停')}${lg('off','離線')}</div></div>
   <div class="xs"><span class="strong">轉案內容</span>
    <div class="wc"><span class="body muted">目前</span><span class="title">${tno()}　${mask()}</span><span class="body">${cn()?cn()+' 號櫃臺':'服務台'}・${src.floor}｜${src.tzh||src.zh}</span></div>
    <div class="wc"><span class="body muted">轉往</span><span class="title">${ts.cn} 號櫃臺・${ts.floor}</span><span class="body">${ts.zh}・等候 ${ts.wait} 人</span><span class="row gap-1.5 flex-wrap mt-1.5">${ts.items.map((it,k)=>`<span class="chip strong ${k===ti?'y':'s'}">${it[0]}</span>`).join('')}</span></div>
    <span class="body">號碼不變，民眾不用重新取號；看板、語音廣播、櫃臺 LED 與手機進度頁同步更新。</span>
    <div class="flex-1"></div><button class="cb y big title" data-act="transfer">確認轉案</button><button class="cb strong" data-act="ph:serve">取消</button></div></div></div></div>`}

/* 民眾端畫面縮圖：櫃臺端推送文件、代勾選同意、等待簽名時，讓就服員看到民眾端現在的畫面（縮圖不計入字級檢核） */
function czThumb(ph){const keep=S.phase;S.phase=ph;let h=DEV.citizen();S.phase=keep;h=h.replace(/ data-act=/g,' data-x=');
 return `<div data-thumb class="flex flex-col gap-1.5"><span class="body muted">民眾端畫面</span><div class="thumb"><div>${h}</div></div></div>`}
/* 失業給付申請書：欄位參照「就業保險失業（再）認定、失業給付申請書及給付收據」（115.06 範例）的申請人欄；值為示意（已遮罩） */
const UIF='失業給付申請書';
/* 簽署文件不隱碼：顯示完整的示意資料（姓名由角色的遮罩名稱補字而來） */
const fullName=()=>{const m=mask();return /[A-Z]/.test(m)?m.replace('○','THI'):m.replace('○','志')};
const U={id:'A123456789',dob:'80 年 1 月 1 日',phone:'0912-345-678',addr:'新竹縣竹北市光明六路 16 號',co:'竹科精密股份有限公司',ins:'01000100',bank:'臺灣銀行 竹北分行',acct:'12345678901234'};
const UIF_SEC=()=>[
 ['申請人',[['姓名',fullName()],['身分證統一編號',U.id],['出生日期',U.dob],['離職日期','115 年 12 月 1 日'],['通訊地址',U.addr,2],['行動電話',U.phone],['求職登記日期','115 年 12 月 18 日']]],
 ['離職與給付',[['離職單位名稱',U.co],['保險證號',U.ins],['原工作所在地','新竹縣'],['希望工作地點','新竹縣'],['失業期間月工作收入','0 元'],['申請失業給付起日','116 年 1 月 1 日'],['其他就業促進津貼','無'],['其他社會福利津貼','無']]],
 ['給付方式',[['',`匯入金融機構存簿帳戶・${U.bank}・帳號 ${U.acct}`,4]]],
 ['受扶養眷屬',[['眷屬 1',`${fullName().slice(0,1)}志強・A135792468・未成年子女・無工作收入`,2],['眷屬 2','鄭春嬌・A234567890・父母・無工作收入',2]]],
 ['在學子女生活扶助金',[['','提供申請資訊：□ 同意　□ 不同意（不影響失業認定及給付權益）',4]]]];
/* 民眾端只放主要欄位，順序同申請書 */
const UIF_CZ=[['姓名',()=>fullName()],['身分證字號',()=>U.id],['離職日期',()=>'115 年 12 月 1 日'],['行動電話',()=>U.phone],['申請給付起日',()=>'116 年 1 月 1 日',2],['給付方式',()=>`匯入金融機構帳戶・${U.bank}・${U.acct}`,2],['受扶養眷屬',()=>`2 人：${fullName().slice(0,1)}志強（子女）、鄭春嬌（父母）`,2],['在學子女扶助金資訊（請告知承辦人）',()=>'□ 同意　□ 不同意',2]];
/* 民眾端文件預覽：失業給付申請書顯示主要欄位，其他文件顯示姓名、身分證、地址 */
function czFields(doc){if(doc!==UIF)return `<div class="fld body"><span>${L('姓名','Name')}</span><span>${fullName()}</span></div><div class="fld body"><span>${L('身分證字號','ID number')}</span><span>${U.id}</span></div><div class="fld body"><span>${L('通訊地址','Address')}</span><span>${U.addr}</span></div>`;
 return `<div class="grid grid-cols-2 gap-y-2.5 gap-x-6">${UIF_CZ.map(([k,v,w])=>`<div class="fld body ${w?'col-span-full':''}"><span class="${w?'w-auto':'w-37.5'}">${k}</span><span>${v()}</span></div>`).join('')}</div>`}
/* 櫃臺端文件預覽：依申請書分區（申請人／離職與給付／給付方式／受扶養眷屬／在學子女生活扶助金），左欄是區塊名稱 */
function ctFields(doc,inp){if(doc!==UIF)return `<div class="g2">${inp('姓名',fullName())}${inp('身分證字號',U.id)}</div>${inp('通訊地址',U.addr)}`;
 return `<div class="flex flex-col">${UIF_SEC().map(([h,fs],n)=>`<div class="row gap-4 ${fs[0][0]?'items-start':''} py-2.5 px-0 ${n?'border-t border-line':''}"><span class="strong w-30 flex-none pt-0.5">${h}</span><div class="flex-1 min-w-0 grid grid-cols-4 gap-y-2 gap-x-3.5">${fs.map(([l,v,w])=>`<div class="${w===4?'col-span-4':w?'col-span-2':''}">${l?inp(l,v):`<div class="inp body">${v}</div>`}</div>`).join('')}</div></div>`).join('')}</div>`}
/* 文件拍攝：依業務帶出應備書件清單（失業給付依申請書「申請應備書件」），逐項拍攝、核對 OCR 欄位、帶入申請書
   狀態：todo 未拍攝／check 待核對／ok 已確認／skip 本次免附；f＝辨識欄位，第三格 1＝辨識信心低、需逐欄確認 */
const OCR_DOCS=svc=>[
 {n:'身分證',side:'正反面',req:'必備',to:'申請人欄',f:[['姓名',mask()],['身分證字號','A12••••789'],['出生日期','民國 ○○ 年 ○ 月 ○ 日'],['戶籍地址','新竹縣竹北市光明六路 ○○ 號',1]]},
 {n:'離職證明單',req:'必備',to:'離職單位、離職日期',f:[['離職單位名稱','竹科精密股份有限公司'],['保險證號','••••••00'],['離職日期','115 年 12 月 1 日'],['離職原因','經營不善，非自願離職',1]]},
 {n:'健保卡',req:'第二證件・擇一',to:'身分核對',f:[['姓名',mask()],['身分證字號','A12••••789'],['出生日期','民國 ○○ 年 ○ 月 ○ 日']]},
 {n:'駕照',req:'第二證件・擇一',to:'身分核對',f:[['姓名',mask()],['身分證字號','A12••••789'],['出生日期','民國 ○○ 年 ○ 月 ○ 日'],['住址','新竹縣竹北市光明六路 ○○ 號',1]]}];
function ocInit(){const d=OCR_DOCS(S.svc);S.ocs=d.map((x,k)=>k===0?'ok':k===1?'check':x.req==='身障者適用'||x.n==='駕照'?'skip':'todo');S.oc=Math.min(1,d.length-1)}
function ocAct(v,k){const d=OCR_DOCS(S.svc);if(!S.ocs)ocInit();
 if(v==='sel')S.oc=+k;
 else if(v==='shot')S.ocs[S.oc]=d[S.oc].f.length?'check':'ok';
 else if(v==='skip')S.ocs[S.oc]=S.ocs[S.oc]==='skip'?'todo':'skip';
 else if(v==='ok'){S.ocs[S.oc]='ok';const n=S.ocs.findIndex(s=>s==='todo'||s==='check');if(n>=0)S.oc=n}}
/* 拍攝影像：A4 掃描範圍模擬；證件、存摺放在 A4 掃描面左上，辨識欄位以框線標示（黃框＝信心低） */
function a4Sim(cur,st){
 const box=f=>`<b class="${st==='check'&&f[2]?'lo':''}">${f[1]}</b>`,bars=n=>Array.from({length:n},(_,i)=>`<i data-w="${[92,84,96,70,88,60][i%6]}"></i>`).join('');
 const CT={'身分證':'中華民國國民身分證','健保卡':'全民健康保險卡','駕照':'中華民國駕駛執照','存摺封面':'臺灣銀行 存摺'},card=!!CT[cur.n];
 let inner;
 if(card) return `<div class="idcd ${cur.n==='身分證'?'':cur.n==='健保卡'?'nh':'dl'}" data-thumb><div class="a4t">${CT[cur.n]}</div>${cur.f.map(f=>`<div class="a4r"><span>${f[0]}</span>${box(f)}</div>`).join('')}<div class="idph"></div></div>`;
 else if(cur.f.length) inner=`<div class="a4h">${cur.n}</div>${bars(2)}${cur.f.map(f=>`<div class="a4r"><span>${f[0]}</span>${box(f)}</div>`).join('')}${bars(5)}<div class="a4s">公司印章</div>`;
 else inner=`<div class="a4h">${cur.n}</div>${bars(3)}<div class="a4p"></div>${bars(6)}<div class="a4e">只存影像</div>`;
 return `<div class="a4" data-thumb>${inner}</div>`}
function ocBody(afterDocs){const d=OCR_DOCS(S.svc);if(!S.ocs||S.ocs.length!==d.length)ocInit();const k=Math.min(S.oc,d.length-1),cur=d[k],st=S.ocs[k];
 const need=d.map((x,i)=>i).filter(i=>d[i].req==='必備'),okN=need.filter(i=>S.ocs[i]==='ok').length,all=okN===need.length;
 const chip={todo:['未拍攝','w'],check:['待核對','y'],ok:['✓ 已確認','s'],skip:['本次免附','s']};
 const list=d.map((x,i)=>`<div class="row between ${i===k?'':''} bg-white rounded-xl py-2 px-3.5 gap-2.5 ${i===k?'inset-ring-2 inset-ring-spot':''}" data-act="oc:sel" data-k="${i}"><div class="col gap-0.5"><span class="strong">${x.n}</span><span class="body muted">${x.req}${x.side?'・'+x.side:''}</span></div><span class="chip strong ${chip[S.ocs[i]][1]}">${chip[S.ocs[i]][0]}</span></div>`).join('');
 const left=`<div class="col card2 s w-85 gap-2"><span class="row gap-3 items-baseline"><span class="title">應備文件</span><span class="body muted">必備 ${okN}／${need.length}</span></span>${list}<button class="cb strong">＋ 加拍其他文件</button><div class="flex-1"></div><button class="cb ${all?'y':''} big title" data-act="ph:${afterDocs}">完成拍攝，下一步</button></div>`;
 const img=st==='todo'?`<div class="col items-center gap-2.5 text-white"><span class="title">請將「${cur.n}」${cur.side?'正面':''}放在拍攝器上</span><span class="body">對齊框線後按「拍攝」</span></div>`
  :st==='skip'?`<div class="col items-center gap-2.5 text-white"><span class="title">本次免附</span><span class="body">${cur.req}；不符合時不用拍攝</span></div>`
  :a4Sim(cur,st);
 const mid=`<div class="col card2 flex-[1.3]"><div class="row between"><span class="row gap-3 items-baseline"><span class="title">${cur.n}</span><span class="body muted">${cur.req}${cur.side?'・拍完正面會提示翻面':''}</span></span><button class="cb strong">查詢已存文件</button></div><div class="cam">${img}</div>
  <div class="row between"><span class="row gap-1.5"><span class="chip strong">彩色</span><span class="chip s strong">灰階</span><span class="chip s strong">黑白</span></span><span class="row gap-2.5">${cur.req!=='必備'?`<button class="cb strong" data-act="oc:skip">${st==='skip'?'改為需要拍攝':'本次免附'}</button>`:''}${st==='todo'?'<button class="cb k strong" data-act="oc:shot">拍攝</button>':st==='skip'?'':'<button class="cb strong" data-act="oc:shot">重新拍攝</button>'}</span></div></div>`;
 const low=cur.f.filter(f=>f[2]).length;
 const fields=cur.f.length?cur.f.map(f=>`<div class="row between inp bg-white ${st==='check'&&f[2]?'inset-ring-2 inset-ring-spot':''}"><span class="row gap-5"><span class="body muted">${f[0]}</span><span class="strong">${f[1]}</span></span><span class="${st==='check'&&f[2]?'chip y strong':'body'} ${st==='check'&&f[2]?'':'text-success'}">${st==='check'&&f[2]?'請確認':'✓ 已確認'}</span></div>`).join(''):'<span class="body muted">這份文件只存影像，不辨識欄位。</span>';
 const right=`<div class="col card2 s flex-1"><span class="row gap-3 items-baseline"><span class="title">辨識結果</span><span class="body muted">帶入：${cur.to}</span></span>${(st==='todo'||st==='skip')&&cur.f.length?'<span class="body muted">拍攝後會自動辨識欄位。</span>':fields}${st==='check'&&low?`<span class="body">黃框欄位辨識信心較低，請對照正本逐欄確認。</span>`:''}<div class="flex-1"></div>${st==='check'?'<button class="cb y big title" data-act="oc:ok">確認並帶入</button>':st==='ok'?`<span class="body text-success">✓ 已帶入${cur.to}</span>`:''}</div>`;
 return left+mid+right}
/* 民眾資料：服務中自動帶出（可編輯／查無資料時新增）＋「民眾資料」頁（查詢、檔案、編輯、新增） */
const bp=()=>S.bk==='new'?[mask(),'A12••••789','0912-•••-678']:S.bk!=null?PEOPLE()[S.bk]:null;
function stepPeople(st){if(st.d==='desk')S.rc={v:st.rv||'list',q:st.rq||0,f:st.rf||'all',per:st.rper||'d',sc:st.rsc||'all',x:st.rx||0,ok:st.rok||0};if(st.d==='admin'){S.mv=st.mv||'live';S.sos=st.sos||null;S.hx=st.hx;S.hxa=st.hxa||0;S.hf=st.hf||'all';S.hs=0;S.mr=st.mr||'todo';S.mf='1F';S.ar={sel:st.arsel||0,st:[...(st.ars||['wait','wait','ok'])],m:st.arm||null};S.sc={sel:st.scsel||null,saved:st.scsaved||0,pub:st.scpub||0,tab:0}}S.bk=st.bk!=null?st.bk:null;S.pm=st.pm||pmBase();S.view=st.view?'people':null;S.pq={sel:0,mode:'detail',tab:0,...(st.view?{from:'svc'}:{}),...(st.pq||{})}}
const pmBase=()=>S.bk!=null||S.no==='A128'?'view':'pick';
const PEOPLE=()=>[[mask(),'A12••••789','0912-•••-678','115/11/27 失業給付'],['王○明','A12••••456','0935-•••-221','115/10/03 求職登記'],['王○華','F22••••013','0920-•••-874','115/08/19 職業訓練']];
const edI=(l,v,lock)=>`<div><div class="body muted">${l}${lock?'・不可修改':''}</div><div class="inp body ${lock?'bg-neutral-fill text-muted':'bg-white inset-ring-2 inset-ring-spot'}">${v}</div></div>`;
function myToday(n){const bars=[['失業給付',2],['求職登記',1],['職業訓練',0]];
 return `<div class="card2 s gap-3"><div class="row between"><span class="strong">我的今日</span><span class="body muted">更新 10:42</span></div>
  <div class="g2 gap-2.5">${[['已服務','3 人次'],['平均處理','16 分'],['過號','1 人次'],['轉案','0 件']].map(x=>`<div class="col gap-0.5 bg-white rounded-field py-2.5 px-3.5"><span class="body muted">${x[0]}</span><span class="title">${x[1]}</span></div>`).join('')}</div>
  <span class="body muted">業務別件數</span>${bars.map(b=>`<div class="row gap-2.5 items-center"><span class="body w-24">${b[0]}</span><div class="flex-1 h-3 rounded-md bg-neutral-track"><div data-w="${b[1]/3*100}" class="h-full rounded-md bg-success"></div></div><span class="strong w-6 text-right">${b[1]}</span></div>`).join('')}
  <div class="row between"><span class="body">我負責業務的等候中</span><span class="strong">${n} 位</span></div><button class="cb strong">本週・本月統計</button></div>`}
function profileBody(nm,s,it,appt,afterDocs,inp){const m=S.pm,no=tno(),ed=m==='edit'||m==='new',B=bp()||PEOPLE()[0],noid=0;
 const ph=m==='saved'?'0933-•••-112':B[2];
 const hd=(t,chip,btn)=>`<div class="row between"><span class="row gap-3"><span class="strong">${t}</span>${chip}</span>${btn||''}</div>`;
 let basic;
 if(m==='pick') basic=`<div class="card2 gap-3.5">${hd('基本資料','<span class="chip o strong">尚未指定民眾</span>')}<span class="body">現場取號沒有身分資料。請查詢民眾並帶入本次服務，查不到再新增。</span>
   <div class="row gap-2.5"><button class="cb y strong" data-act="pq:svc">查詢民眾</button><button class="cb strong" data-act="pm:new">＋ 新增民眾資料</button></div></div>`;
 else if(m==='nf') basic=`<div class="card2 gap-3.5">${hd('基本資料','<span class="chip o strong">查無民眾資料</span>')}<span class="body">${noid?'取號時沒有輸入身分證，系統無法自動比對。請改用姓名、手機或身分證字號查詢。':'以取號時的身分證 A12••••789 比對不到資料，可能是第一次來。請先用其他資料查詢，確定沒有再新增。'}</span>
   <div class="row gap-2.5"><button class="cb y strong" data-act="pq:svc">改用其他資料查詢</button><button class="cb strong" data-act="pm:new">＋ 新增民眾資料</button></div></div>`;
 else if(m==='new') basic=`<div class="card2">${hd('新增民眾資料',`<span class="chip s strong">建立後綁定 ${no}</span>`)}<div class="g2">${edI('姓名',fullName())}<div><div class="body muted">身分證字號</div><div class="inp body row between bg-white inset-ring-2 inset-ring-spot"><span>${U.id}</span><span class="body text-success">✓ 無重複</span></div></div>${edI('出生日期',U.dob)}${edI('聯絡電話',U.phone)}</div>${edI('通訊地址',U.addr)}
   <span class="body muted">也可以先到「文件拍攝」掃描身分證，辨識結果會帶入這些欄位。</span><div class="row justify-end gap-2.5"><button class="cb strong" data-act="pm:pick">取消</button><button class="cb y strong" data-act="pm:created">建立並帶入本次服務</button></div></div>`;
 else if(m==='edit') basic=`<div class="card2">${hd('基本資料・編輯中','<span class="chip y strong">編輯中</span>')}<div class="g2">${edI('姓名',fullName())}${edI('身分證字號',U.id,1)}${edI('出生日期',U.dob)}${edI('聯絡電話','0933-456-112')}</div>${edI('通訊地址',U.addr)}
   <span class="body muted">儲存時系統記錄修改人、時間與修改欄位。身分證字號有誤需洽主管更正。</span><div class="row justify-end gap-2.5"><button class="cb strong" data-act="pm:view">取消</button><button class="cb y strong" data-act="pm:saved">儲存變更</button></div></div>`;
 else basic=`<div class="card2">${hd('基本資料',m==='created'?`<span class="chip y strong">✓ 已建立・綁定 ${no}</span>`:m==='saved'?'<span class="chip y strong">✓ 已更新聯絡電話</span>':m==='bound'?`<span class="chip y strong">✓ 已帶入本次服務・綁定 ${no}</span>`:m==='rebound'?'<span class="chip y strong">✓ 已改為正確民眾・已記錄</span>':(S.no==='A128'?'<span class="chip s strong">依預約資料自動帶出</span>':`<span class="chip s strong">已綁定 ${no}</span>`),'<span class="row gap-2.5"><button class="cb strong" data-act="pq:svc">資料不符，重新查詢</button><button class="cb strong" data-act="pm:edit">編輯</button></span>')}<div class="g2">${inp('姓名',B[0])}${inp('身分證字號',B[1])}${inp('出生日期','民國 ○○ 年 ○ 月 ○ 日')}${inp('聯絡電話',ph)}</div>${inp('通訊地址',S.bk>0?'新竹縣竹北市 ○○ 路 ○○ 號':'新竹縣竹北市光明六路 ○○ 號')}</div>`;
 const svc=ed||m==='nf'||m==='pick'?'':`<div class="card2"><span class="strong">本次服務登錄</span><div class="g2">${inp('服務項目',it[0])}${inp('個案來源',S.leg?'服務台轉案':appt?'預約':'現場取號')}</div>${inp('備註',af().memo||'（選填）')}
    <div class="row justify-end gap-2.5"><button class="cb strong" data-act="ph:ocr">文件掃描帶入資料</button><button class="cb y strong" data-act="ph:${hasOcr()?'ocr':afterDocs}">儲存，下一步</button></div></div>`;
 const first=af().first||m==='nf'||m==='pick'||m==='new'||m==='created';
 const hist=(m==='saved'?[['今天 10:41','資料異動：聯絡電話','修改：王小明・已記錄']]:m==='created'?[['今天 10:40','建立民眾資料','建立：王小明・綁定 '+no]]:m==='bound'?[['今天 10:40','帶入本次服務',`查詢後綁定 ${no}・王小明`]]:m==='rebound'?[['今天 10:40','更換服務對象',`${mask()} → ${B[0]}・原因：資料不符・王小明`]]:[]).concat(first?[]:[['115/11/27 14:20',nm,'承辦：王小明'],['115/11/20 09:45','求職登記','承辦：林大明・推介 3 個職缺']]);
 return `<div class="col flex-[1.6]"><div class="title">民眾資料</div>${appt?`<div class="card2 s bg-appt"><span class="strong">此民眾有預約　${nm}　10:30</span><span class="body">應備文件：${s.docs||'無'}</span></div>`:''}${basic}${svc}</div>
   <div class="col card2 s flex-1"><span class="row gap-1.5"><span class="chip strong">服務歷程</span><span class="chip w strong">已掃描文件</span><span class="chip w strong">已簽文件</span></span>${hist.length?hist.map(h=>`<div class="tl"><span class="dot bg-success mt-2"></span><div><div class="body muted">${h[0]}</div><div class="strong">${h[1]}</div><div class="body">${h[2]}</div></div></div>`).join(''):'<span class="body">第一次來，沒有服務歷程。</span>'}</div>`}
function ppAct(v,k){const q=S.pq;S.view='people';
 if(v==='open')S.pq={sel:0,mode:'detail',tab:0};else if(v==='sel'){q.sel=+k;q.mode='detail';q.tab=0;q.saved=q.made=0}else if(v==='tab')q.tab=+k;
 else if(v==='edit'){q.mode='edit';q.tab=0}else if(v==='save'){q.mode='detail';q.saved=1}else if(v==='new')q.mode='new';else if(v==='create'){q.mode='detail';q.made=1;q.tab=0}else if(v==='cancel')q.mode='detail'}
function peoplePage(){const q=S.pq,P=q.empty?[]:PEOPLE(),r=PEOPLE()[q.sel],p=S.phase,i=pi(p),inSvc=!isPre(p)&&!(i<=pi('xfer')||p==='end'),fs=inSvc&&q.from==='svc',cur=bp(),isCur=S.bk!=null&&q.sel===S.bk;
 const inp=(l,v)=>`<div><div class="body muted">${l}</div><div class="inp body">${v}</div></div>`;
 const left=`<div class="col card2 flex-1"><div class="row between"><span class="title">民眾資料查詢</span><span class="row gap-2.5">${inSvc?`<button class="cb strong" data-act="ph:profile">回到服務 ${tno()}</button>`:''}<button class="cb ${q.empty?'':'y'} strong" data-act="pp:new">＋ 新增民眾資料</button></span></div>
  <div><div class="body muted">輸入姓名／身分證字號／手機／號碼牌</div><div class="row gap-2.5"><div class="inp body flex-1 bg-white">${q.empty?'0912-345-678':'王'}</div><button class="cb k strong">查詢</button></div></div>
  <span class="body muted">${P.length?`共 ${P.length} 筆・列表只顯示部分資料，點選查看檔案`:'查無符合資料'}</span>
  <table><tr><th>姓名</th><th>身分證字號</th><th>手機</th><th>最近服務</th></tr>${P.map((x,k)=>`<tr class="${k===q.sel&&q.mode!=='new'?'me':''}" data-act="pp:sel" data-k="${k}"><td class="strong">${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td></tr>`).join('')}</table>
  <div class="flex-1"></div><span class="body muted">每次查詢與調閱都會記錄查詢人、時間與事由，供個資稽核。</span></div>`;
 let right;
 if(q.mode==='new') right=`<div class="col card2 w-190"><div class="row between"><span class="title">新增民眾資料</span><span class="chip s strong">建立前先以身分證字號查重</span></div>
  <div class="g2">${edI('姓名','（輸入姓名）')}<div><div class="body muted">身分證字號</div><div class="inp body row between bg-white inset-ring-2 inset-ring-spot"><span>F12••••••</span><span class="body muted">輸入完成後自動查重</span></div></div>${edI('出生日期','民國　年　月　日')}${edI('聯絡電話','09')}</div>${edI('通訊地址','（輸入地址）')}
  <span class="body muted">也可以掃描身分證，辨識結果會帶入這些欄位。</span><div class="flex-1"></div><div class="row justify-end gap-2.5"><button class="cb strong" data-act="pp:cancel">取消</button><button class="cb strong">掃描身分證帶入</button>${fs?'<button class="cb y strong" data-act="pb:new">建立並帶入本次服務</button>':'<button class="cb y strong" data-act="pp:create">建立民眾資料</button>'}</div></div>`;
 else if(q.empty) right=`<div class="col card2 w-190"><span class="title">查無符合資料</span><span class="body">用姓名、身分證字號或手機都查不到，可能是第一次來。確認民眾身分後新增資料${fs?'，建立後會直接帶入本次服務':''}。</span><div class="row"><button class="cb y strong" data-act="pp:new">＋ 新增民眾資料</button></div></div>`;
 else{const ed=q.mode==='edit',full=q.sel===0;
  const nm=q.made?'王○安':r[0];
  const basic=ed?`<div class="g2">${edI('姓名',full?fullName():r[0].replace('○','志'))}${edI('身分證字號',full?U.id:r[1],1)}${edI('出生日期',full?U.dob:'民國 ○○ 年 ○ 月 ○ 日')}${edI('聯絡電話',full?U.phone:r[2])}</div>${edI('通訊地址',full?U.addr:'新竹縣竹北市 ○○ 路 ○○ 號')}<span class="body muted">儲存時系統記錄修改人、時間與修改欄位。身分證字號有誤需洽主管更正。</span>`
   :`<div class="g2">${inp('姓名',nm)}${inp('身分證字號',q.made?'F12••••321':r[1])}${inp('出生日期','民國 ○○ 年 ○ 月 ○ 日')}${inp('聯絡電話',q.made?'0918-•••-305':r[2])}</div>${inp('通訊地址','新竹縣竹北市 ○○ 路 ○○ 號')}<span class="body muted">${q.saved?'最後異動 今天 10:43・王小明':q.made?'今天 10:43 由王小明建立':'最後異動 115/11/27・王小明'}</span>`;
  const hist=q.made?'<span class="body">新建立，尚無服務紀錄。</span>':[[r[3],'承辦：王小明'],['115/09/12 求職登記','承辦：林大明・推介 3 個職缺']].map(h=>`<div class="tl"><span class="dot bg-success mt-2"></span><div><div class="strong">${h[0]}</div><div class="body">${h[1]}</div></div></div>`).join('');
  const docs=q.made?'<span class="body">尚無已存文件。</span>':[['身分證（正反面）','115/11/27 拍攝'],['離職證明單','115/11/27 拍攝'],['失業給付申請書','115/11/27 已簽署']].map(d=>`<div class="row between inp bg-white"><span class="row gap-4"><span class="strong">${d[0]}</span><span class="body muted">${d[1]}</span></span><button class="cb strong">檢視</button></div>`).join('');
  right=`<div class="col card2 w-190"><div class="row between"><span class="row gap-3"><span class="title">${nm}</span>${q.made?'<span class="chip y strong">✓ 已建立</span>':q.saved?'<span class="chip y strong">✓ 已更新</span>':ed?'<span class="chip y strong">編輯中</span>':''}</span>${ed?'':'<button class="cb strong" data-act="pp:edit">編輯</button>'}</div>
   <div class="row gap-1.5">${['基本資料','服務紀錄','已存文件'].map((x,k)=>`<span class="chip strong ${k===q.tab?'':'w'}" data-act="pp:tab" data-k="${k}">${x}</span>`).join('')}</div>
   ${q.tab===0?basic:q.tab===1?hist:docs}<div class="flex-1"></div>
   ${ed?'<div class="row justify-end gap-2.5"><button class="cb strong" data-act="pp:cancel">取消</button><button class="cb y strong" data-act="pp:save">儲存變更</button></div>'
    :fs&&!isCur?`<div class="row between gap-4"><span class="body muted">${!cur?`帶入後綁定 ${tno()}，文件拍攝、簽署與結案都用這份資料。`:`目前服務對象是 ${cur[0]}，更換時系統記錄更換前後的民眾。`}</span><button class="cb y strong shrink-0" data-act="pb:bind">${!cur?'帶入本次服務':'改為本次服務對象'}</button></div>`
    :inSvc&&!isCur?`<span class="body muted">${cur?`目前服務對象是 ${cur[0]}（${tno()}）；查看其他民眾不會改變本次服務對象。`:`${tno()} 尚未指定民眾；要帶入請從服務畫面的「查詢民眾」進入。`}</span>`
    :inSvc?`<span class="body muted">這位是目前服務對象（${tno()}）。</span>`:'<span class="body muted">本次調閱已記錄：王小明・10:42</span>'}</div>`}
 return `<div class="ct">${cTop('profile')}<div class="pg flex-col gap-4.5">${inSvc?cStrip():''}<div class="row flex-1 min-h-0 gap-6 items-stretch">${left}${right}</div></div>${S.recAsk?recModal():''}</div>`}
/* 簽署文件清單＋文件內容：櫃臺端左欄與中欄；民眾端以「畫面投射」直接顯示同一塊 */
function signLR(p){const docs=signDocs(),done=p==='signed',si=pi(p),one=!S.multi&&si>=pi('sign'),sk=Math.min(S.sk,docs.length-1);
 const dst=k=>done||(one&&k<sk)?['✓ 已簽署','s']:p==='push'?['待推送','w']:p==='agree'?['民眾檢視中','y']:one?(k===sk?['民眾簽署中','y']:['待簽名','w']):['等待簽名','y'];
 const inp=(l,v)=>`<div><div class="body muted">${l}</div><div class="inp body">${v}</div></div>`;
 return `<div class="col card2 s w-85"><span class="row gap-3 items-baseline"><span class="title">本次簽署文件</span><span class="body muted">共 ${docs.length} 份</span></span>${docs.map((d,k)=>`<div class="card2 bg-white gap-1.5"><span class="strong">${d}</span><span class="chip strong ${dst(k)[1]} self-start">${dst(k)[0]}</span></div>`).join('')}${p==='push'?'<button class="cb strong">＋ 加入表單</button>':''}</div>
  <div class="col card2 flex-1 min-h-0"><div class="row between"><span class="title">${docs[one&&!done?sk:docs.length-1]||'（本業務無簽署文件）'}</span><span class="row gap-2.5"><button class="cb strong">下載</button><button class="cb strong">列印</button></span></div><div class="dscroll">${ctFields(docs[one&&!done?sk:docs.length-1],inp)}<div class="body muted">以上資料由系統帶入，民眾如發現錯誤請告知承辦人。</div><div class="signbox shrink-0"><div class="strong">民眾簽名處</div><div class="body text-success">${done?'已簽名・'+fullName():p==='sign'?'等待民眾在簽名板簽名…':'　'}</div></div></div></div>`}
/* 櫃臺端錄音控制：按「開始服務」即開始錄音；「取消錄音」要先確認並選原因，系統留下取消紀錄 */
const recChip=()=>S.rec?'<span class="chip strong bg-muted"><span class="dot bg-alert"></span>錄音中</span>':'<span class="chip strong bg-muted">未錄音・已取消</span>';
const recCtl=()=>S.rec?recChip()+'<button class="chip w strong" data-act="rec:ask">取消錄音</button>':recChip()+'<button class="chip w strong" data-act="rec:on">重新開始錄音</button>';
const recModal=()=>`<div class="modal"><div class="dlg w-190"><span class="title">取消本次錄音？</span><span class="body">錄音會立即停止，這次服務已錄的內容不存檔，民眾端螢幕的「錄音中」提示也會消失。系統會記錄取消時間、承辦人與原因，供稽核查詢。</span><span class="strong">取消原因</span><span class="row gap-2"><span class="chip y strong">✓ 民眾不同意錄音</span><span class="chip s strong">誤按開始服務</span><span class="chip s strong">其他</span></span><div class="row justify-end gap-2.5"><button class="cb strong" data-act="rec:back">返回，繼續錄音</button><button class="cb y strong" data-act="rec:off">確定取消錄音</button></div></div></div>`;

/* ───────── 主管端：即時監控 M-01、求助通知 M-02、預約與服務查詢 M-03、績效報表 M-04、錄音調閱核准 M-05 ───────── */
const wtag=m=>m>=30?`<span class="chip o strong">${m} 分</span>`:m>=15?`<span class="chip y strong">${m} 分</span>`:`<span class="body">${m} 分</span>`;
const aTop=tab=>`<div class="top"><div class="row">${brand()}
 <div class="tabs">${[['live','即時監控'],['help','求助通知'],['query','預約與服務查詢'],['report','績效報表'],['sched','排班管理'],['rec','錄音調閱']].map(([k,n])=>`<button class="tab strong ${tab===k?'on':''}" data-act="mv:${k}">${n}${k==='help'&&helpOpen()?`<span class="chip o strong ml-2 py-0 px-2.5">${helpOpen()}</span>`:''}${k==='rec'&&S.ar.st.filter(x=>x==='wait').length?`<span class="chip o strong ml-2 py-0 px-2.5">${S.ar.st.filter(x=>x==='wait').length}</span>`:''}</button>`).join('')}</div></div>
 <div class="row gap-4.5"><span class="chip s strong">竹北就業中心・全中心</span><span class="row body gap-2"><span class="dot bg-ok"></span>連線正常</span><span><span class="strong">陳美玲</span><br><span class="body muted">中心主任</span></span><button class="cb strong">登出</button></div></div>`;
/* 櫃臺狀態格：服務中（實心）、可叫號（外框）、暫停、離線（斜紋）、服務鈴（橘色閃爍）；5 號櫃臺跟著櫃臺端流程 */
function counters(){const p=S.phase,i=pi(p),svc=!isPre(p)&&i>=pi('serve')&&p!=='end';
 const ring=['new','open','assign'].includes(S.sos),me=ring?['bell',tno()]:S.sos==='going'?['going',tno()]:svc||p==='call'?['svc',tno()]:['idle'];
 const F1={1:'A044',2:'A046',3:0,4:'C011',5:me,6:'pause',7:'B125',8:'C012',9:'off',10:'B126',11:'A043',12:0,13:(S.hx||'miss')==='miss'?['bell','B124']:S.hx==='going'?['going','B124']:'B124',14:'off',15:'A042',16:'pause',17:'D003',18:'B123',19:'A041',20:'C010'};
 const F2={21:'A047',22:'B127',23:0,24:'C013',25:'pause',26:'A048',27:'B130',28:'off',29:'C014',30:'D004'};
 const T=v=>Array.isArray(v)?v:v===0?['idle']:v==='pause'?['pause']:v==='off'?['off']:['svc',v];
 const L=o=>Object.entries(o).map(([k,v])=>[+k,...T(v)]);
 return S.mf==='2F'?L(F2):S.mf==='all'?L(F1).concat(L(F2)):L(F1)}
/* 櫃臺格：狀態用底色區分（參考主管端版型），內容保留服務人員、號碼、業務、已服務時間與逾時標示 */
const STAFF=['','林大明','陳怡君','張志豪','黃淑惠','王小明','李佩珊','吳建宏','劉雅婷','蔡志明','鄭美玲','許文彬','謝欣怡','郭俊傑','洪靜宜','曾國華','周雅雯','蕭志偉','簡淑芬','賴建良','楊惠如','江明哲','游佳穎','潘冠宇','杜怡安','葉振宇','莊婉婷','呂承翰','邱筱涵','高士豪','彭郁雯'];
const BIZ={A:'失業給付',B:'求職登記',C:'職業訓練',D:'服務台協助'};
function tile(c){const [n,s,no]=c;
 const me=n===5,m=me?8:[0,12,5,0,22,0,25,9,3,0,14,31,0,7,0,18,16,11,4,19,6,10,2,0,13,17,0,0,8,26,1][n]||0,ss=String((n*7)%60).padStart(2,'0');
 const biz=no?BIZ[no[0]]+'・'+(me?(S.no==='A128'?'預約':'現場'):n%3?'現場':'預約'):'';
 const head=`<div class="row between"><span class="strong">${n} 號</span><span class="body">${s==='off'?'—':STAFF[n]}</span></div>`;
 const tag=m>=30?'<span class="chip o strong py-0 px-2.5">逾時</span>':m>=15?'<span class="chip y strong py-0 px-2.5">超過 15 分</span>':'';
 const body={svc:`<div class="row between gap-1.5"><span class="title">${no}</span>${tag}</div><span class="body">${biz}</span><span class="body">已服務 ${String(m).padStart(2,'0')}:${ss}</span>`,
  idle:'<span class="strong">○ 可叫號</span><span class="body">　</span>',
  pause:'<span class="strong">‖ 暫停</span><span class="body">　</span>',
  off:'<span class="strong">⊘ 離線</span><span class="body">　</span>',
  bell:`<span class="strong">🔔 服務鈴・${no}</span><span class="body">${biz}</span><span class="body">已服務 08:${ss}</span>`,
  going:`<span class="strong">主管前往中・${no}</span><span class="body">${biz}</span><span class="body">已服務 08:${ss}</span>`}[s];
 return `<div class="tile ${s}${s==='bell'?' ring':''}" ${s==='bell'?(n===5?'data-act="sos:open"':'data-act="mv:help"'):''}>${head}${body}</div>`}
function aWait(){const W=[['B128','求職登記','10:08',34],['A130','失業給付','10:19',23],['C211','職業訓練','10:24',18],['B131','求職登記','10:31',11],['A131','失業給付','10:36',6]];
 return `<span class="body muted">依等候時間排序</span>${W.map(w=>`<div class="row between bg-white rounded-xl py-2.5 px-4"><span class="row gap-3.5"><span class="strong w-14">${w[0]}</span><span class="col"><span class="body">${w[1]}</span><span class="body muted">取號 ${w[2]}</span></span></span><span class="row gap-2.5">${wtag(w[3])}<button class="cb strong">派案</button></span></div>`).join('')}`}
function aBiz(){const B=[['失業給付',6,'A127',24,14,16],['求職登記',5,'B128',31,9,11],['職業訓練',4,'C211',12,11,18],['服務台協助',3,'D031',40,3,4]];
 return B.map(b=>`<div class="col bg-white rounded-panel py-3 px-4.5 gap-2" data-edge="${b[4]>=15?'spot':''}">
  <div class="row between"><span class="col gap-1"><span class="title">${b[0]}</span><span class="body muted">目前叫號 ${b[2]}</span></span><span class="row gap-1.5 items-baseline"><span class="display">${b[1]}</span><span class="strong">人等候</span></span></div>
  <div class="row gap-2">${[['已服務',b[3]+' 人'],['平均等待',b[4]+' 分',b[4]>=15],['平均處理',b[5]+' 分']].map(x=>`<div class="col flex-1 gap-0 ${x[2]?'bg-notice':'bg-neutral-fill'} rounded-field py-1.5 px-3"><span class="body muted">${x[0]}</span><span class="strong">${x[1]}</span></div>`).join('')}</div></div>`).join('')}
function aLive(){const C=counters(),fl={'1F':'一樓','2F':'二樓','all':'全部'};
 const all=counters.length,svcN=C.filter(c=>['svc','bell','going'].includes(c[1])).length;
 const sum=[['等候人數','23','人',1],['平均等候','14','分'],['最長等候','34','分'],['服務中櫃臺',`${svcN}/${C.length}`,'']];
 const todo=(['new','open','assign'].includes(S.sos)?[['alert',`5 號櫃台按下服務鈴`,'10:41・點選查看並派員協助','sos:open']]:S.sos==='going'?[['alert','陳主任前往 5 號櫃台協助','10:42・處理完請標為已處理','sos:done','標為已處理']]:[])
  .concat((S.hx||'miss')==='miss'?[['alert','13 號櫃台服務鈴未處理','10:36 按下・逾時未回應，點選前往求助通知','mv:help']]:[]).concat([['spot','B128 已等候 34 分','失業給付・超過 30 分鐘警示']]);
 return `<div class="ct adm">${aTop('live')}<div class="pg gap-6">
  <div class="col flex-1 gap-4.5 min-w-0">
   <div class="row between"><span class="row gap-2.5"><span class="title">即時監控</span>${['1F','2F','all'].map(k=>`<button class="chip ${S.mf===k?'':'s'} strong" data-act="mf:${k}">${fl[k]}</button>`).join('')}</span><span class="body muted">更新於 10:42:15</span></div>
   <div class="row gap-4">${sum.map(x=>`<div class="card2 s flex-1 gap-0.5 py-3.5 px-5.5 ${x[3]?'bg-ink text-white':''}"><span class="body">${x[0]}</span><span><span class="display">${x[1]}</span> <span class="strong">${x[2]}</span></span></div>`).join('')}</div>
   <div class="tiles ${S.mf==='all'?'all':''} grid-cols-5">${C.map(tile).join('')}</div>
   <div class="row body gap-6">${[['','服務中'],['free','可叫號'],['pause','暫停'],['off','離線'],['bell','服務鈴（閃爍）']].map(x=>`<span class="row gap-2"><i class="sw ${x[0]}"></i>${x[1]}</span>`).join('')}</div></div>
  <div class="col card2 s w-130 gap-3.5"><div class="row gap-2">${[['todo','需處理',todo.length],['wait','未受理號碼',5],['biz','各業務']].map(([k,n,c])=>`<button class="chip ${(S.mr||'todo')===k?'':'w'} strong" data-act="mr:${k}">${n}${c?` <span class="chip o strong py-0 px-2">${c}</span>`:''}</button>`).join('')}</div>
   ${(S.mr||'todo')==='wait'?aWait():(S.mr||'todo')==='biz'?aBiz():todo.map(x=>`<div class="row between bg-white rounded-xl py-3.5 px-4.5" data-edge="${x[0]}" ${x[3]&&!x[4]?`data-act="${x[3]}"`:''}><div class="col gap-0.5 pl-2"><span class="strong">${x[1]}</span><span class="body muted">${x[2]}</span></div>${x[4]?`<button class="cb strong" data-act="${x[3]}">${x[4]}</button>`:''}</div>`).join('')}
   <div class="flex-1"></div><button class="cb k strong h-14">派案或轉案</button></div></div>
  ${S.sos==='open'||S.sos==='assign'?sosModal():''}</div>`}
function sosModal(){return `<div class="modal"><div class="dlg w-220 border-4 border-alert">
 <div class="row between"><span class="row gap-3.5"><span class="chip o strong">服務鈴</span><span class="body">10:41 按下・已經過 0:25</span></span><button class="cb strong" data-act="sos:new">關閉</button></div>
 <span class="display">5 號櫃臺・王小明</span><span class="body">1F・目前服務 ${tno()} ${SV[S.svc].tzh||SV[S.svc].zh}</span>
 ${S.sos==='assign'?`<div class="col gap-2.5"><span class="strong">指派給</span>${[['林組長','1F・在座位'],['張志豪','3 號櫃臺・閒置'],['保全 李先生','1F 大廳']].map(x=>`<div class="row between inp"><span class="row gap-3"><span class="strong">${x[0]}</span><span class="body muted">${x[1]}</span></span><button class="cb strong" data-act="sos:going">指派</button></div>`).join('')}</div>`
  :`<div class="row gap-3"><button class="cb y strong flex-1 h-16" data-act="sos:going">前往協助</button><button class="cb strong h-16" data-act="sos:assign">指派他人</button><button class="cb strong h-16" data-act="sos:done">標為已處理</button></div>`}
 <span class="body muted">60 秒內沒有人回應，系統會自動通知代理主管。服務鈴、回應與處理全程留紀錄。</span></div></div>`}
function aQuery(){const T=[['預約',24],['已服務',31],['已報到未服務',5],['未報到',7]],q=S.mq;
 const st=['已報到','已完成','候位中','未報到'][q],src=q===1?['現場','預約','現場','現場','預約','現場','預約','現場']:['預約','預約','預約','預約','預約','預約','預約','預約'];
 const R=[['09:00','A115','林○君','失業給付｜失業認定','2 號','6 分'],['09:30','A117','陳○宏','失業給付｜初次申請','2 號','12 分'],['09:30','B102','黃○美','求職登記','1 號','4 分'],['10:00','A121','王○德','失業給付｜失業認定','8 號','9 分'],['10:00','C205','李○安','職業訓練｜報名','6 號','17 分'],['10:30','A128','林○君','失業給付｜失業認定','5 號','3 分'],['10:30','B110','張○文','求職登記','1 號','8 分'],['11:00','A133','吳○玲','失業給付｜初次申請','—','—']];
 const sel=(l,v)=>`<span class="inp body row bg-white gap-2"><span class="muted">${l}</span>${v} ▾</span>`;
 return `<div class="ct adm">${aTop('query')}<div class="pg flex-col gap-4.5">
  <div class="row between"><span class="row gap-3"><span class="title">預約與服務查詢</span><span class="inp body bg-white">全中心 ▾</span>${['日','週','月','年'].map((x,k)=>`<button class="chip ${S.mp===k?'':'s'} strong" data-act="mp:${k}">${x}</button>`).join('')}<span class="inp body bg-white">115/12/18</span></span><span class="row gap-2.5"><button class="cb strong">匯出 Excel</button><button class="cb strong">匯出 ODF</button></span></div>
  <div class="card2 flex-1 min-h-0 gap-3.5">
   <div class="row gap-0 border-b-2 border-neutral-track">${T.map((x,k)=>`<button class="row strong gap-2.5 border-0 bg-transparent pt-2.5 px-5.5 pb-3 -mb-0.5 border-b-4 ${k===q?'border-ink':'border-transparent text-muted'}" data-act="mq:${k}">${x[0]}<span class="chip ${k===q?'':'s'} strong py-0 px-2.5">${x[1]} 人</span></button>`).join('')}</div>
   <div class="row gap-2.5"><span class="inp body row flex-1 bg-white gap-2.5 inset-ring-2 inset-ring-success"><svg width="18" height="18" viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="muted">搜尋姓名、身分證字號或號碼</span></span>${sel('業務','全部')}${sel('櫃臺','全部')}${sel('來源','全部')}${sel('時段','全部')}<button class="cb strong">清除篩選</button></div>
   <div class="dscroll"><table><tr><th>時間</th><th>號碼</th><th>民眾</th><th>業務</th><th>來源</th><th>櫃臺</th><th>狀態</th><th>等候</th></tr>${R.map((r,k)=>`<tr><td>${r[0]}</td><td class="strong">${q===3?'—':r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${src[k]}</td><td>${q===3?'—':r[4]}</td><td>${q===3&&k<3?'<span class="chip o strong">逾時未報到</span>':st}</td><td>${q===3?'—':r[5]}</td></tr>`).join('')}</table></div>
   <div class="row between"><span class="body muted">共 ${T[q][1]} 筆・每頁 8 筆</span><span class="row gap-1.5">${['‹','1','2','3','›'].map(x=>`<button class="chip ${x==='1'?'':'w'} strong border-0 min-w-10 justify-center">${x}</button>`).join('')}</span></div></div></div></div>`}
function aReport(){const H=[['08',6],['09',22],['10',31],['11',24],['12',9],['13',14],['14',27],['15',21],['16',12]],mx=31;
 const B=[['失業給付',38],['求職登記',27],['職業訓練',18],['服務台協助',11],['其他',6]];
 const P=[['林大明','1 號',212,'11 分','38 分'],['陳怡君','2 號',198,'14 分','42 分'],['許文彬','11 號',187,'12 分','40 分'],['王小明','5 號',176,'16 分','48 分'],['黃淑惠','4 號',168,'15 分','44 分'],['李佩珊','6 號',154,'13 分','35 分'],['吳建宏','7 號',149,'12 分','33 分'],['劉雅婷','8 號',146,'17 分','45 分'],['鄭美玲','10 號',141,'14 分','39 分'],['郭俊傑','13 號',137,'13 分','36 分'],['曾國華','15 號',132,'16 分','41 分'],['蕭志偉','17 號',128,'11 分','30 分'],['簡淑芬','18 號',121,'15 分','43 分'],['賴建良','19 號',117,'18 分','47 分']];
 return `<div class="ct adm">${aTop('report')}<div class="pg flex-col gap-4.5">
  <div class="row between"><span class="row gap-3"><span class="title">績效報表</span>${[['期間','115/12/01–115/12/18'],['櫃臺','全部'],['人員','全部'],['業務','全部']].map(x=>`<span class="row gap-2"><span class="body muted">${x[0]}</span><span class="inp body bg-white">${x[1]} ▾</span></span>`).join('')}<button class="cb k strong">查詢</button></span><span class="row gap-2.5"><button class="cb strong">匯出 Excel</button><button class="cb strong">匯出 ODF</button></span></div>
  <div class="row gap-4">${[['服務人次','2,486','人次'],['平均等候','11','分'],['最大等候','52','分'],['平均處理','14','分'],['最大處理','48','分']].map(x=>`<div class="card2 s flex-1 gap-0.5 py-3.5 px-5.5"><span class="body">${x[0]}</span><span><span class="display">${x[1]}</span> <span class="strong">${x[2]}</span></span></div>`).join('')}</div>
  <div class="row flex-1 min-h-0 gap-6 items-stretch min-h-0">
   <div class="col flex-[1.2] gap-4.5">
    <div class="card2"><div class="row between"><span class="title">各時段來客數</span><span class="body muted">日平均（人次）</span></div>
     <div class="row gap-4 items-end h-47.5">${H.map(h=>`<div class="col flex-1 gap-1.5 items-center h-full justify-end"><span class="body">${h[1]}</span><div data-h="${h[1]/mx*130}" class="w-full rounded-t-md ${h[1]===mx?'bg-spot':'bg-success'}"></div><span class="body muted">${h[0]} 時</span></div>`).join('')}</div></div>
    <div class="card2 flex-1"><span class="title">業務別占比</span>${B.map(b=>`<div class="row gap-3 items-center"><span class="body w-26">${b[0]}</span><div class="flex-1 h-4 rounded-lg bg-neutral-track"><div data-w="${b[1]/38*100}" class="h-full rounded-lg bg-success"></div></div><span class="strong w-12 text-right">${b[1]}%</span></div>`).join('')}<div class="flex-1"></div><span class="body muted">來客數含專案核銷、快速送件等所有入館民眾</span></div></div>
   <div class="card2 flex-1 min-h-0 gap-2.5"><div class="row between"><span class="title">人員績效</span><span class="body muted">共 ${P.length} 人・依服務人次排序 ▾</span></div>
    <div class="dscroll"><table><tr><th>人員</th><th>櫃臺</th><th>服務人次</th><th>平均處理</th><th>最大處理</th></tr>${P.map(r=>`<tr><td class="strong">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td></tr>`).join('')}</table></div></div></div></div></div>`}
/* 錄音調閱：申請內容（申請人於櫃臺端 T-10 填寫）＋主任審核：核准／退回補件／不予核准 */
const RECS=[
 {who:'王小明',unit:'就業服務組・5 號櫃臺',at:'12/18 09:12',rec:'115/12/16 14:05–14:23',desk:'5 號櫃臺・王小明',no:'A118',biz:'失業給付｜初次申請',len:'18:24',cat:'申訴處理',case:'申訴 1151216-03',why:'民眾來電申訴承辦人服務態度不佳，需確認當時對話內容以回覆申訴。',range:'全段',days:'7 天',file:'申訴紀錄表.pdf'},
 {who:'陳怡君',unit:'就業服務組・2 號櫃臺',at:'12/18 08:40',rec:'115/12/15 10:32–10:47',desk:'2 號櫃臺・陳怡君',no:'A121',biz:'失業給付｜失業認定',len:'15:02',cat:'爭議釐清',case:'（未填）',why:'民眾表示已告知離職日期。',range:'指定時段 03:00–08:30',days:'3 天',file:'（無）'},
 {who:'林大明',unit:'就業服務組・1 號櫃臺',at:'12/17 16:05',rec:'115/12/11 09:15–09:31',desk:'1 號櫃臺・林大明',no:'B105',biz:'求職登記',len:'16:40',cat:'教育訓練',case:'—',why:'新進同仁教育訓練，示範求職登記完整服務流程。',range:'全段',days:'7 天',file:'（無）'}];
const SUP=['相關案號','詳細事由','附件','調閱範圍'];
function arAct(v,k){const a=S.ar;if(v==='sel'){a.sel=+k;a.m=null}else if(v==='ok'){a.st[a.sel]='ok';a.m=null}else if(v==='sup'||v==='no')a.m=v;
 else if(v==='supok'){a.st[a.sel]='sup';a.m=null}else if(v==='nook'){a.st[a.sel]='no';a.m=null}else if(v==='cancel')a.m=null}
function aRec(){const a=S.ar,r=RECS[a.sel],s=a.st[a.sel],L={wait:['待核准','y'],ok:['已核准',''],sup:['待補件','o'],no:['不予核准','s']};
 const f=(l,v,w)=>`<div${w?' class="col-span-2"':''}><div class="body muted">${l}</div><div class="inp body">${v}</div></div>`;
 const sec=(t,h)=>`<div class="col gap-2.5"><span class="strong">${t}</span>${h}</div>`;
 const act=a.m==='sup'?`<div class="col gap-2.5 bg-notice rounded-xl py-3.5 px-4"><span class="strong">退回補件：勾選需補正的項目</span><div class="row gap-2 flex-wrap">${SUP.map((x,k)=>`<span class="chip ${k<2?'y':'w'} strong">${k<2?'✓ ':''}${x}</span>`).join('')}</div><div class="inp body bg-white inset-ring-2 inset-ring-spot">請補上申訴或爭議案號，並具體說明需確認的對話內容。</div><div class="row justify-end gap-2.5"><button class="cb strong" data-act="ar:cancel">取消</button><button class="cb y strong" data-act="ar:supok">送出退回補件</button></div></div>`
  :a.m==='no'?`<div class="col gap-2.5 bg-neutral-fill rounded-xl py-3.5 px-4"><span class="strong">不予核准原因（必填）</span><div class="inp body bg-white inset-ring-2 inset-ring-spot">調閱目的與業務無關，不符合錄音調閱規定。</div><div class="row justify-end gap-2.5"><button class="cb strong" data-act="ar:cancel">取消</button><button class="cb k strong" data-act="ar:nook">確認不予核准</button></div></div>`
  :s==='wait'?'<div class="row justify-end gap-2.5"><button class="cb strong" data-act="ar:no">不予核准</button><button class="cb strong" data-act="ar:sup">退回補件</button><button class="cb y strong" data-act="ar:ok">核准</button></div>'
  :`<div class="card2 s gap-1 py-3 px-4"><span class="strong">${s==='ok'?`✓ 已核准・陳美玲 10:44`:s==='sup'?'已退回補件・陳美玲 10:44':'不予核准・陳美玲 10:44'}</span><span class="body">${s==='ok'?`申請人可在中心內網線上播放 ${r.days}，不能下載或匯出。`:s==='sup'?'需補正：相關案號、詳細事由。申請人補件後會重新送審。':'原因：調閱目的與業務無關，不符合錄音調閱規定。'}</span></div>`;
 return `<div class="ct adm">${aTop('rec')}<div class="pg">
  <div class="col card2 flex-1"><div class="row between"><span class="title">錄音調閱申請</span><span class="body muted">待核准 ${a.st.filter(x=>x==='wait').length} 筆</span></div>
   <table><tr><th>申請人</th><th>調閱錄音</th><th>事由類別</th><th>申請時間</th><th>狀態</th></tr>${RECS.map((x,k)=>`<tr class="${k===a.sel?'me':''}" data-act="ar:sel" data-k="${k}"><td class="strong">${x.who}</td><td>${x.rec.split(' ')[0]}・${x.desk.split('・')[0]}</td><td>${x.cat}</td><td>${x.at}</td><td><span class="chip ${L[a.st[k]][1]} strong">${L[a.st[k]][0]}</span></td></tr>`).join('')}</table>
   <div class="flex-1"></div><span class="body muted">只有中心主任能核准。核准後申請人只能在中心內網線上播放，不能下載或匯出；審核與播放全程留稽核紀錄。</span></div>
  <div class="col card2 w-205 gap-3.5"><div class="row between"><span class="title">申請內容</span><span class="chip ${L[s][1]} strong">${L[s][0]}</span></div>
   <div class="dscroll gap-4.5">
    ${sec('申請人',`<div class="g2">${f('姓名',r.who)}${f('單位',r.unit)}${f('申請時間',r.at)}${f('播放期限',r.days)}</div>`)}
    ${sec('調閱的錄音',`<div class="g2">${f('錄音時間',r.rec)}${f('櫃臺與承辦',r.desk)}${f('服務號碼',r.no)}${f('業務',r.biz)}${f('錄音長度',r.len+'・民眾資料已去識別化')}${f('調閱範圍',r.range)}</div>`)}
    ${sec('調閱事由',`<div class="g2">${f('事由類別',r.cat)}${f('相關案號',r.case)}${f('詳細說明',r.why,1)}${f('附件',r.file)}${f('聲明','✓ 僅用於上述事由，不另行轉錄或外流')}</div>`)}
    <div class="card2 s gap-1.5 py-3.5 px-4.5"><span class="strong">稽核紀錄</span><span class="body">${r.at} ${r.who} 提出申請</span>${s!=='wait'?`<span class="body">12/18 10:44 陳美玲 ${L[s][0]}</span>`:''}</div></div>
   ${act}</div></div></div>`}
/* 求助通知 M-02：櫃臺按服務鈴的即時與歷史紀錄；回應、指派、處理全程留紀錄 */
const MGRSTEPS=[
 {seg:'mon',mv:'live',a:'登入主管端，即時監控一樓 20 個櫃臺：服務中、可叫號、暫停、離線一眼看清楚'},
 {seg:'mon',mv:'live',mr:'biz',a:'右欄切到「各業務」，看各業務的等候人數、目前叫號與平均等待'},
 {seg:'mon',mv:'live',sos:'new',a:'5 號櫃台按下服務鈴：格子橘色閃爍、需處理清單出現通知，點通知',go:'[data-act="sos:open"]:not(.tile)',hl:'5 號櫃台按下服務鈴'},
 {seg:'mon',mv:'live',sos:'open',a:'跳出服務鈴視窗，按「前往協助」',go:'[data-act="sos:going"]'},
 {seg:'mon',mv:'live',sos:'going',a:'上方出現「前往協助中」提示，櫃台端同步顯示主任前往；到「求助通知」記錄處理結果',go:'[data-act="mv:help"]',hl:'求助通知'},
 {seg:'help',mv:'help',sos:'going',a:'求助通知：看處理進度、填處理說明，按「標為已處理」',go:'[data-act="sos:done"]'},
 {seg:'help',mv:'help',sos:'done',a:'還有一筆未處理（13 號櫃台逾時未回應），點「未處理」篩選',go:'[data-act="hf:open"]',hl:'未處理'},
 {seg:'help',mv:'help',sos:'done',hf:'open',a:'按「指派他人」',go:'[data-act="hx:assign"]'},
 {seg:'help',mv:'help',sos:'done',hf:'open',hxa:1,a:'指派林組長前往',go:'[data-act="hx:going"]'},
 {seg:'help',mv:'help',sos:'done',hx:'going',hf:'going',a:'轉為處理中；接著到「排班管理」安排下週人力',go:'[data-act="mv:sched"]'},
 {seg:'sched',mv:'sched',sos:'done',hx:'going',a:'排班管理：本週排班表，橘框是衝突（兩人排到同一櫃臺），點衝突格',go:'[data-act="sc:cell"][data-k="6-2-1"]',hl:'12/23（三）下午 吳建宏的衝突格'},
 {seg:'sched',mv:'sched',sos:'done',hx:'going',scsel:'6-2-1',a:'右側改到空閒的 12 號櫃臺，按「儲存」',go:'[data-act="sc:save"]'},
 {seg:'sched',mv:'sched',sos:'done',hx:'going',scsaved:1,a:'衝突解除，按「發布排班」',go:'[data-act="sc:pub"]'},
 {seg:'sched',mv:'sched',sos:'done',hx:'going',scsaved:1,scpub:1,a:'已發布，同仁登入櫃台端會看到自己的排班；最後到「錄音調閱」',go:'[data-act="mv:rec"]',hl:'錄音調閱'},
 {seg:'arec',mv:'rec',sos:'done',hx:'going',a:'錄音調閱：點陳怡君的申請',go:'[data-act="ar:sel"][data-k="1"]',hl:'陳怡君的申請'},
 {seg:'arec',mv:'rec',sos:'done',hx:'going',arsel:1,a:'相關案號未填、事由太簡略，按「退回補件」',go:'[data-act="ar:sup"]'},
 {seg:'arec',mv:'rec',sos:'done',hx:'going',arsel:1,arm:'sup',a:'勾選需補正的項目、寫說明，按「送出退回補件」',go:'[data-act="ar:supok"]'},
 {seg:'arec',mv:'rec',sos:'done',hx:'going',arsel:1,ars:['wait','sup','ok'],a:'狀態改為「待補件」，申請人補件後會重新送審'}];
const HELPS=[['8 號櫃臺・2F','劉雅婷','09:52','B119 求職登記','林組長','09:53','10:05','民眾情緒激動，協助安撫並改約時間'],['2 號櫃臺・1F','陳怡君','09:18','A115 失業給付','陳美玲','09:19','09:24','系統無法帶入民眾資料，已協助重新登入']];
const HST={pend:['待回應','o'],assign:['指派中','o'],miss:['未處理','o'],going:['處理中','y'],done:['已處理','s']};
function helpList(){const L=[],svc=SV[S.svc].tzh||SV[S.svc].zh;
 if(S.sos){const st={new:'pend',open:'pend',assign:'assign',going:'going',done:'done'}[S.sos];
  L.push({id:'cur',c:'5 號櫃臺・1F',p:'王小明',at:'10:41',no:tno()+' '+svc,st,el:'0:25',who:['going','done'].includes(st)?'陳美玲':'—',rt:['going','done'].includes(st)?'10:42・陳美玲 前往協助':'',dt:st==='done'?'10:48・陳美玲':'',note:st==='done'?'民眾對給付金額有疑問，主任說明後已平復':''})}
 /* 未處理：超過 60 秒無人回應，已自動通知代理主管，仍待處理 */
 const x=S.hx||'miss';L.push({id:'x',c:'13 號櫃臺・1F',p:'郭俊傑',at:'10:36',no:'B124 求職登記',st:x,el:'6:10',who:x==='miss'?'—':'陳美玲',miss:1,rt:x==='miss'?'':'10:43・陳美玲 前往協助',dt:x==='done'?'10:46・陳美玲':'',note:x==='done'?'民眾要求查看他人資料，已說明個資規定':''});
 HELPS.forEach(h=>L.push({c:h[0],p:h[1],at:h[2],no:h[3],st:'done',el:'已結束',who:h[4],rt:h[5]+'・'+h[4]+' 前往協助',dt:h[6]+'・'+h[4],note:h[7]}));
 return L}
const helpOpen=()=>helpList().filter(h=>['pend','assign','miss','going'].includes(h.st)).length;
function aHelp(){const all=helpList(),F={all:()=>1,open:h=>['pend','assign','miss'].includes(h.st),going:h=>h.st==='going',done:h=>h.st==='done'},f=S.hf||'all';
 const L=all.filter(F[f]),k=Math.min(S.hs||0,Math.max(L.length-1,0)),h=L[k];
 const step=(ok,tt,s,warn)=>`<div class="tl"><span class="dot ${warn?'bg-alert':ok?'bg-success':'bg-neutral-line'} mt-2"></span><div><div class="strong">${tt}</div><div class="body muted">${s}</div></div></div>`;
 const A=h&&h.id==='cur'?'sos':'hx',pend=h&&['pend','miss'].includes(h.st),going=h&&h.st==='going';
 const detail=!h?'<span class="body muted">沒有符合的紀錄。</span>':`<div class="row between"><span class="row gap-3"><span class="chip ${HST[h.st][1]} strong">${HST[h.st][0]}</span><span class="body">${h.at} 按下</span></span>${h.st==='pend'?'<span class="body muted">提示音播放中</span>':h.st==='miss'?'<span class="chip o strong">逾時未回應</span>':''}</div>
   <span class="display">${h.c.split('・')[0]}・${h.p}</span><span class="body">${h.c.split('・')[1]}・服務中 ${h.no}</span>
   <div class="col gap-3">${step(1,'按下服務鈴',h.at+'・'+h.p)}${h.miss?step(1,'逾時未回應','10:37・已自動通知代理主管 林組長，仍無人前往',1):''}${step(h.rt,'主管回應',h.rt||'等待回應中…')}${step(h.dt,'處理完成',h.dt||'—')}</div>
   ${h.note?`<div><div class="body muted">處理說明</div><div class="inp body">${h.note}</div></div>`:going?`<div><div class="body muted">處理說明（選填）</div><div class="inp body bg-white inset-ring-2 inset-ring-spot">${h.id==='cur'?'民眾對給付金額有疑問，主任說明後已平復':'民眾要求查看他人資料，已說明個資規定'}</div></div>`:''}
   <div class="flex-1"></div>
   ${h.st==='assign'||(S.hxa&&h.id==='x'&&pend)?`<div class="col gap-2.5"><span class="strong">指派給</span>${[['林組長','1F・在座位'],['張志豪','3 號櫃臺・可叫號'],['保全 李先生','1F 大廳']].map(x=>`<div class="row between inp"><span class="row gap-3"><span class="strong">${x[0]}</span><span class="body muted">${x[1]}</span></span><button class="cb strong" data-act="${A}:going">指派</button></div>`).join('')}</div>`
    :pend?`<div class="row gap-3"><button class="cb y strong flex-1 h-14" data-act="${A}:going">前往協助</button><button class="cb strong h-14" data-act="${A}:assign">指派他人</button><button class="cb strong h-14" data-act="${A}:done">標為已處理</button></div>`
    :going?`<div class="row justify-end"><button class="cb y strong h-14 py-0 px-10" data-act="${A}:done">標為已處理</button></div>`:'<span class="body muted">已結案，紀錄保存供稽核。</span>'}`;
 const cnt=k2=>all.filter(F[k2]).length;
 return `<div class="ct adm">${aTop('help')}<div class="pg">
  <div class="col card2 flex-1"><div class="row between"><span class="title">求助通知</span><span class="row gap-2.5"><span class="chip s strong">今日 ${all.length} 次</span><span class="chip s strong">平均回應 1 分 05 秒</span></span></div>
   <div class="row gap-2">${[['all','全部'],['open','未處理'],['going','處理中'],['done','已處理']].map(([k2,n])=>`<button class="chip ${f===k2?'':'w'} strong" data-act="hf:${k2}">${n} ${cnt(k2)}</button>`).join('')}</div>
   <table><tr><th>狀態</th><th>櫃臺</th><th>同仁</th><th>按下時間</th><th>經過時間</th><th>處理人</th></tr>${L.map((x,i)=>`<tr class="${i===k?'me':''}" data-act="hs:${i}"><td><span class="chip ${HST[x.st][1]} strong">${HST[x.st][0]}</span></td><td class="strong">${x.c}</td><td>${x.p}</td><td>${x.at}</td><td>${x.st==='done'?'已結束':x.el}</td><td>${x.who}</td></tr>`).join('')}</table>
   <div class="flex-1"></div><span class="body muted">櫃臺按下服務鈴時，主管端會跳出通知並播放提示音；60 秒內沒有人回應，系統自動通知代理主管，仍未處理的會留在「未處理」直到結案。服務鈴只在櫃臺端與主管端顯示，民眾端不顯示。</span></div>
  <div class="col card2 w-180 gap-4">${detail}</div></div></div>`}
/* 排班管理 B-03：人員 × 日期 × 時段排班表、衝突提示、發布；櫃臺設定（樓層、型態、可辦業務、開關） */
const SCP=[[1,'林大明'],[2,'陳怡君'],[3,'張志豪'],[4,'黃淑惠'],[5,'王小明'],[6,'李佩珊'],[7,'吳建宏'],[8,'劉雅婷'],[10,'鄭美玲'],[11,'許文彬'],[13,'郭俊傑'],[15,'曾國華']];
/* 各人員可辦業務（排班時每個時段指定一項） */
const SCB=[['失業給付','求職登記'],['失業給付'],['求職登記','職業訓練'],['職業訓練'],['失業給付','求職登記'],['職業訓練'],['求職登記'],['求職登記'],['雇主徵才'],['失業給付','求職登記'],['求職登記'],['移工業務']];
const SCD=['12/21（一）','12/22（二）','12/23（三）','12/24（四）','12/25（五）'];
function scCell(r,d,s){const [c]=SCP[r],sc=S.sc||{};
 if(r===6&&d===2&&s===1)return sc.saved?{c:12,ty:'現場',ch:1}:{c:2,ty:'現場',bad:1};
 if(r===1&&d===2&&s===1)return {c:2,ty:'預約',bad:!sc.saved};
 if((r===3&&d===4)||(r===9&&d===1&&s===0))return {ty:'請假'};
 if(r===10&&d===3&&s===1)return {ty:'支援',c:'台'};
 return {c,ty:(r+d+s)%4===0||r===1?'預約':'現場'}}
const scBiz=(r,d,s)=>{const v=scCell(r,d,s);if(v.ty==='請假')return '';if(v.ty==='支援')return '服務台協助';const b=SCB[r];return b[(d+s)%b.length]};
function aSched(){const sc=S.sc||(S.sc={sel:null,saved:0,pub:0,tab:0}),bad=!sc.saved;
 const bz=sc.bz||'all',CS={現場:'bg-notice',預約:'bg-appt',請假:'bg-leave text-white',支援:'bg-ok'};
 const cell=(r,d,s)=>{const v=scCell(r,d,s),k=`${r}-${d}-${s}`,on=sc.sel===k;return `<div data-act="sc:cell" data-k="${k}" class="rounded-lg py-1 px-1.5 text-center ${v.bad?'bg-alert-surface inset-ring-3 inset-ring-alert':CS[v.ty]}${bz!=='all'&&scBiz(r,d,s)!==bz?' opacity-30':''}${on?' outline-3 outline-ink outline-offset-1':''}"><div class="strong">${v.ty==='請假'?'假':v.ty==='支援'?'服務台':v.c+' 號'}</div><div class="body">${v.ty==='請假'?'請假':v.ty==='支援'?'支援':scBiz(r,d,s)}</div></div>`};
 const BZ=['失業給付','求職登記','職業訓練','雇主徵才','移工業務','服務台協助'];
 const bzRow=`<div class="row gap-2 flex-wrap items-center"><span class="body muted">業務類別</span>${[['all','全部']].concat(BZ.map(b=>[b,b])).map(([k,n])=>`<button class="chip ${bz===k?'':'s'} strong" data-act="sc:bz" data-k="${k}">${n}</button>`).join('')}<span class="flex-1"></span>${[['現場','bg-notice'],['預約','bg-appt'],['請假','bg-leave'],['服務台支援','bg-ok']].map(x=>`<span class="row body gap-1.5"><span class="size-4 rounded-sm ${x[1]}"></span>${x[0]}</span>`).join('')}</div>`;
 const grid=`<div class="dscroll"><div class="grid grid-cols-[120px_repeat(10,1fr)] gap-1.5 items-stretch">
   <div></div>${SCD.map(d=>`<div class="strong col-span-2 text-center py-1.5 px-0 bg-neutral-fill rounded-lg">${d}</div>`).join('')}
   <div class="body muted">人員</div>${SCD.map(()=>'<div class="body muted text-center">上午</div><div class="body muted text-center">下午</div>').join('')}
   ${SCP.map((p,r)=>bz!=='all'&&!SCD.some((_,d)=>scBiz(r,d,0)===bz||scBiz(r,d,1)===bz)?'':`<div class="strong flex items-center">${p[1]}</div>${SCD.map((_,d)=>cell(r,d,0)+cell(r,d,1)).join('')}`).join('')}</div></div>`;
 let side;
 if(sc.sel){const [r,d,s]=sc.sel.split('-').map(Number),v=scCell(r,d,s),fix=r===6&&d===2&&s===1;
  side=`<div class="row between"><span class="title">編輯排班</span><button class="cb strong" data-act="sc:cancel">關閉</button></div>
   <div class="g2"><div><div class="body muted">人員</div><div class="inp body">${SCP[r][1]}</div></div><div><div class="body muted">日期時段</div><div class="inp body">12/${21+d}（${'一二三四五'[d]}）${s?'下午':'上午'}</div></div></div>
   <div><div class="body muted">櫃臺</div><div class="inp body row between bg-white inset-ring-2 inset-ring-spot"><span>${fix?'12':v.c} 號櫃臺・1F</span><span>▾</span></div>${fix?'<div class="body text-success mt-1.5">✓ 12 號櫃臺這個時段空閒（原排 2 號，與陳怡君衝突）</div>':''}</div>
   <div><div class="body muted">服務型態</div><div class="row gap-2 mt-1.5">${['現場','預約','視訊','請假'].map(x=>`<span class="chip ${x===(v.ty==='支援'?'現場':v.ty)?'':'w'} strong">${x}</span>`).join('')}</div></div>
   <div><div class="body muted">業務類別</div><div class="row gap-2 mt-1.5 flex-wrap">${['失業給付','求職登記','職業訓練','雇主徵才','移工業務','服務台協助'].map(x=>{const on=x===(fix?'失業給付':scBiz(r,d,s));return `<span class="chip ${on?'':'w'} strong">${on?'✓ ':''}${x}</span>`}).join('')}</div></div>
   <div><div class="body muted">預約時段長度</div><div class="row gap-2 mt-1.5 flex-wrap">${[10,15,20,30,60].map(x=>`<span class="chip ${x===20?'':'w'} strong">${x} 分</span>`).join('')}</div></div>
   <div class="flex-1"></div><div class="row justify-end gap-2.5"><button class="cb strong" data-act="sc:cancel">取消</button><button class="cb y strong" data-act="sc:save">儲存</button></div>`}
 else{const inB=r=>bz==='all'||SCB[r].includes(bz),D=SCD.map((_,d)=>{const o={現場:[0,0],預約:[0,0],請假:0,支援:0};SCP.forEach((_,r)=>[0,1].forEach(s=>{const v=scCell(r,d,s),b=scBiz(r,d,s);if(v.ty==='請假'){if(inB(r))o.請假++}else if(v.ty==='支援'){if(bz==='all'||bz==='服務台協助')o.支援++}else if(bz==='all'||b===bz)o[v.ty][s]++}));return o});
  const sum=k=>D.reduce((a,o)=>a+(Array.isArray(o[k])?o[k][0]+o[k][1]:o[k]),0),mx=Math.max(1,...D.map(o=>Math.max(o.現場[0]+o.預約[0],o.現場[1]+o.預約[1])));
  const bar=(o,s)=>{const a=o.現場[s],b=o.預約[s];return `<div class="row gap-2 items-center"><span class="body muted w-9">${s?'下午':'上午'}</span><div class="flex-1 h-3.5 rounded-full bg-neutral-fill flex overflow-hidden"><div data-w="${a/mx*100}" class="bg-chart-walkin"></div><div data-w="${b/mx*100}" class="bg-chart-appt"></div></div><span class="strong w-14 text-right">${a+b} 人</span></div>`};
  side=`<div class="col gap-0.5"><span class="title">人力配置統計</span><span class="body muted">${bz==='all'?'全部業務':bz}・12/21–12/25・依左側篩選</span></div>
   <div class="col dscroll gap-3 flex-1 min-h-0">${SCD.map((d,i)=>`<div class="col gap-1"><span class="strong">${d}</span>${bar(D[i],0)}${bar(D[i],1)}</div>`).join('')}</div>
   <div class="row body gap-3.5"><span class="row gap-1.5"><span class="size-3.5 rounded-sm bg-chart-walkin"></span>現場</span><span class="row gap-1.5"><span class="size-3.5 rounded-sm bg-chart-appt"></span>預約</span><span class="body muted">每時段上線人數</span></div>
   ${bad?`<div class="row between bg-alert-surface rounded-xl py-2.5 px-3.5"><span class="col gap-0.5"><span class="strong">排班衝突 1 筆</span><span class="body">12/23（三）下午 吳建宏、陳怡君都排 2 號櫃臺</span></span><button class="cb strong" data-act="sc:cell" data-k="6-2-1">查看</button></div>`:''}
   ${sc.pub?'<div class="col gap-0.5 bg-appt rounded-xl py-3 px-4"><span class="strong">✓ 已發布・10:52</span><span class="body">已通知 12 位同仁；櫃台端登入時顯示自己的排班。</span></div>':`<span class="body muted">${bad?'有衝突時不能發布，請先調整。':'確認無誤後發布，同仁登入櫃台端會看到自己的排班。'}</span>`}`}
 const tab=sc.tab||0;
 const counters2=`<div class="dscroll"><table><tr><th>櫃臺</th><th>樓層</th><th>型態</th><th>可辦業務</th><th>目前候位</th><th>狀態</th></tr>${[[1,'失業給付、求職登記','隨到隨辦',3,1],[2,'失業給付','預約',2,1],[3,'求職登記、職業訓練','隨到隨辦',0,1],[4,'職業訓練','隨到隨辦',1,1],[5,'失業給付、求職登記','隨到隨辦',4,1],[6,'職業訓練','預約',0,1],[9,'失業給付','隨到隨辦',0,0],[12,'失業給付、求職登記','隨到隨辦',0,1],[14,'愛心服務櫃臺','隨到隨辦',2,0]].map(r=>`<tr><td class="strong">${r[0]} 號</td><td>1F</td><td>${r[2]}</td><td>${r[1]}</td><td>${r[3]} 人</td><td><span class="row gap-2"><span class="tgl ${r[4]?'on':''}"><span></span></span><span class="body">${r[4]?'開啟':'關閉'}</span>${!r[4]&&r[3]?'<span class="chip o strong">仍有候位，請先轉案</span>':''}</span></td></tr>`).join('')}</table></div>`;
 return `<div class="ct adm">${aTop('sched')}<div class="pg gap-6">
  <div class="col card2 flex-1 min-w-0 gap-3.5"><div class="row between"><span class="row gap-3"><span class="title">排班管理</span><span class="inp body row bg-white gap-3"><span>‹</span>115/12/21–12/25<span>›</span></span></span><span class="row gap-2.5"><button class="cb strong">複製上週排班</button><button class="cb ${bad||sc.pub?'':'y'} strong ${bad?'opacity-45 cursor-not-allowed':''}" ${bad?'':'data-act="sc:pub"'}>${sc.pub?'已發布':'發布排班'}</button></span></div>
   <div class="row gap-0 border-b-2 border-neutral-track">${['排班表','櫃臺設定'].map((x,k)=>`<button class="strong border-0 bg-transparent pt-2 px-5.5 pb-2.5 -mb-0.5 border-b-4 ${k===tab?'border-ink':'border-transparent text-muted'}" data-act="sc:tab" data-k="${k}">${x}</button>`).join('')}</div>
   ${tab?counters2:bzRow+grid}</div>
  ${tab?'':`<div class="col card2 w-115 gap-4">${side}</div>`}</div></div>`}
/* ───────── 接待臺：預約與候位總表 R-01、報到比對提醒 R-02、派案與轉案 R-03 ───────── */
const RCSTEPS=[
 {seg:'rlist',a:'接待臺總表：預約、已報到、未報到、候位用不同顏色區分；民眾說有 10:30 的預約，輸入身分證按「查詢」',go:'[data-act="rc:find"]',hl:'查詢'},
 {seg:'rmatch',rq:1,a:'查詢結果直接列在總表：系統比對預約與排班，原承辦陳怡君今天請假，提醒改派；在該列按「報到並派案」',go:'[data-act="rc:assign"]',hl:'「報到並派案」'},
 {seg:'rassign',rv:'assign',rq:1,rok:0,a:'派案：可選「單一服務櫃臺」（同業務）或「全中心」（所有櫃臺，可轉入其他業務）。可叫號的排最前面並預設選取（12 號謝欣怡），也可點選更換；填改派原因，按「確認派案」',go:'[data-act="rc:ok"]'},
 {seg:'rlist',rv:'done',rok:1,a:'已報到並派至 12 號櫃臺，各端同步更新。B110 的承辦臨時支援服務台，在那一列按「轉案」',go:'[data-act="rc:xfer"]',hl:'B110 的「轉案」'},
 {seg:'rassign',rv:'xfer',rok:1,a:'轉案：預設在「全中心」範圍，先排入原業務（求職登記）隊列，也可改選其他業務隊列或指定櫃臺；號碼不變，填轉案原因，按「確認轉案」',go:'[data-act="rc:xok"]'},
 {seg:'rlist',rv:'done',rok:1,rx:1,a:'B110 已轉案，看板、櫃臺端與手機進度頁同步。接著查本週預約情形，按「週」'},
 {seg:'rlist',rv:'done',rok:1,rx:1,rper:'w',a:'切到本週：數字與清單改成整週；再把範圍改成單一櫃臺'},
 {seg:'rlist',rv:'done',rok:1,rx:1,rper:'w',rsc:'one',a:'只看 5 號櫃臺本週的預約；最後篩出「逾時未報到」'},
 {seg:'rlist',rv:'done',rok:1,rx:1,rper:'w',rsc:'one',rf:'late',a:'逾時未報到的預約集中在這裡（還沒報到所以沒有號碼），可聯繫民眾確認是否改約'}];
function rcRows(nq){const r=S.rc||{},d=r.ok,x=r.x,w=(r.per||'d')!=='d';
 let L=[['08:30','A112','張○文','失業給付｜失業認定','預約','1 號・林大明','完成','—'],['09:00','A115','陳○宏','失業給付｜初次申請','預約','5 號・王小明','完成','—'],
 ['09:30','B102','黃○美','求職登記','預約','7 號・吳建宏','服務中','4 分'],
 x?['09:30','B110','張○文','求職登記','預約',rcDest(1)+'（轉案）','已報到','8 分',2]:['09:30','B110','張○文','求職登記','預約','8 號・劉雅婷','已報到','8 分',2],['09:30','A117','王○德','失業給付｜失業認定','預約','2 號・陳怡君','逾時未報到','—'],
 ['10:00','C205','李○安','職業訓練｜報名','預約','4 號・黃淑惠','逾時未報到','—'],['10:15','B128','吳○玲','求職登記','現場','—','候位','34 分'],
 ['10:20','A130','鄭○華','失業給付｜初次申請','現場','—','候位','23 分'],d?['10:30','A128','林○君','失業給付｜失業認定','預約',rcDest(0),'已報到','0 分',1]:['10:30','A128','林○君','失業給付｜失業認定','預約','2 號・陳怡君','未報到','—',1],
['11:00','A133','吳○玲','失業給付｜初次申請','預約','1 號・林大明','未報到','—'],['11:00','C211','蔡○明','職業訓練','現場','—','候位','18 分']];
 if(w)L=L.map((y,i)=>[`12/${21+(i%3)} ${y[0]}`,...y.slice(1)]).concat([['12/23 09:00','A141','周○妤','失業給付｜失業認定','預約','5 號・王小明','逾時未報到','—'],['12/24 14:00','A152','蔡○安','失業給付｜初次申請','預約','5 號・王小明','未報到','—'],['12/25 10:30','A160','許○誠','失業給付｜失業認定','預約','5 號・王小明','未報到','—']]);
 /* 未報到的預約還沒有號碼，報到或取號後才產生 */
 L=L.map(y=>y[6]==='未報到'||y[6]==='逾時未報到'?[y[0],'—',...y.slice(2)]:y);
/* 查詢後只列出結果 */
 if(r.q&&!r.ok&&!nq)L=L.filter(y=>y[2]==='林○君');
 if(r.as)L=L.map(y=>{const a=r.as[y[0]+y[2]];return a?[y[0],y[1],y[2],y[3],y[4],a.d+(a.xf?'（轉案）':''),y[6],y[7],y[8]]:y});
 if(r.sc==='one')L=L.filter(y=>y[5].startsWith('5 號'));/* 單一櫃臺示範：5 號 */
 return L}
const RCC={'完成':'s','服務中':'','已報到':'g','候位':'y','未報到':'w','逾時未報到':'o'};
const rTop=()=>`<div class="top"><div class="row">${brand()}<div class="tabs"><button class="tab strong on">預約與候位總表</button></div></div>
 <div class="row gap-4.5"><span class="chip s strong">接待臺・1F</span><span class="row body gap-2"><span class="dot bg-ok"></span>連線正常</span><span><span class="strong">林佳慧</span><br><span class="body muted">接待臺人員</span></span><button class="cb strong">登出</button></div></div>`;
function rMatch(){return `<div class="modal"><div class="dlg w-225">
 <div class="row between"><span class="title">報到比對</span><button class="cb strong" data-act="rc:close">關閉</button></div>
 <div class="row gap-3.5 items-baseline"><span class="display">林○君</span><span class="body">A22••••567・掃描身分證</span></div>
 <div class="card2 s gap-2.5 bg-appt"><span class="strong">此民眾有 10:30 失業給付預約</span>
  <div class="g2"><div><div class="body muted">預約業務</div><div class="inp body">失業給付｜失業認定（第 2 次）</div></div><div><div class="body muted">預約時段</div><div class="inp body">10:30–10:50・準時</div></div></div></div>
 <div class="row between bg-alert-surface rounded-xl py-3.5 px-4.5"><span class="col gap-0.5"><span class="strong">原承辦 陳怡君（2 號櫃臺）今天請假</span><span class="body">依排班，需改派給可辦失業給付的櫃臺</span></span><span class="chip o strong">需改派</span></div>
 <div class="g2"><div><div class="body muted">應備文件</div><div class="inp body">身分證、存摺、離職證明單</div></div><div><div class="body muted">備註</div><div class="inp body">民眾需輪椅協助，安排 1F 櫃臺</div></div></div>
 <div class="row justify-end gap-2.5"><button class="cb strong" data-act="rc:close">取消</button><button class="cb y strong h-14 py-0 px-8" data-act="rc:assign">確認報到並派案</button></div></div></div>`}
/* 派案與轉案的候選櫃臺：可叫號優先、其次候位少的；預設選第一順位，可點選更換 */
const RCN={4:'黃淑惠',23:'潘冠宇',24:'杜怡安',21:'江明哲',22:'游佳穎',1:'林大明',3:'張志豪',5:'王小明',7:'吳建宏',8:'劉雅婷',11:'許文彬',12:'謝欣怡',2:'陳怡君'};
/* 直接在總表列上派案／轉案：r.cur 為該列（時間＋姓名），選項另存於 r.g，不影響示範流程 */
const rcS=()=>{const r=S.rc||{};return r.cur?(r.g||(r.g={})):r};
const rcCase=()=>{const r=S.rc||{};return r.cur?rcRows().find(y=>y[0]+y[2]===r.cur):null};
const rcCB=xf=>{const c=rcCase();return c?c[3].split('｜')[0]:xf?'求職登記':'失業給付'};
const rcList=xf=>{const c=rcCase(),b=rcCB(xf),own=c?parseInt(c[5]):0;return RCALL.filter(x=>x[2].includes(b)).map(x=>[x[0],x[1],x[3],x[4],x[6]<0||(xf&&x[0]===own)?-1:0,0,x[5],b]).sort((a,b)=>(b[4]>=0)-(a[4]>=0)||(a[2]==='可叫號'?0:1)-(b[2]==='可叫號'?0:1)||a[3]-b[3])};
const rcPick=xf=>{const r=rcS();if(rcCase()){const v=xf?r.px:r.pa;return v||(rcList(xf).find(x=>x[4]>=0)||[0])[0]}return xf?(r.px||3):(r.pa||12)};
const rcAll=xf=>{const r=rcS();return (xf?(r.mx||'all'):r.ma)==='all'}; /* 轉案預設全中心 */ /* 範圍：單一服務櫃臺（同業務可辦）／全中心（所有櫃臺，可轉入其他業務） */
const RCALL=[[3,'張志豪','求職登記、職業訓練','可叫號',0,'1F'],[12,'謝欣怡','失業給付、求職登記','可叫號',0,'1F'],[23,'潘冠宇','移工業務','可叫號',0,'2F'],[5,'王小明','失業給付、求職登記','服務中',1,'1F'],[7,'吳建宏','求職登記','服務中',1,'1F'],[4,'黃淑惠','職業訓練','服務中',1,'1F'],[22,'游佳穎','求職登記','服務中',1,'2F'],[24,'杜怡安','職業訓練','服務中',1,'2F'],[11,'許文彬','失業給付、求職登記','服務中',2,'1F'],[21,'江明哲','失業給付','服務中',2,'2F'],[1,'林大明','失業給付、求職登記','服務中',3,'1F'],[2,'陳怡君','失業給付','請假',0,'1F',-1],[8,'劉雅婷','求職登記','支援服務台',0,'1F',-1]];
const rcBiz=(xf,pk)=>{const b=rcCB(xf),c=RCALL.find(x=>x[0]===pk);return !c||c[2].includes(b)?b:c[2].split('、')[0]};
/* 派案／轉案對象：指定櫃臺，或加入業務類別隊列（由可辦櫃臺依序叫號） */
const RCQ=[['失業給付',7,'約 25 分','1F','5 個櫃臺可辦'],['求職登記',12,'約 30 分','1F・2F','7 個櫃臺可辦'],['職業訓練',3,'約 10 分','1F・2F','2 個櫃臺可辦'],['移工業務',4,'約 15 分','2F','1 個櫃臺可辦'],['雇主徵才',1,'約 5 分','1F','1 個櫃臺可辦']];
const rcQ=xf=>{const r=rcS();return rcAll(xf)&&(xf?r.tx:r.ta)!=='ctr'}; /* 全中心預設加入原業務隊列；單一服務櫃臺只能指定櫃臺 */
const rcQB=xf=>{const r=rcS(),o=rcCB(xf);return (rcAll(xf)&&(xf?r.qx:r.qa))||o};
const rcDest=xf=>{const o=rcCB(xf);if(rcQ(xf))return `${rcQB(xf)}隊列`;const pk=rcPick(xf),b=rcBiz(xf,pk);return `${pk} 號・${RCN[pk]}`+(b!==o?`（轉入${b}）`:'')};
function rAssign(xf){const cs=rcCase(),pk=rcPick(xf),all=rcAll(xf),biz=rcCB(xf),q=rcQ(xf),qb=rcQB(xf),tb=q?qb:rcBiz(xf,pk),chg=tb!==biz;
 const C=all?RCALL.map((c,i)=>[c[0],c[1],c[3],c[4],c[6]<0||(cs&&xf&&c[0]===parseInt(cs[5]))?-1:c[0]===pk?1:0,i===0,c[5],c[2]]):cs?rcList(xf).map((c,i)=>[c[0],c[1],c[2],c[3],c[4]<0?-1:c[0]===pk?1:0,i===0,c[6],c[7]]):(xf?[[3,'張志豪','可叫號',0],[22,'游佳穎','服務中',1,0,'2F'],[7,'吳建宏','服務中',1],[11,'許文彬','服務中',2],[8,'劉雅婷','支援服務台',0,-1]]:[[12,'謝欣怡','可叫號',0],[5,'王小明','服務中',1],[11,'許文彬','服務中',2],[21,'江明哲','服務中',2,0,'2F'],[1,'林大明','服務中',3],[2,'陳怡君','請假',0,-1]]).map((c,i)=>[c[0],c[1],c[2],c[3],c[4]<0?-1:c[0]===pk?1:0,i===0,c[5]||'1F',biz]);
 const tg=`<span class="row gap-2">${[['one','單一服務櫃臺'],['all','全中心']].map(([k,n])=>`<button class="chip ${(all?'all':'one')===k?'':'s'} strong" data-act="rc:ms" data-k="${k}">${n}</button>`).join('')}</span>`;
 const row=c=>`<div class="row between rounded-xl py-2.5 px-4.5 ${c[4]>0?'bg-white inset-ring-3 inset-ring-ink':c[4]<0?'bg-neutral-fill text-muted':'bg-white inset-ring inset-ring-neutral-line'}" ${c[4]<0?'':`data-act="rc:pick" data-k="${c[0]}"`}><span class="row gap-3.5"><span class="strong w-22">${c[6]}・${c[0]} 號</span><span class="body w-14">${c[1]}</span><span class="chip ${c[4]<0?'w':c[2]==='可叫號'?'s':''} strong">${c[2]}</span>${all?`<span class="body ${c[7].includes(biz)?'':'muted'}">${c[7]}</span>`:''}</span><span class="row gap-3"><span class="body">候位 ${c[3]} 人</span>${c[4]>0?'':c[4]<0?`<span class="body">${xf&&c[0]===(cs?parseInt(cs[5]):8)?'原櫃臺':'無法'+(xf?'轉案':'派案')}</span>`:''}</span></div>`;
 const QL=all?RCQ:RCQ.filter(x=>x[0]===biz);
 const qrow=x=>{const on=x[0]===qb;return `<div class="row between rounded-xl py-3.5 px-4.5 bg-white ${on?'inset-ring-3 inset-ring-ink':'inset-ring inset-ring-neutral-line'}" data-act="rc:q" data-k="${x[0]}"><span class="row gap-3.5"><span class="strong w-30">${x[0]}</span><span class="body w-21">${x[3]}</span><span class="body muted">${x[4]}</span>${x[0]===biz?'<span class="chip y strong">原業務</span>':''}</span><span class="row gap-4"><span class="body">候位 ${x[1]} 人</span></span></div>`};
 return `<div class="modal"><div class="dlg w-310">
 <div class="row between"><span class="row gap-4"><span class="title">${xf?'轉案':'派案'}</span>${tg}</span><span class="body muted">${q?(all?'列出全中心各業務隊列，可轉入其他業務':`只列出「${biz}」隊列`):all?'列出全中心所有櫃臺，可轉入其他業務・可叫號優先':`只列出可辦「${biz}」的櫃臺・可叫號優先`}，點選可更換</span></div>
 <div class="row gap-6 items-stretch">
  <div class="col flex-1 gap-3 min-w-0">${all?`<div class="row between"><span class="row gap-0 bg-sunken rounded-full p-1">${[['ctr','指定櫃臺'],['q','加入業務隊列']].map(([k,n])=>`<button class="strong rounded-full py-2 px-5.5 ${(q?'q':'ctr')===k?'bg-white shadow-sm':''}" data-act="rc:tt" data-k="${k}">${n}</button>`).join('')}</span><span class="body muted">${q?'不指定人員，排入該業務隊列，由可辦櫃臺依序叫號':'直接派給指定櫃臺人員'}</span></div>`:''}
  <div class="col gap-2 ${all?'max-h-135 overflow-y-auto pr-2':''}">${q?QL.map(qrow).join(''):C.map(row).join('')}</div></div>
  <div class="col w-100 gap-3"><div class="col card2 s gap-1 py-3.5 px-4.5"><span class="body muted">案件</span><span class="title">${cs?`${cs[1]}　${cs[2]}`:xf?'B110　張○文':'A128　林○君'}</span><span class="body">${cs?`${cs[3]}・${cs[6]}・${cs[4]}${xf&&cs[5]!=='—'?'・原 '+cs[5].replace('・','櫃臺 '):''}`:xf?'求職登記・已報到・原 8 號櫃臺 劉雅婷':'失業給付｜失業認定・預約 10:30'}</span></div>
   <div class="col card2 s gap-1 py-3.5 px-4.5 bg-appt"><span class="body muted">${xf?'轉至':'派至'}</span>${q?`<span class="title">${qb} 隊列</span><span class="body">${(RCQ.find(x=>x[0]===qb)||RCQ[0])[3]}・候位 ${(RCQ.find(x=>x[0]===qb)||RCQ[0])[1]} 人・${xf?'保留原等候順位':cs&&cs[4]==='現場'?'依取號順序排入':'預約優先，排在隊列最前'}</span>`:`<span class="title">${pk} 號櫃臺・${RCN[pk]}</span><span class="body">${(C.find(c=>c[0]===pk)||C[0])[6]}・${xf?'保留原等候順位':cs&&cs[4]==='現場'?'依取號順序排入':'預約優先，排在下一位'}</span>`}</div>
   ${chg?`<div class="row between bg-notice rounded-xl py-3 px-4"><span class="col gap-0.5"><span class="strong">轉入其他業務</span><span class="body">${biz} → ${tb}・號碼不變</span></span><span class="chip y strong">換業務</span></div>`:''}
   <div><div class="body muted">${xf?'轉案原因':'改派原因'}</div><div class="inp body bg-white inset-ring-2 inset-ring-spot">${chg?'民眾需求改為'+tb:cs?(xf?'平衡各櫃臺等候':'依現場候位派案'):xf?'原承辦臨時支援服務台':'原承辦請假'}</div></div>
   <span class="body">號碼不變；看板、櫃臺 LED、語音廣播與手機進度頁同步更新。</span>
   <div class="flex-1"></div><button class="cb y strong h-14" data-act="${xf?'rc:xok':'rc:ok'}">${xf?'確認轉案':'確認派案'}</button><button class="cb strong" data-act="rc:close">返回</button></div></div></div></div>`}
function rDesk(){const r=S.rc||(S.rc={v:'list',f:'all',per:'d',sc:'all',x:0}),all=rcRows(),done=!!r.ok,per=r.per||'d',one=r.sc==='one';
 const FL={all:()=>1,wait:x=>x[6]==='未報到'||x[6]==='逾時未報到',late:x=>x[6]==='逾時未報到',queue:x=>x[6]==='候位',svc:x=>x[6]==='服務中'||x[6]==='已報到',done:x=>x[6]==='完成'};
 const bz=x=>x[3].split('｜')[0],BZ=ctr().order.filter(k=>k!=='appt'&&k!=='desk').map(k=>SV[k].zh),fb=r.fb||'all';
 const L=all.filter(FL[r.f]).filter(x=>fb==='all'||bz(x)===fb),cnt=k=>all.filter(FL[k]).filter(x=>fb==='all'||bz(x)===fb).length,cb=k=>all.filter(FL[r.f]).filter(x=>k==='all'||bz(x)===k).length;
 const FS=[['all','全部'],['wait','未報到'],['late','逾時未報到'],['queue','候位'],['svc','已報到・服務中'],['done','完成']],FB=[['all','全部']].concat(BZ.map(b=>[b,b]));
 const dd=(id,lab,O,cur,n)=>{const on=r.fo===id,c=O.find(o=>o[0]===cur)||O[0];return `<span class="relative"><button class="inp body row bg-white gap-2.5 ${id==='s'?'min-w-62.5':'min-w-57.5'} justify-between ${cur!=='all'?'inset-ring-2 inset-ring-ink':''}" data-act="rc:fo" data-k="${id}"><span><span class="muted">${lab}</span>　<span class="strong">${c[1]}</span></span><span>${on?'▴':'▾'}</span></button>${on?`<div class="col ddm">${O.map(o=>`<button class="row between body py-2.5 px-3.5 rounded-lg gap-6 whitespace-nowrap ${o[0]===cur?'bg-sunken font-bold':''}" data-act="rc:${id==='s'?'f':'fb'}" data-k="${o[0]}"><span>${o[0]===cur?'✓ ':''}${o[1]}</span><span class="muted">${n(o[0])}</span></button>`).join('')}</div>`:''}</span>`};
 const asg=x=>(r.as||{})[x[0]+x[2]],act=x=>x[8]===1&&x[6]==='未報到'?(r.q?'<button class="cb y strong" data-act="rc:assign">報到並派案</button>':''):x[6]==='候位'&&!asg(x)?`<button class="cb strong" data-act="rc:open" data-k="0|${x[0]+x[2]}">派案</button>`:x[6]==='已報到'||x[6]==='候位'?`<button class="cb strong" data-act="${x[8]===2&&!r.x&&!asg(x)?'rc:xfer':'rc:open'}" data-k="1|${x[0]+x[2]}">轉案</button>`:'';
 const PN={d:'今日',w:'本週',m:'本月',y:'年度'}[per],K=one?{d:[6,4,2,3],w:[28,20,8,3],m:[118,96,22,3],y:[1360,1290,70,3]}[per]:{d:[24,done?16:15,done?6:7,23],w:[118,82,36,23],m:[486,431,55,23],y:[5320,5102,218,23]}[per];
 const C=counters().slice(0,20).map(c=>c[0]===2?[2,'off']:c[0]===5?[5,'svc','A127']:c[0]===13?[13,'svc','B124']:c);
 return `<div class="ct adm">${rTop()}<div class="pg gap-6">
  <div class="col flex-1 gap-4 min-w-0">
   ${r.msg?`<div class="strip bg-appt text-ink"><span class="strong">✓ ${r.msg}，號碼不變；看板、櫃臺端與手機進度頁已同步</span></div>`:r.x?`<div class="strip bg-appt text-ink"><span class="strong">✓ B110 張○文 已由 8 號轉至 ${rcDest(1)}，號碼不變；看板、櫃臺端與手機進度頁已同步</span></div>`:done?`<div class="strip bg-appt text-ink"><span class="strong">✓ A128 林○君 已報到，派至 ${rcDest(0)}；看板、櫃臺端與手機進度頁已同步</span></div>`:''}
   <div class="row between"><span class="row gap-2.5"><span class="title">預約與候位總表</span>${[['all','全中心'],['one','單一櫃臺']].map(([k,n])=>`<button class="chip ${(r.sc||'all')===k?'':'s'} strong" data-act="rc:sc" data-k="${k}">${n}</button>`).join('')}${one?'<span class="inp body bg-white">5 號櫃臺・王小明 ▾</span>':''}</span><span class="row gap-2">${[['d','日'],['w','週'],['m','月'],['y','年']].map(([k,n])=>`<button class="chip ${per===k?'':'s'} strong border-0 min-w-11 justify-center" data-act="rc:per" data-k="${k}">${n}</button>`).join('')}<span class="inp body bg-white">${{d:'115/12/21',w:'115/12/21–12/27',m:'115 年 12 月',y:'115 年'}[per]}</span></span></div>
   <div class="row gap-4">${[[PN+'預約',K[0],'人'],['已報到',K[1],'人'],['未報到',K[2],'人',`逾時 ${rcRows(1).filter(FL.late).length}`],['現場候位',K[3],'人']].map(x=>`<div class="card2 s flex-1 gap-0.5 py-3 px-5.5"><span class="row between"><span class="body">${x[0]}</span>${x[3]?`<span class="chip o strong py-0 px-2.5">${x[3]}</span>`:''}</span><span><span class="display">${x[1]}</span> <span class="strong">${x[2]}</span></span></div>`).join('')}</div>
   <div class="card2 flex-1 min-h-0 gap-3">
    <div class="row gap-2.5"><span class="inp body row flex-1 bg-white gap-2.5 inset-ring-2 inset-ring-success"><svg width="18" height="18" viewBox="0 0 20 20"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>${r.q?'A22••••567':'<span class="muted">輸入身分證字號、姓名或號碼</span>'}</span><button class="cb k strong" ${done?'':'data-act="rc:find"'}>查詢</button></div>
    <div class="row between"><span class="row gap-2.5">${dd('b','業務類別',FB,fb,cb)}${dd('s','服務狀態',FS,r.f||'all',cnt)}${(r.f&&r.f!=='all')||fb!=='all'?'<button class="cb strong" data-act="rc:fx">清除篩選</button>':''}</span><span class="body muted">共 ${L.length} 筆</span></div>
    ${r.q&&!r.ok?`<div class="row between bg-alert-tint rounded-xl py-3 px-4.5 gap-4 inset-ring inset-ring-alert-tint-line"><span class="col gap-0.5"><span class="strong">查詢結果：林○君（A22••••567）今天 10:30 有失業給付預約・尚未報到</span><span class="body">比對排班：原承辦 陳怡君（2 號櫃臺）今天請假，報到時需改派</span></span><span class="row gap-2.5"><span class="chip o strong">需改派</span><button class="cb strong" data-act="rc:qx">清除查詢</button></span></div>`:''}
    <div class="dscroll"><table><tr><th>時間</th><th>號碼</th><th>民眾</th><th>業務</th><th>來源</th><th>指定櫃臺・人員</th><th>狀態</th><th>等候</th><th></th></tr>${L.map(x=>`<tr class="${x[4]==='預約'?'ap':''}"><td>${x[0]}</td><td class="title">${x[1]}</td><td>${x[2]}</td><td>${x[3]}</td><td><span class="chip s strong">${x[4]}</span></td><td>${x[5]}</td><td><span class="chip ${RCC[x[6]]} strong">${x[6]}</span></td><td>${parseInt(x[7])>=30?`<span class="chip o strong">${x[7]}</span>`:parseInt(x[7])>=15?`<span class="chip y strong">${x[7]}</span>`:x[7]}</td><td class="text-right py-1.5 px-3.5">${act(x)}</td></tr>`).join('')}</table></div></div></div>
  <div class="col card2 s w-105 gap-3"><div class="row between"><span class="title">櫃臺狀態・1F</span><span class="body muted">派案時參考</span></div>
   <div class="grid grid-cols-4 gap-2">${C.map(c=>{const [n,s,no]=c;return `<div class="mc ${s}"><div class="strong">${n} 號</div><div class="body">${s==='svc'||s==='bell'||s==='going'?no:s==='idle'?'可叫號':s==='pause'?'暫停':n===2?'請假':'離線'}</div></div>`}).join('')}</div>
   <div class="row body gap-3 flex-wrap">${[['','服務中'],['free','可叫號'],['pause','暫停'],['off','離線']].map(x=>`<span class="row gap-1.5"><i class="sw ${x[0]}"></i>${x[1]}</span>`).join('')}</div>
   <div class="flex-1"></div><span class="body muted">預約民眾到接待臺報到後，系統比對預約與承辦排班；承辦不在時提醒改派。所有入館民眾都要報到或取號才計入來客數。</span></div></div>
  ${r.v==='match'?rMatch():r.v==='assign'?rAssign():r.v==='xfer'?rAssign(1):''}</div>`}
DEV.desk=()=>rDesk();
DEV.admin=()=>{const m=S.mv;return m==='sched'?aSched():m==='help'?aHelp():m==='query'?aQuery():m==='report'?aReport():m==='rec'?aRec():aLive()};
DEV.counter=()=>{if(S.view==='people')return peoplePage();const p=S.phase,i=pi(p),s=SV[S.svc],it=curIt(),nm=(s.tzh||s.zh)+'｜'+it[0],appt=S.no==='A128';
 const afterDocs=hasSign()?'push':'close';
  if(isPre(p)){const bs=SV.cash,bn=bs.zh+'｜'+bs.items[1][0],d=new Date(),day=`${d.getMonth()+1}/${d.getDate()}（${'日一二三四五六'[d.getDay()]}）`,done=p==='booked',f=(l,v)=>`<div><div class="body muted">${l}</div><div class="inp body">${v}</div></div>`;
   const form=`<div class="col card2 flex-1"><div class="row between"><span class="title">協助預約</span><span class="chip ${done?'y':'s'} strong">${done?'✓ 預約已建立':'僅服務人員可建立'}</span></div>
    <div class="g2">${f('姓名',mask())}${f('身分證字號','A12••••789')}${f('辦理業務',bn)}${f('聯絡電話','0912-•••-678')}${f('預約日期',day)}${f('辦理地點','竹北就業中心・'+bs.floor)}</div>
    <span class="strong">預約時段</span><span class="row gap-2">${['10:00','10:30','11:00','11:30','14:00','14:30'].map(t=>`<span class="chip strong ${t==='10:30'?'y':'s'}">${t}${t==='10:00'?'・已滿':''}</span>`).join('')}</span>
    ${f('應備文件（會印在預約單上）',bs.docs)}<div class="flex-1"></div>
    <div class="row justify-end gap-2.5">${done?'<button class="cb strong" data-act="ph:book">修改預約</button><button class="cb strong" data-act="ph:wait">回到叫號</button>':'<button class="cb strong" data-act="ph:wait">取消</button><button class="cb y strong" data-act="ph:booked">建立預約，產生預約單</button>'}</div></div>`;
   const side=done?`<div class="col card2 s w-120"><div class="row between"><span class="title">預約單</span><button class="cb y strong">列印預約單</button></div>
     <div class="slip"><span class="body muted">勞動部勞動力發展署桃竹苗分署</span><span class="title">竹北就業中心　預約單</span><span class="strong">${mask()}　${bn}</span><span class="body">時段　${day} 10:30<br>地點　竹北就業中心・${bs.floor}<br>請帶　${bs.docs}</span><div class="qrbox"><i></i></div><span class="body">預約當天到中心，用手機掃描 QR Code，查看您的號碼並報到。</span></div><div class="flex-1"></div></div>`
    :`<div class="col w-120"><div class="card2 s"><span class="strong">${day} 預約狀況</span>${[['10:00','已滿（3／3）'],['10:30','尚餘 2 位'],['11:00','尚餘 3 位'],['11:30','尚餘 1 位']].map(x=>`<div class="row between"><span class="body">${x[0]}</span><span class="strong">${x[1]}</span></div>`).join('')}</div>
     <div class="card2 hl"><span class="row strong gap-2"><span class="dot"></span>預約流程</span><span class="body">預約只能由服務人員在這裡建立。建立後系統產生預約單，民眾當天用手機掃描預約單上的 QR Code，查看號碼並報到。</span></div><div class="flex-1"></div></div>`;
   return `<div class="ct">${cTop('book')}<div class="pg">${form}${side}</div></div>`}
 if(i<=pi('xfer')||p==='end'){
  const mine=i<=1,xf=mine&&!!S.leg,lost=p==='missed'||p==='back',late=!!(S.persona&&S.steps[S.step]&&S.steps[S.step].late);
  const rows=[['B320','失業給付｜初次申請','現場','過號','取號 10:15','12 分',0],(lost?[tno(),nm,'現場',p==='back'?'過號・已回來':'過號','叫號 10:32・保留至 11:02','14 分',1]:[mine?tno():'B128',mine?nm:'失業給付｜失業認定',xf?'轉案':appt||!mine?'預約':'現場',appt||!mine?'已報到':'候位',xf?'取號 10:24・轉案 10:41':appt||!mine?'預約 10:30・報到 10:21':'取號 10:24',xf?'17 分':'06 分',mine?1:2]),['B129','失業給付｜失業認定','現場','候位','取號 09:52','35 分',0],['—','失業給付｜給付諮詢','預約','預約未報到','預約 11:30','—',2]]; /* 未報到還沒有號碼 */
  const two=(a,b)=>`<div class="row gap-3">${a}${b}</div>`;
  const hero=lost?`<div><div class="row gap-3"><span class="body">目前服務</span><span class="chip o strong">${p==='back'?'過號・已回來報到':'已過號・號碼保留 30 分鐘'}</span></div><div class="display">${p==='back'?tno()+' 已回來報到':'可叫下一號'}</div><div class="body">${p==='back'?'系統已排在目前這一位之後，按「重新叫號」請他到櫃臺':tno()+' 已移入過號保留；民眾回來報到後不用重新取號'}</div></div><div class="col w-110">${p==='back'?`<button class="cb y big title" data-act="ph:call">重新叫號　${tno()}</button>`:'<button class="cb y big title">叫下一號</button>'}${two('<button class="cb strong flex-1">暫停服務</button>','<button class="cb strong flex-1">人工取號</button>')}</div>`
   :i<=1||p==='end'?`<div><div class="body">目前服務</div><div class="display">${p==='end'?'已結案，可叫下一號':'尚未叫號'}</div><div class="body">候位 ${rows.length} 位・最久已等 35 分</div></div><div class="col w-110"><button class="cb y big title" data-act="ph:call">叫下一號${mine?'　'+tno():''}</button>${two('<button class="cb strong flex-1">暫停服務</button>','<button class="cb strong flex-1">人工取號</button>')}</div>`
   :p==='call'?`<div><div class="row gap-3"><span class="body">目前服務</span><span class="chip ${late?'o':'y'} strong">${late?'已叫號 3 分鐘・民眾未到':'已叫號・等待民眾到櫃臺'}</span></div><div class="num">${tno()}</div><div class="title">${nm}</div><div class="body mt-2.5">叫號 1 分鐘後自動再叫一次；3 分鐘未到會提醒，可按「過號」</div></div><div class="col w-110"><button class="cb y big title" data-act="ph:serve">開始服務</button>${two('<button class="cb strong flex-1" data-act="ph:call">重新叫號</button>','<button class="cb strong flex-1" data-act="ph:missed">過號</button>')}</div>`
   :`<div><div class="row gap-3"><span class="body">目前服務</span><span class="chip strong bg-success"><span class="dot bg-white"></span>服務中</span></div><div class="num">${tno()}</div><div class="title">${nm}</div><div class="row body gap-3.5 mt-2.5"><span>${appt?'預約 10:30':'現場取號'}</span><span>已服務 02:10</span>${recCtl()}</div></div><div class="col w-110"><button class="cb y big title" data-act="ph:profile">民眾資料</button>${two('<button class="cb strong flex-1">暫停服務</button>','<button class="cb strong flex-1" data-act="ph:xfer">轉案</button>')}</div>`;
  return `<div class="ct">${cTop('serve')}<div class="pg"><div class="col flex-1">
   <div class="hero">${hero}</div>
   <div class="card2 flex-1"><div class="row between"><span class="row gap-3.5 items-baseline"><span class="title">候位清單</span><span class="body muted">共 ${rows.length} 位・預約 2・現場 2</span></span><span class="row gap-1.5"><span class="chip strong">全部</span><span class="chip s strong">預約</span><span class="chip s strong">現場</span></span></div>
    <table><tr><th>號碼</th><th>業務</th><th>來源</th><th>報到狀態</th><th>時間</th><th>已等候</th><th></th></tr>${rows.map(r=>`<tr class="${r[6]===1?'me':r[6]===2?'ap':''}"><td class="title">${r[0]}</td><td>${r[1]}</td><td><span class="chip s strong">${r[2]}</span></td><td><span class="chip strong ${r[3].startsWith('過號')?'o':r[3]==='已報到'?'y':'s'}">${r[3]}</span></td><td class="muted">${r[4]}</td><td class="strong">${r[5]}</td><td class="text-right">${r[3]==='預約未報到'?'':`<button class="cb strong" ${r[6]===1?'data-act="ph:call"':''}>${r[3].startsWith('過號')?'重新叫號':'指定叫號'}</button>`}</td></tr>`).join('')}</table></div></div>
   <div class="col w-105"><div class="card2 s"><span class="strong">我的狀態</span><span class="row gap-1.5"><span class="chip strong">上線服務</span><span class="chip w strong">暫停</span><span class="chip w strong">離線</span></span><span class="body muted">今日排班：現場服務・08:30–17:30</span></div>
    ${myToday(rows.length)}
    <div class="flex-1"></div>${['new','open','assign'].includes(S.sos)?'<div class="card2 s bg-alert-surface gap-1.5"><span class="strong">已送出緊急求助</span><span class="body">已通知中心主管；60 秒內沒有回應會自動通知代理主管。</span></div><button class="cb strong" data-act="sos:cancel">取消求助</button>':S.sos==='going'?'<div class="card2 s bg-alert-surface gap-1.5"><span class="strong">陳主任前往協助中</span><span class="body">請稍候，主管正在前往 5 號櫃臺。</span></div>':`<button class="cb al strong" data-act="sos:new">緊急求助</button>`}</div></div>${p==='xfer'?xferModal():''}${S.recAsk?recModal():''}</div>`}
 const inp=(l,v)=>`<div><div class="body muted">${l}</div><div class="inp body">${v}</div></div>`;
 let body;
 if(p==='profile') body=profileBody(nm,s,it,appt,afterDocs,inp);
 else if(p==='ocr') body=ocBody(afterDocs);
 else if(['push','agree','sign','signed'].includes(p)){const docs=signDocs(),done=p==='signed',si=pi(p),one=!S.multi&&si>=pi('sign'),sk=Math.min(S.sk,docs.length-1);
  const dst=k=>done||(one&&k<sk)?['✓ 已簽署','s']:p==='push'?['待推送','w']:p==='agree'?['民眾檢視中','y']:one?(k===sk?['民眾簽署中','y']:['待簽名','w']):['等待簽名','y'];
  const act=p==='push'?'<button class="cb y big title" data-act="ph:agree">推送到民眾端</button>':p==='agree'?'<button class="cb y big title" data-act="ph:sign">民眾同意一簽多頁</button><button class="cb strong" data-act="one">民眾不同意，改逐份簽署</button>':p==='sign'?`<button class="cb big title">${one?`等待簽名・第 ${sk+1}／${docs.length} 份`:'等待民眾簽名'}</button>`:'<button class="cb y big title" data-act="ph:close">套印機關印章，下一步</button>';
  const tip=p==='push'?'確認文件與帶入的資料無誤後，推送到民眾端螢幕。':p==='agree'?'民眾檢視完文件、口頭同意後，按「民眾同意一簽多頁」，民眾端會同步打勾；民眾不同意時改為逐份簽署。':p==='sign'?(one?'民眾未同意一簽多頁，改為逐份簽署：民眾端依序顯示每份文件，每份都在簽名板簽一次，系統會記錄民眾未同意。':'民眾端已顯示同意，請民眾在簽名板簽名。'):'簽名已回傳，套印機關印章後存成 PDF。';
  body=`${signLR(p)}
  <div class="col card2 s w-85"><span class="title">簽署進度</span>${czThumb(p)}${[['推送到民眾端',si>=pi('agree')],[one?'改為逐份簽署':'同意一簽多頁',si>=pi('sign')],['民眾簽名',done],['套印印章、存 PDF',0]].map(x=>`<div class="tl"><span class="tick ${x[1]?'':'off'} size-6">${x[1]?ico('check',14):''}</span><span class="${x[1]?'strong':'body'}">${x[0]}</span></div>`).join('')}<span class="body">${tip}</span><div class="flex-1"></div>${act}</div>`}
 else body=`<div class="col card2 flex-1 max-w-225 mx-auto"><span class="title">結案登錄</span>${[['身分確認',1],['文件拍攝',hasOcr()],['文件簽署',hasSign()],['錄音存檔',S.rec]].map(x=>`<div class="row between inp"><span class="strong">${x[0]}</span><span class="chip strong ${x[1]?'s':'w'}">${x[1]?'✓ 完成':x[0]==='錄音存檔'?'已取消錄音':'本次不需要'}</span></div>`).join('')}<span class="strong">服務結果</span><span class="row gap-2"><span class="chip strong">已完成</span><span class="chip s strong">需補件</span><span class="chip s strong">轉介其他單位</span><span class="chip s strong">另約時間</span></span>${inp('備註',af().memo||'（選填）')}<div class="flex-1"></div><div class="row justify-end gap-2.5"><button class="cb strong" data-act="ph:profile">返回修改</button><button class="cb y strong" data-act="ph:end">儲存並結案</button></div></div>`;
 return `<div class="ct">${cTop(['push','agree','signed'].includes(p)?'sign':p==='close'?'':p)}<div class="pg flex-col gap-4.5">${cStrip()}<div class="row flex-1 min-h-0 gap-6 items-stretch">${body}</div></div></div>`};

/* 角色旅程：取號機步驟＋取號之後
   by＝這一步是別的裝置上的按鈕觸發的（列在流程清單裡，讓人看得出畫面為什麼變了） */
function tail(a,out){const n=a.n||{},sv=SV[a.svc],fl=sv.floor,cl=sv.cn?sv.cn+' 號櫃臺':'服務台',who=sv.cn?'就服員':'服務台人員';
 if(!a.pcheck)out.push({d:'board',p:'wait',a:n.wait||`到 ${fl} 等候區，從電子看板確認目前叫到幾號`}); /* pcheck：已用手機掃預約單報到，直接接手機進度頁 */
 if(a.phone){out.push({d:'phone',p:'wait',a:n.pwait||'掃號碼單上的 QR Code，用手機看前方人數'});out.push({d:'phone',p:'near',a:'剩 3 位時手機提醒，回到等候區'});}
 out.push({d:'counter',p:'wait',a:`${who}在櫃臺端看候位清單，按「叫下一號」`});
 out.push({d:a.phone?'phone':'board',p:'call',by:'看板、語音廣播、櫃臺 LED 與手機同步叫號',a:n.call||`叫到自己的號碼，前往 ${cl}`});
 if(a.miss){ /* 過號：號碼保留、報到後由就服員重新叫號，不用重新取號 */
  out.push({d:'counter',p:'call',late:1,a:'沒有人到櫃臺。叫號 1 分鐘後系統自動再叫一次；3 分鐘仍未到，櫃臺端提醒就服員'});
  out.push({d:'counter',p:'missed',a:'就服員按「過號」：號碼移入過號保留（30 分鐘），櫃臺接著叫下一號'});
  out.push({d:'board',p:'missed',a:n.missed||'回到等候區，看板上已經沒有自己的號碼'});
  out.push({d:'phone',p:'missed',a:'掃號碼單上的 QR Code，手機顯示「已過號，號碼保留中」，不用重新取號'});
  out.push({d:'phone',p:'back',a:'按「我回來了」報到（沒有手機的人到服務台報到）'});
  out.push({d:'counter',p:'back',a:'櫃臺端看到「過號・已回來」，目前這一位辦完後按「重新叫號」'});
  out.push({d:'board',p:'call',a:`看板再次推入自己的號碼，前往 ${cl}`});}
 out.push({d:'citizen',p:'call',a:'走到櫃臺，民眾端螢幕顯示自己的號碼，確認沒有走錯'});
 out.push({d:'counter',p:'call',arrive:1,a:`櫃臺端顯示「已叫號・等待民眾到櫃臺」；民眾到了，${who}核對號碼`});
 out.push({d:'counter',p:'serve',a:`${who}按「開始服務」，開始錄音；民眾不同意錄音時按「取消錄音」`});
 if(a.then){out.push({d:'counter',p:'xfer',a:a.then.n.pick||`${who}按「轉案」，選擇要轉往的櫃臺`});out.push({d:'board',p:'wait',leg:1,a:a.then.n.xfer});tail(a.then,out);return;}
 const NO=a.no||'這個號碼';
 const ap=a.no==='A128',P=(o)=>out.push({d:'counter',p:'profile',...o});
 /* 有預約：預約時已輸入身分證，系統自動帶出。現場取號：沒有身分資料，就服員查詢後帶入，查不到再新增 */
 if(ap) P({bk:0,a:a.wrong?`系統依預約資料自動帶出；民眾說不是他（代辦或預約時身分證輸入錯誤），${who}按「資料不符，重新查詢」`:a.edit?`系統依預約資料自動帶出；民眾說手機換號了，${who}按「編輯」`:n.profile||`預約時已輸入身分證，系統自動帶出民眾資料，${who}確認資料與本次服務項目`});
 else{P({pm:'pick',a:`現場取號沒有民眾資料，${who}按「查詢民眾」`});
  if(a.nf){P({pm:'pick',view:1,pq:{empty:1},a:'輸入手機號碼查詢，查無符合資料（第一次來）；按「新增民眾資料」'});
   P({pm:'pick',view:1,pq:{mode:'new'},a:'填寫基本資料（身分證字號自動查重），按「建立並帶入本次服務」'});
   P({pm:'created',bk:'new',a:`自動回到服務畫面，新資料已綁定 ${NO}，確認本次服務項目`});}
  else{P({pm:'pick',view:1,a:'輸入姓名、手機或身分證字號，找到民眾並核對後按「帶入本次服務」'});
   P({pm:'bound',bk:0,a:a.wrong?`回到服務畫面；民眾說帶入的不是他（同名同姓），${who}按「資料不符，重新查詢」`:a.edit?`回到服務畫面，資料已綁定；民眾說手機換號了，${who}按「編輯」`:n.profile||`自動回到服務畫面，資料已綁定 ${NO}，確認本次服務項目`});}}
 if(a.wrong){P({view:1,bk:0,pq:{sel:1},a:'查到正確的民眾，按「改為本次服務對象」；系統記錄更換前後的民眾'});
  P({pm:'rebound',bk:1,a:`自動回到服務畫面，${NO} 改綁正確的民眾，服務歷程記錄這次更換`});}
 if(a.edit){P({pm:'edit',bk:0,a:'修改聯絡電話（身分證字號不可改），按「儲存變更」'});
  P({pm:'saved',bk:0,a:'系統記錄修改人、時間與修改欄位，服務歷程多一筆「資料異動」'});}
 if(a.ocr)out.push({d:'counter',p:'ocr',a:`依應備文件清單逐項拍攝：拍一份、核對辨識欄位、帶入申請書，再拍下一份`});
 if(a.sign&&sv.sign){out.push({d:'counter',p:'push',a:`${who}確認要簽的文件，按「推送到民眾端」`});out.push({d:'citizen',p:'agree',a:'民眾端螢幕顯示文件與帶入的資料，民眾檢視內容'});if(a.nomulti){out.push({d:'counter',p:'agree',a:`民眾不同意一簽多頁，${who}按「民眾不同意，改逐份簽署」`});
   sv.sign.forEach((d,k)=>out.push({d:'citizen',p:'sign',one:1,k,a:`逐份簽署第 ${k+1}／${sv.sign.length} 份：民眾端顯示「${d}」，在簽名板簽名`}));
   out.push({d:'counter',p:'signed',one:1,a:`${sv.sign.length} 份文件都已簽名回傳，套印機關印章並存檔`});}
  else{out.push({d:'counter',p:'agree',a:`民眾口頭同意後，${who}按「民眾同意一簽多頁」（同意一簽多頁）`});out.push({d:'citizen',p:'sign',a:n.sign||'民眾端顯示已同意，在簽名板簽名'});
  if(a.resign){out.push({d:'citizen',p:'sign',a:'簽完發現簽歪了，在簽名板按「清除」再簽一次，按「確認」送出'});}
  out.push({d:'counter',p:'signed',a:'簽名回傳，套印機關印章並存檔'});}}
 out.push({d:'counter',p:'close',a:`${who}登錄服務結果並結案`});
 out.push({d:'citizen',p:'end',a:n.end||'服務完成，帶走證件離開'});
}
function journey(P){if(P.rcp)return RCSTEPS.map(s=>({d:'desk',p:'serve',...s}));if(P.mgr)return MGRSTEPS.map(s=>({d:'admin',p:'serve',...s}));const a=P.af,out=((a&&a.before)||[]).map(x=>({...x})).concat(P.steps.map(s=>({d:'kiosk',...s})));if(!a)return out;(a.pre||[]).forEach(x=>out.push({...x,pre:1}));tail(a,out);
 // 轉案後第二段的第一步已由轉案步驟取代，移除重複的等候步驟
 for(let k=out.length-1;k>0;k--)if(out[k].d==='board'&&out[k].p==='wait'&&out[k-1].leg)out.splice(k,1);
 /* 綁定的民眾延續到之後的步驟；預約者一開始就已綁定 */
 let b=a.no==='A128'?0:null;out.forEach(st=>{if(st.bk!==undefined)b=st.bk;else if(b!=null&&st.d!=='kiosk')st.bk=b});
 return out}
/* 流程分段：報到取號、等候叫號、轉案、臨櫃服務、文件拍攝、電子簽章、結案 */
const FLOWN={rlist:'預約與候位總表',rmatch:'報到比對',rassign:'派案與轉案',mon:'即時監控',help:'求助通知',sched:'排班管理',arec:'錄音調閱',book:'協助預約',take:'取號報到',wait:'等候叫號',xfer:'轉案',serve:'臨櫃服務',scan:'文件拍攝',sign:'電子簽章',close:'結案'};
function flowOf(s){if(s.d==='admin'||s.d==='desk')return s.seg;if(s.d==='kiosk'||s.pre||s.p==='appt')return 'take';const p=s.p;
 if(p==='book'||p==='booked')return 'book';
 if(p==='xfer'||s.leg)return 'xfer';
 if(['wait','near','call','missed','back'].includes(p))return s.d==='citizen'||s.arrive?'serve':'wait';
 return p==='serve'||p==='profile'?'serve':p==='ocr'?'scan':['push','agree','sign','signed'].includes(p)?'sign':'close'}
/* 下一步要按的按鈕：照目前這一步與下一步，從畫面上找出會把流程往下帶的那一顆 */
function hotEl(){const c=S.steps[S.step],n=S.steps[S.step+1];if(!S.persona||!c||!n)return null;let sel;
 if(c.d==='kiosk'){if(S.dev!=='kiosk'||S.screen!==c.s||n.d!=='kiosk'||['printing','scanning'].includes(c.s))return null;
  sel=c.s==='idinput'?'[data-act="submit"]':n.s==='sub'?`[data-act="svc:${c.s==='desk'?'desk':n.svc}"]`:n.s==='printing'?`[data-act="item:${n.item}"]`:n.s==='scanning'?'.scan-dir':`[data-act="go:${n.s}"]`;
  return stage.querySelector('.body-area '+sel)||stage.querySelector(sel)}
 if(c.d==='admin'||c.d==='desk'){if(S.dev!==c.d||!c.go)return null;return stage.querySelector(c.go)}
 if(S.dev!==c.d||S.phase!==c.p||n.d==='kiosk')return null;
 sel=n.p==='profile'&&c.p==='profile'?(n.view&&!c.view?'[data-act="pq:svc"]':n.view?'[data-act="pp:new"]':c.view?'[data-act^="pb:"]':`[data-act="pm:${n.pm}"]`):n.one&&c.p==='agree'?'[data-act="one"]':n.leg?'[data-act="transfer"]':c.p==='appt'?'[data-act="checkin"]':c.d==='phone'&&c.p==='call'&&n.d==='citizen'?'[data-act="ph:serve"]':`[data-act="ph:${n.p}"]`;
 const m=[...stage.querySelectorAll(sel)].filter(e=>!e.closest('.top'));
 return m.find(e=>e.classList.contains('big'))||m[m.length-1]||null}
const hotLabel=el=>el.matches('.scan-dir')?'模擬掃描':((el.querySelector('.title')||el).textContent||'').replace(/\s+/g,' ').trim();


applyCtr();
function render(){
  stage.lang=S.lang==='en'?'en':'zh-Hant';
  paint();
  if(S.dev==='board')bdMotion();
  {const h=hotEl();S.hot=h?hotLabel(h):null;if(h)h.classList.add('hot');}
  // 號碼單
  const tw=document.getElementById('ticketWrap');
  if(S.dev==='kiosk'&&['done','checked','printing','paper'].includes(S.screen)){
    const s=SV[S.svc],it=curIt(),d=new Date(),p=n=>String(n).padStart(2,'0');
    tw.classList.remove('hidden');
    document.getElementById('ticket').innerHTML=`<div><div class="tk-b">${L('勞動部勞動力發展署桃竹苗分署','Taoyuan–Hsinchu–Miaoli Branch, WDA')}</div><div class="tk-t">${L('竹北就業中心','Zhubei Employment Center')}</div></div><hr>
      <div><div class="tk-t">${L(it[0],it[1])}</div><div class="tk-n">${tno()}</div></div>
      <div class="tk-b">${L(`前方等候：${it[2]} 人`,`Ahead of you: ${it[2]}`)}<br>${L(`辦理樓層：${s.floor}`,`Floor: ${s.floor}`)}</div>
      <div class="qr"></div><div class="tk-b">${L('進度查詢｜示範 QR Code','Check progress | sample QR code')}</div>
      <div class="tk-b">${L(`${d.getFullYear()-1911}/${p(d.getMonth()+1)}/${p(d.getDate())}　${p(d.getHours())}:${p(d.getMinutes())}　取號`,`${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`)}</div>`;
  } else tw.classList.add('hidden');
  renderPanel();renderCap();fit();
}
/* 主管端的步驟都在同一個畫面，用分頁與各項狀態比對是否到了下一步 */
const admSig=()=>{const sc=S.sc||{};return [S.mv,S.sos||'',S.mr||'todo',S.hf||'all',S.hx||'',S.hxa||0,sc.sel||'',sc.saved||0,sc.pub||0,S.ar.sel,S.ar.m||'',S.ar.st.join()].join('|')};
const stepSig=st=>[st.mv||'live',st.sos||'',st.mr||'todo',st.hf||'all',st.hx||'',st.hxa||0,st.scsel||'',st.scsaved||0,st.scpub||0,st.arsel||0,st.arm||'',(st.ars||['wait','wait','ok']).join()].join('|');
function track(){const nx=S.steps[S.step+1];if(!nx)return;if(nx.d==='desk'){const r=S.rc||{};if(S.dev==='desk'&&r.v===(nx.rv||'list')&&r.f===(nx.rf||'all')&&(r.per||'d')===(nx.rper||'d')&&(r.sc||'all')===(nx.rsc||'all')&&(r.x||0)===(nx.rx||0)&&(r.q||0)===(nx.rq||0))S.step++;return}if(nx.d==='admin'){if(S.dev==='admin'&&admSig()===stepSig(nx))S.step++;return}if(nx.d==='kiosk'?(S.dev==='kiosk'&&S.screen===nx.s):(S.dev===nx.d&&S.phase===nx.p)){S.step++;if(nx.leg)applyLeg()}}
function applyLeg(){const t=S.persona.af.then;S.leg=1;S.svc=t.svc;S.item=t.item;S.no=t.no||null}
function setPhase(p){clearTimeout(timer);clearInterval(tick);S.view=null;if(p==='profile'&&S.phase!=='profile')S.pm=pmBase();if((p==='serve'&&pi(S.phase)<pi('serve'))||p==='wait'||p==='call'){S.rec=true}S.recAsk=false;if(p==='push'||p==='agree'){S.multi=true;S.sk=0}if(p==='ocr'&&S.phase!=='ocr')ocInit();S.phase=p;if(isPre(p))S.dev=preDev(p);track();render()}
function setDev(d){clearTimeout(timer);clearInterval(tick);S.dev=d;if(isPre(S.phase)&&preDev(S.phase)!==d)S.phase='wait';track();render()}
function go(screen,opt={}){
  clearTimeout(timer);clearInterval(tick);
  if(!S.flags.online && !['offline','desk'].includes(screen) && !opt.force) screen='offline';
  if(screen==='home'&&S.screen!=='iderror') S.id='';
  if(screen==='idinput'&&(S.screen==='home'||S.screen==='scanguide')) S.id='';
  S.screen=screen;S.dev='kiosk';
  if(screen==='done'||screen==='paper')S.phase='wait';
  if(screen==='checked'){S.svc='cash';S.item=1;S.no='A128';S.phase='wait';}
  if(!opt.jump)track();
  if(screen==='scanning') timer=setTimeout(()=>go(S.flags.appt?'checked':'noappt'),1800);
  if(screen==='printing') timer=setTimeout(()=>go(S.flags.paper?'done':'paper'),1800);
  if(screen==='done'||screen==='checked'){S.count=10;if(S.flags.auto)tick=setInterval(()=>{S.count--;if(S.count<=0)return go('home');const c=document.getElementById('cd');if(c)c.textContent=L(`${S.count} 秒後返回首頁`,`Returning to start in ${S.count} s`)},1000);}
  render();
}
stage.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');if(!el)return;
  if(el.classList.contains('hot'))return hop(); /* 亮框按鈕：照角色流程往下一步，換裝置時跳出提示 */
  const [a,v]=el.dataset.act.split(':');
  if(a==='go')go(v);
  else if(a==='svc'){S.svc=v;S.it3=null;if(ctr().direct.includes(v)){S.item=0;if(!(S.persona&&S.persona.af&&S.persona.af.no))S.no=null;go('printing')}else go('sub')} /* 竹北、苗栗的移工業務沒有第二層，直接取號 */
  else if(a==='item3'){S.it3=+v;S.item=S.sub2;if(!(S.persona&&S.persona.af&&S.persona.af.no))S.no=null;go('printing')} /* 第三層 */
  else if(a==='item'&&SV[S.svc].items[+v]&&SV[S.svc].items[+v][3]){S.sub2=+v;go('sub3')}
  else if(a==='item'){S.item=+v;S.it3=null;if(!(S.persona&&S.persona.af&&S.persona.af.no))S.no=null;go('printing')}
  else if(a==='ph')setPhase(v==='serve'&&pi(S.phase)<pi('call')?S.phase:v)
  else if(a==='transfer'){const k=S.steps.findIndex(x=>x.leg);if(k>=0)jumpStep(k);else{const n=tno(),to=xferTo();S.svc=to;S.item=0;S.no=n;setPhase('wait')}} /* 轉案：號碼不變 */
  else if(a==='checkin'){S.svc='cash';S.item=1;S.no='A128';setPhase('wait')}
  else if(a==='oc'){ocAct(v,el.dataset.k);render()}
  else if(a==='mv'){S.mv=v;render()} /* 主管端分頁 */
  else if(a==='mf'){S.mf=v;render()}
  else if(a==='mr'){S.mr=v;render()}
  else if(a==='hs'){S.hs=+v;render()}
  else if(a==='rc'){const r=S.rc||(S.rc={v:'list',f:'all',per:'d',sc:'all',x:0}),k=el.dataset.k;
   const g=r.cur?(r.g||(r.g={})):r;if(v==='open'){const [x,c]=k.split('|');r.cur=c;r.g={};r.fo=0;r.v=x==='1'?'xfer':'assign'}else if(r.cur&&(v==='ok'||v==='xok')){const xf=v==='xok',cs=rcCase(),d=rcDest(xf);(r.as||(r.as={}))[r.cur]={d,xf};r.msg=`${cs[1]!=='—'?cs[1]+' ':''}${cs[2]} 已${xf?'轉至':'派至'} ${d}`;r.cur=null;r.g=null;r.v=r.ok?'done':'list'}else if(r.cur&&v==='close'){r.cur=null;r.g=null;r.v=r.ok?'done':'list'}
   else if(v==='pick'){if(r.v==='xfer')g.px=+k;else g.pa=+k}else if(v==='tt'){if(r.v==='xfer')g.tx=k;else g.ta=k}else if(v==='q'){if(r.v==='xfer')g.qx=k;else g.qa=k}else if(v==='ms'){if(r.v==='xfer')g.mx=k;else g.ma=k}else if(v==='f'){r.f=k;r.fo=0}else if(v==='fb'){r.fb=k;r.fo=0}else if(v==='fo')r.fo=r.fo===k?0:k;else if(v==='fx'){r.f='all';r.fb='all';r.fo=0}else if(v==='per')r.per=k;else if(v==='sc')r.sc=k;else if(v==='xfer')r.v='xfer';else if(v==='xok'){r.v=r.ok?'done':'list';r.x=1;r.msg=null}
   else if(v==='find'){r.q=1;r.f='all';r.fb='all'}else if(v==='qx')r.q=0;
   else r.v=v==='assign'?'assign':v==='ok'?(r.ok=1,r.q=0,r.msg=null,'done'):v==='close'?(r.v==='assign'?'list':r.v==='xfer'?(r.ok?'done':'list'):'list'):r.v;if(S.persona)track();render()} /* 接待臺：查詢範圍與期間、報到比對、派案、轉案 */
  else if(a==='sc'){const sc=S.sc||(S.sc={sel:null,saved:0,pub:0,tab:0}),k=el.dataset.k;if(v==='cell')sc.sel=k;else if(v==='cancel')sc.sel=null;else if(v==='save'){sc.saved=1;sc.sel=null}else if(v==='pub')sc.pub=1;else if(v==='tab'){sc.tab=+k;sc.sel=null}else if(v==='bz')sc.bz=k;render()} /* 排班管理 */
  else if(a==='hf'){S.hf=v;S.hs=0;render()}
  else if(a==='hx'){if(v==='assign')S.hxa=1;else{S.hx=v;S.hxa=0}render()} /* 未處理的求助：前往協助／指派／標為已處理 */
  else if(a==='mq'){S.mq=+v;render()}
  else if(a==='mp'){S.mp=+v;render()}
  else if(a==='sos'){S.sos=v==='cancel'||v==='done'?(v==='done'?'done':null):v;render()} /* 櫃臺緊急求助 ↔ 主管求助通知 */
  else if(a==='ar'){arAct(v,el.dataset.k);render()} /* 錄音調閱核准 */
  else if(a==='pm'){S.pm=v;if(v==='created')S.bk='new';render()}
  else if(a==='pq'){S.view='people';S.pq={sel:0,mode:'detail',tab:0,from:'svc',empty:!!(S.persona&&S.persona.af&&S.persona.af.nf)};render()} /* 服務中：改用其他資料查詢／資料不符，重新查詢 */
  else if(a==='pb'){if(v==='bind'){S.pm=S.bk==null?'bound':'rebound';S.bk=S.pq.sel}else{S.pm='created';S.bk='new'}S.view=null;render()} /* 查詢頁：帶入本次服務／改為本次服務對象／建立並帶入 */ /* 服務中民眾資料：檢視／編輯／查無資料／新增 */
  else if(a==='pp'){ppAct(v,el.dataset.k);render()} /* 民眾資料頁：查詢、檢視檔案、編輯、新增 */ /* 文件拍攝：選文件、拍攝、確認帶入、免附 */
  else if(a==='one'){S.multi=false;S.sk=0;setPhase('sign')} /* 民眾不同意一簽多頁：改逐份簽署 */
  else if(a==='rec'){if(v==='ask')S.recAsk=true;else if(v==='back')S.recAsk=false;else if(v==='off'){S.rec=false;S.recAsk=false}else if(v==='on')S.rec=true;render()} /* 錄音：開始服務即錄音，可取消（取消需確認並選原因）、可重新開始 */
  else if(a==='scan')go('scanning');
  else if(a==='lang'){S.lang=S.lang==='en'?'zh':'en';render()}
  else if(a==='large'){S.large=!S.large;render()}
  else if(a==='key'){if(S.id.length<10){S.id+=v;render()}}
  else if(a==='del'){S.id=S.id.slice(0,-1);render()}
  else if(a==='submit'){/^[A-Z][0-9]{9}$/.test(S.id)?go(S.flags.appt?'checked':'noappt'):go('iderror')}
});

/* paint() 幫非 <button> 的可點元素補了 tabindex，這裡讓 Enter／空白鍵等同點擊 */
stage.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-act]:not(button)')){e.preventDefault();e.target.click()}});

/* ───────── 展示用角色與突發狀況 ─────────
   展示只留四位核心角色，各代表一條主線；其餘情境收成各角色的「突發狀況」，點選後把那個狀況的步驟接進主線。
   其餘情境的資料仍留在檔案裡（突發狀況會借用它們的取號機步驟），但不再提供選單。 */
const CORE={
 p01:{tag:'現場取號',line:'沒有預約，第一次申請失業給付'},
 p22:{tag:'預約報到',line:'就服員協助預約，當天用手機報到'},
 p10:{tag:'服務台分流',line:'不確定辦什麼，先問服務台'},
 rcp:{tag:'接待臺',line:'協助報到、比對預約、派案與轉案'},
 mgr:{tag:'主管端',line:'中心主任：即時監控、求助、排班與錄音調閱'}};
const ROLES=Object.keys(CORE).map(id=>PERSONAS.findIndex(p=>p.id===id));
const KS=id=>PERSONAS.find(p=>p.id===id).steps.map(s=>({...s})); /* 借用其他情境的取號機步驟 */
const KIOSKIN=a=>({phone:0,pcheck:0,before:a.before.slice(0,2)});   /* 預約者改在取號機報到：保留「就服員協助預約」兩步 */
/* t＝狀況　d＝系統怎麼接住　flags／steps／af＝套到角色上的差異　on＝預設開啟 */
const SKILLS={
 p01:[
  {id:'large',t:'字太小，看不清楚',d:'按右上「大字高對比」：字級放大，色塊改成黑框白底。',flags:{large:true},
   steps:s=>s.map((x,k)=>k?x:{...x,a:'先按右上「大字高對比」，再點「失業給付」'})},
  {id:'paper',t:'取號時印表機沒紙',d:'號碼已經排進候位，畫面直接寫出號碼；服務台補印，不用重新取號。',flags:{paper:false},
   steps:s=>s.slice(0,3).concat([{s:'paper',svc:'cash',item:0,a:'看到缺紙，畫面上有自己的號碼，按「服務台協助」'},{s:'desk',a:'到 1F 服務台'}]),
   af:{pre:[{d:'counter',p:'wait',a:'服務台人員在候位清單找到 A127，補印號碼單'}]}},
  {id:'offline',t:'取號機暫停服務',d:'系統維護或斷線時，服務台改用「人工取號」發號，恢復後補登。',flags:{online:false},
   steps:()=>KS('p20'),af:{pre:[{d:'counter',p:'wait',a:'服務台以「人工取號」發給 A127，系統恢復後補登'}]}},
  {id:'miss',t:'離開座位，錯過叫號',d:'號碼保留 30 分鐘；回來報到後排在下一位，由就服員重新叫號。',
   af:{miss:1,n:{call:'人在洗手間，沒聽到廣播；看板叫到 A127，但沒有人到 5 號櫃臺'}}},
  {id:'nf',t:'查無民眾資料',d:'現場取號查無資料：就服員按「新增民眾資料」，建立資料並帶入本次服務。',af:{nf:1}},
  {id:'wrong',t:'帶出的資料不是本人',d:'同名同姓或代辦，帶入的不是本人：就服員按「資料不符，重新查詢」，選正確的民眾後改為本次服務對象。',af:{wrong:1}},
  {id:'edit',t:'民眾換了手機號碼',d:'就服員在民眾資料按「編輯」修改聯絡電話；儲存時系統記錄修改人、時間與欄位。',af:{edit:1}},
  {id:'nomulti',t:'不同意一簽多頁',d:'就服員按「民眾不同意，改逐份簽署」：民眾端依序顯示每份文件，每份都在簽名板簽一次。',af:{nomulti:1}},
  {id:'resign',t:'簽名簽歪了',d:'在簽名板按「清除」，再簽一次。',af:{resign:1}}],
 p22:[
  {id:'kiosk',t:'沒帶手機',d:'改到取號機掃預約單 QR Code 報到，不用再選業務。',steps:()=>KS('p03'),
   af:a=>({...KIOSKIN(a),n:{wait:'已報到（預約 10:30），到 1F 等候區'}})},
  {id:'noid',t:'預約單和證件都沒帶',d:'在取號機輸入身分證字號報到，畫面遮住中間四碼；櫃臺口頭核對後註記。',steps:()=>KS('p04'),
   af:a=>({...KIOSKIN(a),ocr:0,memo:'未攜帶身分證，口頭核對',n:{profile:'沒帶身分證：就服員口頭核對資料，備註註記'}})},
  {id:'typo',t:'身分證字號少打一碼',d:'送出時先檢查格式，告訴他少了什麼，回去補一碼就好。',flags:{typo:true},steps:()=>KS('p13'),af:KIOSKIN},
  {id:'noappt',t:'記錯日期，查無預約',d:'畫面直接給兩條路：改取現場號，或找服務台。',flags:{appt:false},steps:()=>KS('p12'),
   af:a=>({...KIOSKIN(a),no:null})}],
 p10:[
  {id:'xfer',on:1,t:'要到別的櫃臺辦：轉案到 2F',d:'服務台按「轉案」選櫃臺。號碼不變、不用重新取號；看板、廣播與手機同步改到 2F。',
   af:{then:{svc:'train',item:0,no:'S127',mask:'鄭○福',ocr:0,sign:0,n:{pick:'服務台人員了解狀況後按「轉案」，選 2F 職業訓練 7 號櫃臺',xfer:'號碼不變（S127）：依服務台告知到 2F 等候區，2F 看板會叫 S127'}}}}],
 p05:[
  {id:'miss',t:'人在外面，錯過叫號',d:'手機顯示「已過號，號碼保留中」；回來按「我回來了」，不用重新取號。',
   af:{miss:1,n:{call:'在門口講電話，沒注意到手機整頁轉黃；叫到 E127，但沒有人到 9 號櫃臺'}}}]
};
function withSkill(P,sk){if(!sk)return P;const b=P.af,o=typeof sk.af==='function'?sk.af(b):(sk.af||{});
 return {...P,skill:sk,flags:{...P.flags,...(sk.flags||{})},steps:sk.steps?sk.steps(P.steps.map(s=>({...s}))):P.steps,af:{...b,...o,n:{...(b.n||{}),...(o.n||{})}}}}

/* ───────── 面板 ───────── */
const $=id=>document.getElementById(id);
const UI={last:0};
const psel={value:''}; /* 目前角色在 PERSONAS 裡的索引；空字串＝自由操作 */
function baseState(){const P=S.persona,a=P&&P.af;S.leg=0;S.view=null;S.bk=null;S.pq={sel:0,mode:'detail',tab:0};S.no=(a&&a.no)||null;if(a){S.svc=a.svc;S.item=a.item}S.phase='wait';S.id=''}
const stepKey=s=>s.d+'|'+(s.s||s.p)+'|'+s.a;
/* 第 n 步的畫面狀態（不啟動計時器），只給 scout 預先找按鈕用 */
function stateOf(n){const st=S.steps[n];S.step=n;baseState();
  if(S.steps.slice(0,n+1).some(x=>x.leg))applyLeg();
  if(st.d==='kiosk'){if(st.svc)S.svc=st.svc;if(st.item!=null)S.item=st.item;S.dev='kiosk';S.screen=st.s;if(st.s==='checked'){S.svc='cash';S.item=1;S.no='A128'}}
  else{S.dev=st.d;S.phase=st.p;S.multi=!st.one;S.sk=st.k||0;stepPeople(st);if(st.p==='ocr')ocInit()}}
/* 逐步畫一次，記下每一步「要按哪顆按鈕才會到下一步」，流程清單才能標出按鈕跳轉 */
function scout(){S.steps.forEach((st,i)=>{stateOf(i);paint();const el=hotEl();st.hot=el?(st.hl||hotLabel(el)):null})}
function setPersona(i,skill){
  clearTimeout(timer);clearInterval(tick);
  const B=i===''||i==null?null:PERSONAS[+i];psel.value=B?PERSONAS.indexOf(B):'';
  const list=(B&&SKILLS[B.id])||[],sk=skill===undefined?list.find(k=>k.on):list.find(k=>k.id===skill);
  S.skill=sk?sk.id:null;S.persona=B?withSkill(B,sk):null;
  const f=(S.persona&&S.persona.flags)||{};
  S.lang=f.lang||'zh';S.large=!!f.large;S.step=0;
  S.flags.appt=f.appt!==false;S.flags.paper=f.paper!==false;S.flags.online=f.online!==false;
  S.steps=S.persona?journey(S.persona):[];
  if(sk){const base=new Set(journey(B).map(stepKey));S.steps.forEach(s=>{if(!base.has(stepKey(s)))s.x=1})} /* x：這個狀況多出來或改掉的步驟 */
  if(S.persona)scout();
  S.step=0;UI.last=0;baseState();
  S.dev='kiosk';S.screen=(S.persona&&S.steps[0].s)||'home';
  if(S.persona&&S.steps[0].d!=='kiosk'){S.dev=S.steps[0].d;S.phase=S.steps[0].p;stepPeople(S.steps[0])}
  if(!S.persona)$('adv').open=true;
  render();
}
function setSkill(id){const on=S.skill===id;setPersona(psel.value,on?null:id);
  if(!on){const k=S.steps.findIndex(s=>s.x);if(k>0)jumpStep(k)}} /* 直接跳到狀況發生的那一步 */
function jumpStep(n){if(!S.persona||n<0||n>=S.steps.length)return;clearTimeout(timer);clearInterval(tick);
  const st=S.steps[n];S.step=n;baseState();
  if(S.steps.slice(0,n+1).some(x=>x.leg))applyLeg();
  if(st.d==='kiosk'){if(st.svc)S.svc=st.svc;if(st.item!=null)S.item=st.item;
    if(st.s==='idinput')S.id=S.persona.flags.typo&&S.steps.slice(0,n).some(x=>x.s==='iderror')?'A12345678':'';
    go(st.s,{jump:true,force:true})}
  else{S.dev=st.d;S.phase=st.p;S.multi=!st.one;S.sk=st.k||0;stepPeople(st);if(st.p==='ocr')ocInit();render()}}
/* 往下一步；如果是「按了按鈕而換到另一個裝置」，在畫面上方跳出提示 */
let jt=null;
function flash(m){const j=$('jump');j.textContent=m;j.classList.add('on');clearTimeout(jt);jt=setTimeout(()=>j.classList.remove('on'),2800)}
function hop(){if(!S.persona)return;const c=S.steps[S.step],n=S.steps[S.step+1];if(!n)return;const lbl=S.hot||c.hot;jumpStep(S.step+1);
  if(lbl&&c.d!==n.d)flash(`👆 ${DEVN[c.d]}按了「${lbl}」　→　畫面跳到${DEVN[n.d]}`)}
function renderPanel(){
  const P=S.persona,box=$('pinfo');
  $('roles').innerHTML=ROLES.map(i=>{const p=PERSONAS[i],c=CORE[p.id];const on=!!P&&P.id===p.id;return `<button type="button" class="${on?'on':''}" data-role="${i}" aria-pressed="${on}"><b>${c.tag}</b><span>${p.name}｜${c.line}</span></button>`}).join('')+`<button type="button" class="free ${P?'':'on'}" data-role="" aria-pressed="${!P}">自由操作（不指定角色）</button>`;
  if(!P){box.innerHTML='<div class="box">選一位角色，畫面會帶入他的語言、字級與情境，並列出他從取號到結案、跨五個裝置的每一步。現在是自由操作：用下方「裝置」與「流程階段」自由切換畫面。</div>';}
  else{
    const sk=SKILLS[P.id]||[];
    /* 清單有三種列：fh 流程段落標題、vi 段落之間的說明（不可點）、一般步驟。可點的列用按鈕包住，鍵盤才能操作 */
    const steps=S.steps.map((s,i)=>{const p=S.steps[i-1],dc=p&&p.d!==s.d,fc=!p||flowOf(p)!==flowOf(s);
      const via=!p?'':p.hot&&(dc||fc)?`<li class="vi tap">👆 ${DEVN[p.d]}按「${p.hot}」${dc?`，跳到${DEVN[s.d]}`:''}</li>`:s.by?`<li class="vi tap">⚡ ${s.by}</li>`:dc?`<li class="vi">↪ 換到${DEVN[s.d]}</li>`:'';
      return via+(fc?`<li class="fh"><button type="button" data-step="${i}">${FLOWN[flowOf(s)]}</button></li>`:'')+`<li class="${i===S.step?'cur':i<S.step?'past':''}${s.x?' x':''}"><button type="button" data-step="${i}"${i===S.step?' aria-current="step"':''}><small>${DEVN[s.d]}</small>${s.a}</button></li>`}).join('');
    box.innerHTML=`<div class="box"><b>${P.name}</b>　${P.who}<br><b>目標</b>　${P.goal}<br><b>難處</b>　${P.block}</div>
    ${sk.length?`<h2>突發狀況<span class="hint">點一個，看系統怎麼接住</span></h2>${sk.map(k=>`<button type="button" class="sk ${S.skill===k.id?'on':''}" data-skill="${k.id}" aria-pressed="${S.skill===k.id}"><b>${k.t}</b><span class="ds">${k.d}</span></button>`).join('')}`:''}
    <h2>他要走的路<span class="hint">${S.steps.length} 步</span></h2><div class="pn"><button type="button" class="pb" data-nav="-1">← 上一步</button><button type="button" class="pb" data-restart>重新開始</button><button type="button" class="pb go" data-nav="1">下一步 →</button></div><ol>${steps}</ol>
    <div class="legend">👆 按了按鈕才進到下一段　⚡ 別的裝置按鈕觸發　↪ 換場景，不用按${S.skill?'<br>橘色邊線＝這個突發狀況多出來或改掉的步驟':''}</div>`;
    /* 目前步驟捲進可視範圍。只在寬螢幕面板自己捲動時才做；窄螢幕是整頁捲動，捲了會把畫面帶離裝置模擬 */
    if(S.step!==UI.last){UI.last=S.step;const c=box.querySelector('li.cur'),sc=$('pscroll');if(c&&S.step&&getComputedStyle(sc).overflowY==='auto')c.scrollIntoView({block:'nearest'})}
  }
  document.querySelectorAll('[data-flag]').forEach(b=>{const k=b.dataset.flag;b.classList.toggle('on',S.flags[k]);
    b.textContent={appt:S.flags.appt?'有預約':'查無預約',paper:S.flags.paper?'有紙':'缺紙',online:S.flags.online?'連線中':'斷線',auto:S.flags.auto?'自動返回：開':'自動返回：關'}[k]});
  $('ctrs').innerHTML=Object.entries(CTR).map(([k,c])=>`<button type="button" class="pb ${(S.ctr||'zb')===k?'on':''}" data-ctr="${k}" aria-pressed="${(S.ctr||'zb')===k}">${c.n.slice(0,2)}</button>`).join('');
  $('devs').innerHTML=DEVS.map(([k,n])=>`<button class="pb ${S.dev===k?'on':''}" data-dev="${k}">${n}</button>`).join('');
  $('phases').innerHTML=PRE.concat(PHASES).map(([k,n])=>`<button class="pb ${S.dev!=='kiosk'&&S.phase===k?'on':''} text-sm" data-phase="${k}">${n}</button>`).join('');
  $('screens').innerHTML=SCREENS.map(([k,n])=>`<button class="pb ${S.dev==='kiosk'&&S.screen===k?'on':''} text-sm" data-screen="${k}">${n}</button>`).join('');
}
/* 畫面下方的流程列：目前在哪一段流程、這一步是誰在做什麼、要按哪顆按鈕才會往下走 */
function renderCap(){const cap=$('cap'),P=S.persona;cap.classList.toggle('hidden',!P);if(!P)return;
  const runs=[];S.steps.forEach((s,i)=>{const f=flowOf(s),r=runs[runs.length-1];if(r&&r.f===f){r.to=i;r.x=r.x||s.x}else runs.push({f,from:i,to:i,x:s.x})});
  $('rail').innerHTML=runs.map(r=>{const on=S.step>=r.from&&S.step<=r.to;return `<button type="button" class="${on?'cur':S.step>r.to?'past':''}${r.x?' x':''}" data-step="${r.from}"${on?' aria-current="step"':''}>${FLOWN[r.f]}</button>`}).join('<span aria-hidden="true">›</span>');
  const c=S.steps[S.step],n=S.steps[S.step+1];
  const how=!n?'流程結束':S.hot?`👆 點畫面上藍框的「<b>${S.hot}</b>」${n.d!==c.d?`，跳到${DEVN[n.d]}`:''}`:n.d!==c.d?`下一步換到${DEVN[n.d]}`:'';
  $('capline').innerHTML=`<span class="n">${S.step+1}／${S.steps.length}</span><span class="dv">${DEVN[c.d]}</span><span class="tx">${c.a}</span><span class="how">${how}</span>
   <span class="cnav"><button type="button" data-nav="-1" ${S.step?'':'disabled'}>← 上一步</button>${n?'<button type="button" class="go" data-nav="1">繼續 →</button>':'<button type="button" class="go" data-restart>重新開始</button>'}</span>`}
$('cap').addEventListener('click',e=>{const st=e.target.closest('[data-step]');if(st)return jumpStep(+st.dataset.step);
  if(e.target.closest('[data-restart]'))return setPersona(psel.value,S.skill);
  const nv=e.target.closest('[data-nav]');if(nv)nv.dataset.nav==='1'?hop():jumpStep(S.step-1)});
$('panel').addEventListener('click',e=>{
  const rl=e.target.closest('[data-role]');if(rl)return setPersona(rl.dataset.role===''?null:+rl.dataset.role);
  const sk=e.target.closest('[data-skill]');if(sk)return setSkill(sk.dataset.skill);
  if(e.target.closest('[data-restart]'))return setPersona(psel.value,S.skill);
  const st=e.target.closest('[data-step]');if(st)return jumpStep(+st.dataset.step);
  const nv=e.target.closest('[data-nav]');if(nv)return nv.dataset.nav==='1'?hop():jumpStep(S.step-1);
  const ct=e.target.closest('[data-ctr]');if(ct){S.ctr=ct.dataset.ctr;applyCtr();if(S.dev==='kiosk'&&['sub','sub3'].includes(S.screen))S.screen='home';return render()}
  const dv=e.target.closest('[data-dev]');if(dv)return setDev(dv.dataset.dev);
  const ph=e.target.closest('[data-phase]');if(ph){if(S.dev==='kiosk')S.dev='board';return setPhase(ph.dataset.phase)}
  const sc=e.target.closest('[data-screen]');if(sc){if(sc.dataset.screen==='idinput')S.id='';return go(sc.dataset.screen,{jump:true,force:true})}
  const fl=e.target.closest('[data-flag]');if(fl){const k=fl.dataset.flag;S.flags[k]=!S.flags[k];if(k==='online')return go(S.flags.online?'home':'offline',{jump:true});render()}
});
const cur=()=>psel.value===''?-1:+psel.value;
const roleStep=d=>{const k=ROLES.indexOf(cur()),m=ROLES.length;setPersona(ROLES[k<0?(d>0?0:m-1):(k+d+m)%m])}; /* ↑／↓ 只在四位核心角色之間切換 */
$('simscan').onclick=()=>go('scanning');
const panel=$('panel'),tg=$('toggle');
/* 只在寬螢幕隱藏（lg:hidden）：縮回窄螢幕時面板仍會出現在畫面下方，不會因為看不到切換鈕而找不回來 */
tg.onclick=()=>{const hide=panel.classList.toggle('lg:hidden');tg.textContent=hide?'顯示面板':'隱藏面板';tg.setAttribute('aria-expanded',String(!hide));fit()};
/* 方向鍵：→ 等同按下一步的亮框按鈕、← 上一步、↑／↓ 換角色。原型的單鍵「P」切換面板已移除：單一字元快捷鍵會與輔助技術的按鍵衝突（WCAG 2.1.4），改用畫面右上的按鈕 */
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();hop()}if(e.key==='ArrowLeft'){e.preventDefault();jumpStep(S.step-1)}if(e.key==='ArrowDown'){e.preventDefault();roleStep(1)}if(e.key==='ArrowUp'){e.preventDefault();roleStep(-1)}});
function fit(){const w=$('stageArea'),k=Math.min(w.clientWidth/1920,w.clientHeight/1080);stage.style.transform=`scale(${k})`;const b=$('stageBox');b.style.width=1920*k+'px';b.style.height=1080*k+'px'}
addEventListener('resize',fit);

/* ───────── 自動檢核：實際量測每個畫面 ───────── */
function lum(c){const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return {l:.2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]),a:m[3]===undefined?1:m[3]}}
function bgOf(el){while(el&&el!==document.body){const b=getComputedStyle(el).backgroundColor;if(lum(b).a>0.5)return b;el=el.parentElement}return 'rgb(255,255,255)'}
function measure(){
  const sizes=new Set(),weights=new Set();let minC=99,over=0,cjk=0,minT=999;
  const w=document.createTreeWalker(stage,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){const n=w.currentNode;if(!n.textContent.trim())continue;const el=n.parentElement,cs=getComputedStyle(el);
    if(!el.closest('[data-brand],[data-thumb]')){sizes.add(parseFloat(cs.fontSize));weights.add(+cs.fontWeight);} /* 機關識別（標誌＋名稱）視為一個圖形，不計入字級 */
    const a=lum(cs.color).l,b=lum(bgOf(el)).l;minC=Math.min(minC,(Math.max(a,b)+.05)/(Math.min(a,b)+.05));
    if(S.lang==='en'&&/[一-鿿]/.test(n.textContent)&&!el.closest('[data-act="lang"]'))cjk++;}
  stage.querySelectorAll('*').forEach(el=>{if(el.closest('[data-thumb]'))return;if(el.scrollWidth>el.clientWidth+1&&getComputedStyle(el).overflow!=='visible')over++;});
  stage.querySelectorAll('.title,.display,.body,.strong,.num,button').forEach(el=>{if(el.closest('.tiles.all,.dscroll'))return;/* 捲動區內被捲出畫面的內容不算破版 */const r=el.getBoundingClientRect(),s=stage.getBoundingClientRect();if(r.right>s.right+1||r.bottom>s.bottom+1)over++;});
  stage.querySelectorAll('.card,.item,.scanbox,.status,.detail,.fact,.metric,.btn,.tool,.manual,.field,.pad,.cont,.pg,.col,.card2,.hero,.rowc,.now,.side,.paper,.cb,.tcard,.calls,.ad,.docs,.top,.strip,.island,.foot').forEach(el=>{if(el.closest('[data-thumb]'))return;if(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)over++;});
  const ba=stage.querySelector('.body-area');if(ba&&ba.scrollHeight>ba.clientHeight+1)over++;
  stage.querySelectorAll('button[data-act]').forEach(el=>{minT=Math.min(minT,el.offsetHeight)});
  return {sizes:[...sizes].sort((a,b)=>a-b),weights:[...weights].sort(),minC:+minC.toFixed(1),over,cjk,minT};
}
/* 畫面投射自適應：依外框大小縮放，高度對齊櫃臺端版面（856px），寬度補滿外框 */
function fitProj(){stage.querySelectorAll('[data-proj]').forEach(el=>{const b=el.parentElement,bw=b.clientWidth,bh=b.clientHeight;if(!bw||!bh)return;const s=bh/856;el.style.width=(bw/s)+'px';el.style.transform=`scale(${s})`})}
/* 重畫裝置畫面。CSP 的 style-src 不允許 style 屬性，樣板裡需要計算值的寬高先寫在 data-w（%）／data-h（px），插入後再以 CSSOM 套用。
   不是 <button> 的可點元素（表格列、清單列、標籤）補上 tabindex 與 role，鍵盤才走得到；表格列保留原本的列語意，只補 tabindex。
   lang 在這裡設定而不只在 render()：樣式有依語系切換的規則（機關名稱字級、均分對齊），runAudit() 直接呼叫 paint() 時也要量到正確的語系 */
function paint(){stage.lang=S.lang==='en'?'en':'zh-Hant';stage.className='d-'+S.dev+(S.large&&S.dev==='kiosk'?' large':'');stage.innerHTML=S.dev==='kiosk'?nav()+R[S.screen]():DEV[S.dev]();
  stage.querySelectorAll('[data-w]').forEach(e=>{e.style.width=e.dataset.w+'%'});stage.querySelectorAll('[data-h]').forEach(e=>{e.style.height=e.dataset.h+'px'});
  stage.querySelectorAll('[data-act]:not(button)').forEach(e=>{e.tabIndex=0;if(e.tagName!=='TR')e.setAttribute('role','button')});
  fitProj()}
function runAudit(){
  const P=S.persona,ST=S.steps,keep=JSON.stringify({...S,persona:null,steps:[]}),out=[];S.persona=null;
  for(const [lang,large] of [['zh',false],['zh',true],['en',false],['en',true]]){S.lang=lang;S.large=large;S.dev='kiosk';
    for(const [k] of SCREENS){S.screen=k;S.svc='job';S.item=0;S.no=null;S.id='A12345';paint();out.push({dev:'kiosk',mode:lang+(large?'-large':''),screen:k,...measure()});}}
  S.large=false;
  for(const dev of ['board','phone','citizen','counter'])for(const lang of dev==='counter'?['zh']:['zh','en'])for(const svc of ['cash','job'])for(const [ph] of PRE.filter(x=>x[2]===dev).concat(PHASES)){
    S.dev=dev;S.lang=lang;S.svc=svc;S.item=0;S.phase=ph;paint();const m=measure();m.cjk=0;out.push({dev,mode:lang,screen:svc+'/'+ph,...m});}
  for(const [v,f,per,sc,x] of [['list','all','d','all',0],['match','all','d','all',0],['assign','all','d','all',0],['xfer','all','d','all',0],['done','all','d','all',1],['done','all','w','all',1],['done','late','w','one',1],['done','all','y','all',1]]){S.dev='desk';S.lang='zh';S.phase='serve';S.rc={v,f,per,sc,x,ok:v==='done'?1:0};paint();const m=measure();m.cjk=0;out.push({dev:'desk',mode:'zh',screen:v+'/'+f,...m});}
  for(const [mv,sos] of [['live',null],['live','new'],['live','open'],['live','assign'],['live','going'],['live/all','going'],['sched',null],['help','new'],['help','assign'],['help','going'],['help','done'],['query',null],['report',null],['rec',null]]){S.dev='admin';S.lang='zh';S.phase='serve';S.mf=mv==='live/all'?'all':'1F';S.mv=mv==='live/all'?'live':mv;S.sos=sos;paint();const m=measure();m.cjk=0;out.push({dev:'admin',mode:'zh',screen:mv+(sos?'/'+sos:''),...m});}
  S.sos=null;
  Object.assign(S,JSON.parse(keep));S.persona=P;S.steps=ST;render();return out;
}
function exportAll(){return PERSONAS.map(p=>({id:p.id,steps:journey(p).map(s=>[s.d,s.a]),x:(p.af&&p.af.x)||[]}))}
window.runAudit=runAudit;window.exportAll=exportAll;
fit();setPersona(ROLES[0]);setInterval(()=>{if(!['idinput','done','checked','scanning','printing'].includes(S.screen)){const c=stage.querySelector('.clock');if(c){const d=new Date(),p=n=>String(n).padStart(2,'0');c.lastElementChild.textContent=p(d.getHours())+':'+p(d.getMinutes())}}},20000);

// 回到頂部：只有窄螢幕把面板疊在畫面下方、整頁可捲動時才會出現
const goTop = document.getElementById('go-top');
if (goTop) {
  window.addEventListener('scroll', () => {
    goTop.classList.toggle('hidden', window.scrollY < 600);
  }, { passive: true });
  goTop.addEventListener('click', () => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
}
