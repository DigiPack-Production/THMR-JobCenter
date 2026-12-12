/* 服務流程原型：取號機與取號後各裝置（電子看板、手機、櫃臺端、民眾端螢幕）的互動模擬，以及右側的角色情境與檢核面板。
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
      {r: "pass", t: "副標說明一致", b: "「求職登記」副標 24，其餘五張卡 28", a: "全部改為「內文 28」"}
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
      {s: "home", a: "把 QR Code 對準掃描器（點黃色區塊模擬）"},
      {s: "scanning", a: "等待讀取"},
      {s: "checked", a: "確認號碼與等候人數，取走號碼單"}
    ],
    checks: [
      {r: "pass", t: "知道有預約不用按", b: "「不用按，直接掃描」32 Bold，與旁邊標籤同級", a: "維持文字，改為內文 Bold，與黑色標籤成對"},
      {r: "pass", t: "報到結果一眼看懂", b: "大標 68 Black 與業務名 52 Black 只差一級，兩者搶戲", a: "比照取號完成：號碼最大，業務名與三項資訊次之"}
    ]
  },
  {
    id: "p04", name: "張先生", who: "45 歲・有預約但沒帶身分證", goal: "輸入身分證字號報到", block: "擔心旁邊的人看到個資。", flags: {},
    steps: [
      {s: "home", a: "點「沒帶證件？輸入身分證報到」"},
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
      {r: "pass", t: "雇主找得到入口", b: "六張卡同級，雇主徵才在第二排第一張", a: "位置維持，標題與圖示辨識足夠"}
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
      {r: "pass", t: "第二層選項清楚", b: "項目名 40 Bold、等候 28", a: "維持，並加上預估分鐘"}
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
      {r: "pass", t: "不靠聲音也知道狀態", b: "取號完成頁有號碼、前方人數、樓層", a: "維持並加預估分鐘"}
    ]
  },
  {
    id: "p10", name: "鄭伯伯", who: "66 歲・識字有限，剛被公司資遣", goal: "不知道要辦什麼，想找人問", block: "看不懂業務名稱。", flags: {},
    steps: [
      {s: "home", a: "點黑色卡「還不確定？」"},
      {s: "sub", svc: "desk", a: "選「業務分流協助」"},
      {s: "printing", svc: "desk", item: 0, a: "等號碼單"},
      {s: "done", svc: "desk", item: 0, a: "拿號碼單到服務台"}
    ],
    checks: [
      {r: "pass", t: "求助入口與眾不同", b: "唯一的黑色卡", a: "維持"},
      {r: "pass", t: "每個選項都有圖示", b: "六張卡皆有圖示", a: "維持"}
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
      {s: "home", a: "掃描預約單（點黃色區塊）"},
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
      {s: "home", a: "點「沒帶證件？輸入身分證報到」"},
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
      {r: "pass", t: "知道還要等多久才敢離開", b: "取號完成頁有前方人數與樓層", a: "維持並加預估分鐘"}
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
    svc: "desk", item: 0, mask: "鄭○福", ocr: 0, sign: 0, n: {"call":"看板叫到 S127，前往服務台"}, then: {"svc":"cash","item":0,"no":"A131","mask":"鄭○福","ocr":1,"sign":1,"first":1,"n":{"xfer":"服務台了解狀況後按「轉案」到失業給付，換發 A131，回等候區"}},
    x: []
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
    svc: "cash", item: 1, no: "A128", mask: "劉○國", ocr: 1, sign: 1, n: {"sign":"手不穩簽歪了，按「重簽」再簽一次"},
    x: []
  },
  p14: {
    svc: "job", item: 1, mask: "何○萱", phone: 1, ocr: 0, sign: 0,
    x: [
      {r: "pass", t: "不用一直盯著看板", a: "手機顯示前方人數與預估時間"}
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
 cash:{zh:'失業給付',en:'Unemployment Benefits',dzh:'初次申請・失業再認定',den:'Claim · Recertify',wait:12,pre:'A',cn:5,sign:['求職登記表','個資蒐集同意書','失業認定申請書'],docs:'身分證、存摺、離職證明',floor:'1F',items:[['初次申請','New Claim',12],['失業認定','Recertification',7],['給付諮詢','Benefit Questions',3]]},
 biz:{zh:'雇主徵才',en:'For Employers',dzh:'職缺刊登・招募媒合',den:'Post Jobs · Hire',wait:1,pre:'D',cn:8,floor:'2F',items:[['職缺刊登','Post a Job',1],['招募媒合','Candidate Matching',2],['徵才活動諮詢','Job Fair Inquiry',1]]},
 people:{zh:'移工業務',en:'Migrant Workers',dzh:'聘僱諮詢・文件申辦',den:'Hiring · Documents',wait:4,pre:'E',cn:9,floor:'2F',items:[['聘僱與轉換諮詢','Hiring & Transfer',4],['文件申辦諮詢','Document Applications',2],['在臺工作權益','Rights at Work',3]]},
 desk:{zh:'還不確定？',en:'Not sure?',dzh:'取服務台協助號',den:'Ask the help desk',tzh:'服務台協助',ten:'Help Desk',wait:2,pre:'S',cn:0,floor:'1F',items:[['業務分流協助','Find the Right Service',2],['操作或無障礙協助','Kiosk or Accessibility Help',1],['其他問題','Something Else',2]],dark:true,icon:'help'}
};
const ORDER=['train','job','cash','biz','people','desk'];
const SCREENS=[['home','K-01 首頁'],['scanning','K-02A 掃描中'],['idinput','K-02 輸入身分證'],['iderror','K-02C 格式錯誤'],['noappt','K-02B 查無預約'],['checked','K-03 報到成功'],['sub','K-04 選擇項目'],['printing','K-05A 列印中'],['paper','K-05B 缺紙'],['done','K-05 取號完成'],['desk','K-07 服務台協助'],['offline','K-06 暫停服務']];

const S={dev:'kiosk',phase:'wait',leg:0,no:null,screen:'home',lang:'zh',large:false,svc:'job',item:0,id:'',flags:{appt:true,paper:true,online:true,auto:false},persona:null,steps:[],step:0,count:10};
let timer=null,tick=null;
const L=(zh,en)=>S.lang==='en'?en:zh;
const waitTxt=n=>L(`等候 ${n} 人`,`${n} waiting`);
const estTxt=n=>L(`約 ${n*4} 分`,`about ${n*4} min`);
const stage=document.getElementById('stage');

const brand=(n,o)=>`<div class="brand" data-brand><img src="${LOGO}" alt="" width="64" height="63"><div><div class="b1">${n||L('竹北就業中心','Zhubei Employment Center')}</div><div class="b2">${o||L('勞動部勞動力發展署桃竹苗分署','Taoyuan–Hsinchu–Miaoli Branch, WDA')}</div></div></div>`;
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
  const cards=ORDER.map(k=>{const s=SV[k];return `<button class="card ${s.dark?'dark':''}" data-act="svc:${k}">
    <div><div class="title">${L(s.zh,s.en)}</div><div class="body muted">${L(s.dzh,s.den)}</div></div>
    <hr><div class="row between"><span class="strong">${waitTxt(s.wait)}</span>${ico(s.icon||k,44)}</div></button>`}).join('');
  return `<div class="body-area">
    <div class="display"><span class="light">${L('您好，','Hello, ')}</span>${L('今天有預約嗎？','do you have an appointment?')}</div>
    <div class="home-cols flex-1 min-h-0">
      <div class="home-left">
        <div class="row gap-3"><span class="pill strong">${L('有預約','Yes')}</span><span class="strong">${L('不用按，直接掃描','No tapping. Just scan.')}</span></div>
        <div class="scanbox">
          <button type="button" class="flex flex-col gap-4" data-act="scan">
            <span class="doc"><i>${ico('qr',37)}</i><span class="body">${L('預約單 QR Code','Appointment QR code')}</span></span>
            <span class="doc"><i>${ico('scan',43)}</i><span class="body">${L('身分證條碼','ID card barcode')}</span></span>
          </button>
          <button type="button" class="dir" data-act="scan"><i>${ico('downleft',50)}</i><span><span class="body block">${L('掃描器位置','Scanner is at the')}</span><span class="title block">${L('螢幕左下方','lower left')}</span></span></button>
          <button class="manual strong" data-act="go:idinput"><span>${L('沒帶證件？輸入身分證報到','No card? Type ID number')}</span>${ico('next',33)}</button>
        </div>
      </div>
      <div class="home-right">
        <div class="row gap-3"><span class="pill strong">${L('沒有預約','No')}</span><span class="strong">${L('請選擇辦理業務','Choose a service')}</span></div>
        <div class="cards">${cards}</div>
      </div>
    </div></div>`;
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
    <div class="items">${s.items.map((it,i)=>`<button class="item" data-act="item:${i}"><div><div class="title">${L(it[0],it[1])}</div><div class="body">${waitTxt(it[2])}・${estTxt(it[2])}</div></div>${ico('next',44)}</button>`).join('')}</div>
    <div class="flex-1 min-h-0"></div>
    <div class="row">${btn('go:home',L('返回上一頁','Back'),0,'back')}</div></div>`;
 },
 done(pill,name){
  const s=SV[S.svc],it=s.items[S.item];
  const m=(a,b)=>`<div class="metric"><span class="body">${a}</span><span class="title">${b}</span></div>`;
  return `<div class="body-area pt-8 pb-12">
    <div class="done">
      <span class="pill strong gap-3">${ico('check',32)}${pill||L('取號完成','Ticket issued')}</span>
      <div class="num">${tno()}</div>
      <div class="display">${name||L(it[0],it[1])}</div>
      <div class="metrics">${m(L('前方等候','Ahead of you'),L(`${it[2]} 人`,`${it[2]}`))}${m(L('預估等候','Estimated wait'),estTxt(it[2]))}${m(L('辦理樓層','Floor'),s.floor)}</div>
      <div class="row gap-4.5">${ico('down',56)}<span class="title">${L('請從下方出票口取走號碼單','Take your ticket from the slot below')}</span></div>
    </div>
    <div class="row justify-center gap-7"><span class="body" id="cd">${L(`${S.count} 秒後返回首頁`,`Returning to start in ${S.count} s`)}</span>${btn('go:home',L('立即返回','Back Now'))}</div></div>`;
 }
};
function tno(){return S.no||SV[S.svc].pre+'127'}
/* ───────── 取號之後：電子看板、手機、櫃臺端、民眾端螢幕 ───────── */
const PHASES=[['wait','等候中'],['near','剩三位輪到'],['call','叫號'],['missed','過號'],['back','回來報到'],['serve','開始服務'],['profile','民眾資料'],['ocr','文件拍攝'],['sign','推送簽署'],['signed','簽名完成'],['close','結案登錄'],['end','完成']];
/* 取號之前的階段：服務人員在後台協助預約、產生預約單，民眾用手機掃預約單報到。不放進 PHASES，避免影響其他裝置的階段順序 */
const PRE=[['book','協助預約','counter'],['booked','產生預約單','counter'],['appt','手機報到','phone']];
const isPre=p=>PRE.some(x=>x[0]===p),preDev=p=>(PRE.find(x=>x[0]===p)||[])[2];
const DEVS=[['kiosk','取號機'],['board','電子看板'],['phone','手機進度'],['counter','櫃臺端'],['citizen','民眾端螢幕']];
const DEVN=Object.fromEntries(DEVS);
const af=()=>{let a=(S.persona&&S.persona.af)||null;if(a&&S.leg&&a.then)a=a.then;return a||{}};
const hasOcr=()=>S.persona?!!af().ocr:true;
const signDocs=()=>SV[S.svc].sign||[];
const hasSign=()=>(S.persona?!!af().sign:true)&&signDocs().length>0;
const cn=()=>SV[S.svc].cn;
const cLabel=()=>cn()?L(`${cn()} 號櫃臺`,`Counter ${cn()}`):L('服務台','Help Desk');
const svcName=()=>L(SV[S.svc].tzh||SV[S.svc].zh,SV[S.svc].ten||SV[S.svc].en);
const itemName=()=>{const it=SV[S.svc].items[S.item];return L(it[0],it[1])};
const ahead=()=>S.phase==='near'?3:SV[S.svc].items[S.item][2];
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
   <div class="kv"><span class="body">${L('預估等候','Estimated')}</span><span class="title">${i<=1?estTxt(ahead()):'—'}</span></div>
   <div class="kv"><span class="body">${L('辦理位置','Where')}</span><span class="title">${fl}・${cLabel()}</span></div></div>
  <div class="note body">${note}</div></div>
  <div class="island ${p==='near'?'spot':''}"><span class="row gap-2.5"><span class="dot"></span><span class="strong">${no}</span></span><span class="strong">${i<=1?L(`前方 ${ahead()} 位`,`${ahead()} ahead`):p==='end'?L('已完成','Done'):L('服務中','In service')}</span></div></div>`};

DEV.citizen=()=>{const p=S.phase,i=pi(p),[dt,tm]=clock(),docs=signDocs();
 const here=(p==='call'||i>=pi('serve'))&&p!=='end';
 const side=`<div class="side">${brand()}<div><div class="num leading-none">${cn()?String(cn()).padStart(2,'0'):'S'}</div><div class="title light">${cn()?L('號櫃臺','Counter'):L('服務台','Help Desk')}</div></div><hr>
  <div><div class="body">${L('服務人員','Your officer')}</div><div class="display">王小明</div><div class="body">${L('就業服務員','Employment officer')}</div></div><hr>
  <div><div class="body mb-3">${L('目前服務號碼','Now serving')}</div><div class="mynum"><div class="display">${here?tno():'— —'}</div><div class="body">${here?svcName()+'｜'+itemName():L('請等候叫號','Please wait')}</div></div></div>
  <div class="flex-1"></div>${i>=pi('serve')&&here?`<div class="chip w strong self-start"><span class="dot bg-alert"></span>${L('本次服務錄音中','This session is recorded')}</div>`:''}</div>`;
 let c;
 if(!here) c=p==='end'?`<div class="flex-1"></div><div class="row gap-6"><span class="mark">${ico('check',48)}</span><div class="display">${L('服務完成，謝謝您','All done. Thank you.')}</div></div><div class="title light">${L('請記得帶走您的證件與隨身物品。','Please take your ID and belongings.')}</div><div class="flex-1"></div>`
  :`<div class="display"><span class="light">${L('歡迎光臨','Welcome')}</span><br>${L('請等候叫號','Please wait to be called')}</div><div class="paper border-0 bg-sunken justify-end"><span class="chip strong self-start">${L('輪播廣告','Rotating notice')}</span><div class="title">${L('專案缺工就業獎勵','Job incentive')}</div></div>`;
 else if(p==='call') c=`<div class="flex-1"></div><div class="display"><span class="light">${tno()}</span><br>${L('請就座','Please take a seat')}</div><div class="title light">${SV[S.svc].docs?L(`請準備：${SV[S.svc].docs}`,'Please have your documents ready.'):L('就服員馬上為您服務。','Your officer will be right with you.')}</div><div class="flex-1"></div>`;
 else if((p==='sign'||p==='signed')&&docs.length){const done=p==='signed';
  c=`<div class="display"><span class="light">${done?L('簽名完成','Signed'):L('請檢視並','Please review and')}</span><br>${done?L(`${docs.length} 份文件已簽署`,`${docs.length} documents signed`):L(`簽署 ${docs.length} 份文件`,`sign ${docs.length} documents`)}</div>
  <div class="row flex-1 min-h-0 gap-6 items-stretch"><div class="docs">${docs.map((d,k)=>{const ok=done||k<docs.length-1;return `<div class="doc1 strong ${ok?'':'cur'}"><span class="tick ${ok?'':'off'}">${ok?ico('check',22):''}</span>${d}</div>`}).join('')}
    <div class="signbox"><div class="body">${L('簽名','Signature')}</div><div class="title">${done?mask():'　'}</div></div></div>
   <div class="paper"><div class="title">${docs[docs.length-1]}</div><div class="body">勞動部勞動力發展署桃竹苗分署　竹北就業中心</div>
    <div class="fld body"><span>${L('姓名','Name')}</span><span>${mask()}</span></div><div class="fld body"><span>${L('身分證字號','ID number')}</span><span>A12••••789</span></div><div class="fld body"><span>${L('通訊地址','Address')}</span><span>新竹縣竹北市光明六路 ○○ 號</span></div>
    <div class="body">${L('以上資料由系統帶入（淺綠底），如有錯誤請告知承辦人。','Green fields were filled in by the system. Tell your officer if anything is wrong.')}</div></div></div>
  <div class="row between"><span class="strong">${L(`我同意以同一簽名套用至上列 ${docs.length} 份文件`,`I agree to use one signature for all ${docs.length} documents`)}</span>${done?btn('ph:sign',L('重簽','Sign Again')):btn('ph:signed',L('在簽名板上簽名','Sign on the Pad'),1)}</div>`}
 else{const idx={serve:0,profile:0,ocr:1,sign:2,signed:2,close:3}[p];
  const stp=[L('確認身分','Confirm identity'),L('拍攝文件','Scan documents'),L('簽署文件','Sign documents'),L('登錄結案','Wrap up')];
  c=`<div class="display"><span class="light">${L('服務進行中','In service')}</span><br>${itemName()}</div><div class="flex flex-col gap-4">${stp.map((t,k)=>`<div class="doc1 ${k===idx?'cur':''}"><span class="tick ${k<idx?'':'off'}">${k<idx?ico('check',22):''}</span><span class="title">${t}</span></div>`).join('')}</div>`}
 return `<div class="cz">${side}<div class="main"><div class="cont">${c}</div><div class="foot"><span class="row gap-5"><span class="chip y strong">${L('公告','Notice')}</span><span class="body">${L('本中心服務時間 08:00–17:00','Open 08:00–17:00')}</span></span><span class="body">${dt}　${tm}</span></div></div></div>`};

const cTop=tab=>`<div class="top"><div class="row">${brand()}
 <div class="tabs">${[['serve','叫號'],['profile','民眾資料'],['ocr','文件拍攝'],['sign','電子簽章'],['book','預約']].map(([p,t])=>`<button class="tab strong ${tab===p?'on':''}" data-act="ph:${p}">${t}</button>`).join('')}</div></div>
 <div class="row gap-4.5"><span class="chip s strong">${cn()?cn()+' 號櫃臺':'服務台'}・${SV[S.svc].floor}</span><span class="row body gap-2"><span class="dot bg-ok"></span>連線正常</span><span><span class="strong">王小明</span><br><span class="body muted">就業服務員</span></span><button class="cb strong">登出</button></div></div>`;
const cStrip=()=>{const i=pi(S.phase),st=[['profile','身分'],['ocr','文件'],['sign','簽署'],['close','登錄']];
 const cur=p=>pi(p)===i||(p==='sign'&&S.phase==='signed');
 return `<div class="strip"><span class="row gap-4"><span class="chip strong bg-success"><span class="dot bg-white"></span>服務中</span><span class="title text-spot">${tno()}</span><span class="body">${SV[S.svc].tzh||SV[S.svc].zh}｜${SV[S.svc].items[S.item][0]}・${mask()} A12••••789</span><span class="chip strong bg-muted"><span class="dot bg-alert"></span>錄音中</span></span>
 <span class="row gap-2">${st.map(([p,t])=>`<span class="chip strong ${cur(p)?'w':pi(p)<i?'bg-success':'bg-muted'}">${pi(p)<i&&!cur(p)?'✓ ':''}${t}</span>`).join('<span class="body">›</span>')}<button class="cb y strong ml-3" data-act="ph:close">完成服務</button></span></div>`};

DEV.counter=()=>{const p=S.phase,i=pi(p),s=SV[S.svc],it=s.items[S.item],nm=(s.tzh||s.zh)+'｜'+it[0],appt=S.no==='A128';
 const afterDocs=hasSign()?'sign':'close';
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
 if(i<=pi('serve')||p==='end'){
  const mine=i<=1,lost=p==='missed'||p==='back',late=!!(S.persona&&S.steps[S.step]&&S.steps[S.step].late);
  const rows=[['B320','失業給付｜初次申請','現場','過號','取號 10:15','12 分',0],(lost?[tno(),nm,'現場',p==='back'?'過號・已回來':'過號','叫號 10:32・保留至 11:02','14 分',1]:[mine?tno():'B128',mine?nm:'失業給付｜失業認定',appt||!mine?'預約':'現場',appt||!mine?'已報到':'候位',appt||!mine?'預約 10:30・報到 10:21':'取號 10:24','06 分',mine?1:2]),['B129','失業給付｜失業認定','現場','候位','取號 09:52','35 分',0],['B210','失業給付｜給付諮詢','預約','預約未報到','預約 11:30','—',2]];
  const two=(a,b)=>`<div class="row gap-3">${a}${b}</div>`;
  const hero=lost?`<div><div class="row gap-3"><span class="body">目前服務</span><span class="chip o strong">${p==='back'?'過號・已回來報到':'已過號・號碼保留 30 分鐘'}</span></div><div class="display">${p==='back'?tno()+' 已回來報到':'可叫下一號'}</div><div class="body">${p==='back'?'系統已排在目前這一位之後，按「重新叫號」請他到櫃臺':tno()+' 已移入過號保留；民眾回來報到後不用重新取號'}</div></div><div class="col w-110">${p==='back'?`<button class="cb y big title" data-act="ph:call">重新叫號　${tno()}</button>`:'<button class="cb y big title">叫下一號</button>'}${two('<button class="cb strong flex-1">暫停服務</button>','<button class="cb strong flex-1">人工取號</button>')}</div>`
   :i<=1||p==='end'?`<div><div class="body">目前服務</div><div class="display">${p==='end'?'已結案，可叫下一號':'尚未叫號'}</div><div class="body">候位 ${rows.length} 位・最久已等 35 分</div></div><div class="col w-110"><button class="cb y big title" data-act="ph:call">叫下一號${mine?'　'+tno():''}</button>${two('<button class="cb strong flex-1">暫停服務</button>','<button class="cb strong flex-1">人工取號</button>')}</div>`
   :p==='call'?`<div><div class="row gap-3"><span class="body">目前服務</span><span class="chip ${late?'o':'y'} strong">${late?'已叫號 3 分鐘・民眾未到':'已叫號・等待民眾到櫃臺'}</span></div><div class="num">${tno()}</div><div class="title">${nm}</div><div class="body mt-2.5">叫號 1 分鐘後自動再叫一次；3 分鐘未到會提醒，可按「過號」</div></div><div class="col w-110"><button class="cb y big title" data-act="ph:serve">開始服務</button>${two('<button class="cb strong flex-1" data-act="ph:call">重新叫號</button>','<button class="cb strong flex-1" data-act="ph:missed">過號</button>')}</div>`
   :`<div><div class="row gap-3"><span class="body">目前服務</span><span class="chip strong bg-success"><span class="dot bg-white"></span>服務中</span></div><div class="num">${tno()}</div><div class="title">${nm}</div><div class="row body gap-3.5 mt-2.5"><span>${appt?'預約 10:30':'現場取號'}</span><span>已服務 02:10</span><span class="chip strong bg-muted"><span class="dot bg-alert"></span>錄音中</span></div></div><div class="col w-110"><button class="cb y big title" data-act="ph:profile">民眾資料</button>${two('<button class="cb strong flex-1">暫停服務</button>','<button class="cb strong flex-1" data-act="transfer">轉案</button>')}</div>`;
  return `<div class="ct">${cTop('serve')}<div class="pg"><div class="col flex-1">
   <div class="hero">${hero}</div>
   <div class="card2 flex-1"><div class="row between"><span class="row gap-3.5 items-baseline"><span class="title">候位清單</span><span class="body muted">共 ${rows.length} 位・預約 2・現場 2</span></span><span class="row gap-1.5"><span class="chip strong">全部</span><span class="chip s strong">預約</span><span class="chip s strong">現場</span></span></div>
    <table><tr><th>號碼</th><th>業務</th><th>來源</th><th>報到狀態</th><th>時間</th><th>已等候</th><th></th></tr>${rows.map(r=>`<tr class="${r[6]===1?'me':r[6]===2?'ap':''}"><td class="title">${r[0]}</td><td>${r[1]}</td><td><span class="chip s strong">${r[2]}</span></td><td><span class="chip strong ${r[3].startsWith('過號')?'o':r[3]==='已報到'?'y':'s'}">${r[3]}</span></td><td class="muted">${r[4]}</td><td class="strong">${r[5]}</td><td class="text-right"><button class="cb strong" ${r[6]===1?'data-act="ph:call"':''}>${r[3].startsWith('過號')?'重新叫號':'指定叫號'}</button></td></tr>`).join('')}</table></div></div>
   <div class="col w-105"><div class="card2 s"><span class="strong">我的狀態</span><span class="row gap-1.5"><span class="chip strong">上線服務</span><span class="chip w strong">暫停</span><span class="chip w strong">離線</span></span><span class="body muted">今日排班：現場服務・08:30–17:30</span></div>
    <div class="row gap-3">${[['今日已服務','3 人次'],['平均處理','16 分'],['等候中',rows.length+' 位']].map(x=>`<div class="card2 s flex-1 gap-1"><span class="body">${x[0]}</span><span class="title">${x[1]}</span></div>`).join('')}</div>
    <div class="card2 hl"><span class="row strong gap-2"><span class="dot"></span>預約性專案業務提醒</span><span class="body">陳○明　失業給付｜給付諮詢・14:00<br>13:52 已報到・已等候 6 分・不經現場叫號</span><span class="row gap-2.5"><button class="cb k strong">已接待</button><button class="cb strong">找不到民眾</button></span></div>
    <div class="flex-1"></div><button class="cb al strong">緊急求助</button></div></div></div>`}
 const inp=(l,v)=>`<div><div class="body muted">${l}</div><div class="inp body">${v}</div></div>`;
 let body;
 /* flex-[1.6]／flex-[1.3]：民眾資料、文件拍攝兩頁左欄與右欄的寬度比例，各只用一次，不另建 token */
 if(p==='profile') body=`<div class="col flex-[1.6]"><div class="title">民眾資料</div>${appt?`<div class="card2 s bg-appt"><span class="strong">此民眾有預約　${nm}　10:30</span><span class="body">應備文件：${s.docs||'無'}</span></div>`:''}
   <div class="card2"><span class="strong">基本資料</span><div class="g2">${inp('姓名',mask())}${inp('身分證字號','A12••••789')}${inp('出生日期','民國 ○○ 年 ○ 月 ○ 日')}${inp('聯絡電話','0912-•••-678')}</div>${inp('通訊地址','新竹縣竹北市光明六路 ○○ 號')}
    <span class="strong">本次服務登錄</span><div class="g2">${inp('服務項目',it[0])}${inp('個案來源',appt?'預約':'現場取號')}</div>${inp('備註',af().memo||'（選填）')}
    <div class="row justify-end gap-2.5"><button class="cb strong" data-act="ph:ocr">文件掃描帶入資料</button><button class="cb y strong" data-act="ph:${hasOcr()?'ocr':afterDocs}">儲存，下一步</button></div></div></div>
   <div class="col card2 s flex-1"><span class="row gap-1.5"><span class="chip strong">服務歷程</span><span class="chip w strong">已掃描文件</span><span class="chip w strong">已簽文件</span></span>${af().first?'<span class="body">第一次來，沒有服務歷程。</span>':[['115/11/27 14:20',nm,'承辦：王小明'],['115/11/20 09:45','求職登記','承辦：林大明・推介 3 個職缺']].map(h=>`<div class="tl"><span class="dot bg-success mt-2"></span><div><div class="body muted">${h[0]}</div><div class="strong">${h[1]}</div><div class="body">${h[2]}</div></div></div>`).join('')}</div>`;
 else if(p==='ocr') body=`<div class="col card2 flex-[1.3]"><div class="row between"><span class="title">文件拍攝</span><button class="cb strong">查詢已存文件</button></div><div class="cam"><div class="idc"><div class="strong">身分證正面（示意）</div><span class="title">${mask()}</span><span class="body">A12••••789</span><span class="body">民國 ○○ 年 ○ 月 ○ 日</span></div></div>
    <div class="row between"><span class="row gap-1.5"><span class="chip strong">彩色</span><span class="chip s strong">灰階</span><span class="chip s strong">黑白</span></span><span class="row gap-2.5"><button class="cb strong">重新拍攝</button><button class="cb k strong">拍攝</button></span></div></div>
   <div class="col card2 s flex-1"><span class="row gap-3 items-baseline"><span class="title">辨識結果</span><span class="body muted">身分證正面・4 個欄位</span></span>${[['姓名',mask()],['身分證字號','A12••••789'],['發證日期','○○/○○/○○ 換發'],['出生日期','○○/○○/○○']].map(f=>`<div class="row between inp bg-white"><span class="row gap-5"><span class="body muted">${f[0]}</span><span class="strong">${f[1]}</span></span><span class="body text-success">✓ 已確認</span></div>`).join('')}<div class="flex-1"></div><button class="cb y big title" data-act="ph:${afterDocs}">確認</button></div>`;
 else if(p==='sign'||p==='signed'){const docs=signDocs(),done=p==='signed';
  body=`<div class="col card2 s w-85"><span class="row gap-3 items-baseline"><span class="title">本次簽署文件</span><span class="body muted">共 ${docs.length} 份</span></span>${docs.map((d,k)=>{const ok=done||k<docs.length-1;return `<div class="card2 ${ok?'':'hl'} bg-white gap-1.5"><span class="strong">${d}</span><span class="chip strong ${ok?'s':'y'} self-start">${ok?'✓ 已簽署':'民眾簽署中'}</span></div>`}).join('')}<button class="cb strong">＋ 加入表單</button></div>
  <div class="col card2 flex-1"><div class="row between"><span class="title">${docs[docs.length-1]||'（本業務無簽署文件）'}</span><span class="row gap-2.5"><button class="cb strong">下載</button><button class="cb strong">列印</button></span></div><div class="g2">${inp('姓名',mask())}${inp('身分證字號','A12••••789')}</div>${inp('通訊地址','新竹縣竹北市光明六路 ○○ 號')}<div class="body muted">以上資料由系統帶入，民眾如發現錯誤請告知承辦人。</div><div class="flex-1"></div><div class="signbox"><div class="strong">民眾簽名處</div><div class="body text-success">${done?'已簽名・'+mask():'等待民眾在簽名板簽名…'}</div></div></div>
  <div class="col card2 s w-85"><span class="title">簽署進度</span>${[['推送到民眾端',1],['民眾檢視文件',1],['同意一簽多頁',1],['民眾簽名',done],['存 PDF 歸檔',done]].map(x=>`<div class="tl"><span class="tick ${x[1]?'':'off'} size-6">${x[1]?ico('check',14):''}</span><span class="${x[1]?'strong':'body'}">${x[0]}</span></div>`).join('')}<div class="flex-1"></div><button class="cb ${done?'y':''} big title" ${done?'data-act="ph:close"':''}>${done?'套印機關印章，下一步':'等待民眾簽名'}</button></div>`}
 else body=`<div class="col card2 flex-1 max-w-225 mx-auto"><span class="title">結案登錄</span>${[['身分確認',1],['文件拍攝',hasOcr()],['文件簽署',hasSign()],['錄音存檔',1]].map(x=>`<div class="row between inp"><span class="strong">${x[0]}</span><span class="chip strong ${x[1]?'s':'w'}">${x[1]?'✓ 完成':'本次不需要'}</span></div>`).join('')}<span class="strong">服務結果</span><span class="row gap-2"><span class="chip strong">已完成</span><span class="chip s strong">需補件</span><span class="chip s strong">轉介其他單位</span><span class="chip s strong">另約時間</span></span>${inp('備註',af().memo||'（選填）')}<div class="flex-1"></div><div class="row justify-end gap-2.5"><button class="cb strong" data-act="ph:profile">返回修改</button><button class="cb y strong" data-act="ph:end">儲存並結案</button></div></div>`;
 return `<div class="ct">${cTop(p==='signed'?'sign':p==='close'?'':p)}<div class="pg flex-col gap-4.5">${cStrip()}<div class="row flex-1 min-h-0 gap-6 items-stretch">${body}</div></div></div>`};

/* 角色旅程：取號機步驟＋取號之後 */
function tail(a,out){const n=a.n||{},sv=SV[a.svc],fl=sv.floor,cl=sv.cn?sv.cn+' 號櫃臺':'服務台';
 if(!a.pcheck)out.push({d:'board',p:'wait',a:n.wait||`到 ${fl} 等候區，從電子看板確認目前叫到幾號`}); /* pcheck：已用手機掃預約單報到，直接接手機進度頁 */
 if(a.phone){out.push({d:'phone',p:'wait',a:n.pwait||'掃號碼單上的 QR Code，用手機看前方人數'});out.push({d:'phone',p:'near',a:'剩 3 位時手機提醒，回到等候區'});}
 out.push({d:a.phone?'phone':'board',p:'call',a:n.call||`叫到自己的號碼，前往 ${cl}`});
 if(a.miss){ /* 過號：號碼保留、報到後由就服員重新叫號，不用重新取號 */
  out.push({d:'counter',p:'call',late:1,a:'沒有人到櫃臺。叫號 1 分鐘後系統自動再叫一次；3 分鐘仍未到，櫃臺端提醒就服員'});
  out.push({d:'counter',p:'missed',a:'就服員按「過號」：號碼移入過號保留（30 分鐘），櫃臺接著叫下一號'});
  out.push({d:'board',p:'missed',a:n.missed||'回到等候區，看板上已經沒有自己的號碼'});
  out.push({d:'phone',p:'missed',a:'掃號碼單上的 QR Code，手機顯示「已過號，號碼保留中」，不用重新取號'});
  out.push({d:'phone',p:'back',a:'按「我回來了」報到（沒有手機的人到服務台報到）'});
  out.push({d:'counter',p:'back',a:'櫃臺端看到「過號・已回來」，目前這一位辦完後按「重新叫號」'});
  out.push({d:'board',p:'call',a:`看板再次推入自己的號碼，前往 ${cl}`});}
 out.push({d:'citizen',p:'call',a:'走到櫃臺，民眾端螢幕顯示自己的號碼，確認沒有走錯'});
 out.push({d:'counter',p:'serve',a:'就服員按「開始服務」，開始錄音'});
 if(a.then){out.push({d:'board',p:'wait',leg:1,a:a.then.n.xfer});tail(a.then,out);out.splice(out.length-0,0);return;}
 out.push({d:'counter',p:'profile',a:n.profile||'就服員確認民眾資料與本次服務項目'});
 if(a.ocr)out.push({d:'counter',p:'ocr',a:'拍攝證件，系統辨識後自動帶入欄位'});
 if(a.sign&&sv.sign){out.push({d:'counter',p:'sign',a:'就服員把文件推送到民眾端螢幕'});out.push({d:'citizen',p:'sign',a:n.sign||'在螢幕上檢視文件，在簽名板簽名'});out.push({d:'counter',p:'signed',a:'簽名回傳，套印機關印章並存檔'});}
 out.push({d:'counter',p:'close',a:'就服員登錄服務結果並結案'});
 out.push({d:'citizen',p:'end',a:n.end||'服務完成，帶走證件離開'});
}
function journey(P){const a=P.af,out=((a&&a.before)||[]).map(x=>({...x})).concat(P.steps.map(s=>({d:'kiosk',...s})));if(!a)return out;(a.pre||[]).forEach(x=>out.push(x));tail(a,out);
 // 轉案後第二段的第一步已由轉案步驟取代，移除重複的等候步驟
 for(let k=out.length-1;k>0;k--)if(out[k].d==='board'&&out[k].p==='wait'&&out[k-1].leg)out.splice(k,1);
 return out}


function render(){
  stage.className='d-'+S.dev+(S.large&&S.dev==='kiosk'?' large':'');
  stage.lang=S.lang==='en'?'en':'zh-Hant';
  stage.innerHTML=S.dev==='kiosk'?nav()+R[S.screen]():DEV[S.dev]();
  if(S.dev==='board')bdMotion();
  // 號碼單
  const tw=document.getElementById('ticketWrap');
  if(S.dev==='kiosk'&&['done','checked','printing','paper'].includes(S.screen)){
    const s=SV[S.svc],it=s.items[S.item],d=new Date(),p=n=>String(n).padStart(2,'0');
    tw.classList.remove('hidden');
    document.getElementById('ticket').innerHTML=`<div><div class="tk-b">${L('勞動部勞動力發展署桃竹苗分署','Taoyuan–Hsinchu–Miaoli Branch, WDA')}</div><div class="tk-t">${L('竹北就業中心','Zhubei Employment Center')}</div></div><hr>
      <div><div class="tk-t">${L(it[0],it[1])}</div><div class="tk-n">${tno()}</div></div>
      <div class="tk-b">${L(`前方等候：${it[2]} 人`,`Ahead of you: ${it[2]}`)}<br>${L(`辦理樓層：${s.floor}`,`Floor: ${s.floor}`)}</div>
      <div class="qr"></div><div class="tk-b">${L('進度查詢｜示範 QR Code','Check progress | sample QR code')}</div>
      <div class="tk-b">${L(`${d.getFullYear()-1911}/${p(d.getMonth()+1)}/${p(d.getDate())}　${p(d.getHours())}:${p(d.getMinutes())}　取號`,`${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`)}</div>`;
  } else tw.classList.add('hidden');
  renderPanel();
}
function track(){const nx=S.steps[S.step+1];if(!nx)return;if(nx.d==='kiosk'?(S.dev==='kiosk'&&S.screen===nx.s):(S.dev===nx.d&&S.phase===nx.p)){S.step++;if(nx.leg)applyLeg()}}
function applyLeg(){const t=S.persona.af.then;S.leg=1;S.svc=t.svc;S.item=t.item;S.no=t.no||null}
function setPhase(p){clearTimeout(timer);clearInterval(tick);S.phase=p;if(isPre(p))S.dev=preDev(p);track();render()}
function setDev(d){clearTimeout(timer);clearInterval(tick);S.dev=d;if(isPre(S.phase)&&preDev(S.phase)!==d)S.phase='wait';track();render()}
function go(screen,opt={}){
  clearTimeout(timer);clearInterval(tick);
  if(!S.flags.online && !['offline','desk'].includes(screen) && !opt.force) screen='offline';
  if(screen==='home'&&S.screen!=='iderror') S.id='';
  if(screen==='idinput'&&S.screen==='home') S.id='';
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
  const [a,v]=el.dataset.act.split(':');
  if(a==='go')go(v);
  else if(a==='svc'){S.svc=v;go('sub')}
  else if(a==='item'){S.item=+v;if(!(S.persona&&S.persona.af&&S.persona.af.no))S.no=null;go('printing')}
  else if(a==='ph')setPhase(v==='serve'&&pi(S.phase)<pi('call')?S.phase:v)
  else if(a==='transfer'){const k=S.steps.findIndex(x=>x.leg);if(k>=0)jumpStep(k);else{S.svc='cash';S.item=0;S.no='A131';setPhase('wait')}}
  else if(a==='checkin'){S.svc='cash';S.item=1;S.no='A128';setPhase('wait')}
  else if(a==='scan')go('scanning');
  else if(a==='lang'){S.lang=S.lang==='en'?'zh':'en';render()}
  else if(a==='large'){S.large=!S.large;render()}
  else if(a==='key'){if(S.id.length<10){S.id+=v;render()}}
  else if(a==='del'){S.id=S.id.slice(0,-1);render()}
  else if(a==='submit'){/^[A-Z][0-9]{9}$/.test(S.id)?go(S.flags.appt?'checked':'noappt'):go('iderror')}
});

/* ───────── 面板 ───────── */
const psel=document.getElementById('psel');
psel.innerHTML='<option value="">自由操作（不指定角色）</option>'+PERSONAS.map((p,i)=>`<option value="${i}">${String(i+1).padStart(2,'0')}　${p.name}｜${p.goal}${p.af&&SV[p.af.svc]&&SV[p.af.svc].floor!=='1F'?'（不同樓層）':''}</option>`).join('');
function baseState(){const P=S.persona,a=P&&P.af;S.leg=0;S.no=(a&&a.no)||null;if(a){S.svc=a.svc;S.item=a.item}S.phase='wait';S.id=''}
function setPersona(i){
  clearTimeout(timer);clearInterval(tick);
  S.persona=i===''||i==null?null:PERSONAS[+i];psel.value=i==null?'':i;
  const f=(S.persona&&S.persona.flags)||{};
  S.lang=f.lang||'zh';S.large=!!f.large;S.step=0;
  S.flags.appt=f.appt!==false;S.flags.paper=f.paper!==false;S.flags.online=f.online!==false;
  S.steps=S.persona?journey(S.persona):[];baseState();
  S.dev='kiosk';S.screen=(S.persona&&S.steps[0].s)||'home';
  if(S.persona&&S.steps[0].d!=='kiosk'){S.dev=S.steps[0].d;S.phase=S.steps[0].p}
  render();
}
function jumpStep(n){if(!S.persona||n<0||n>=S.steps.length)return;clearTimeout(timer);clearInterval(tick);
  const st=S.steps[n];S.step=n;baseState();
  if(S.steps.slice(0,n+1).some(x=>x.leg))applyLeg();
  if(st.d==='kiosk'){if(st.svc)S.svc=st.svc;if(st.item!=null)S.item=st.item;
    if(st.s==='idinput')S.id=S.persona.flags.typo?(n>2?'A12345678':''):'';
    go(st.s,{jump:true,force:true})}
  else{S.dev=st.d;S.phase=st.p;render()}}
function renderPanel(){
  const P=S.persona,box=document.getElementById('pinfo');
  if(!P){box.innerHTML='<div class="box">選一位角色，畫面會帶入他的語言、字級與情境，並列出他從取號到結案、跨五個裝置的每一步。也可以不選角色，用上方「裝置」與下方「流程階段」自由切換。</div>';}
  else{
    const tagName={pass:'達標',warn:'留意'};
    box.innerHTML=`<div class="box"><b>${P.name}</b>　${P.who}<br><b>目標</b>　${P.goal}<br><b>難處</b>　${P.block}</div>
    <h2>他要走的路</h2><div class="pn"><button class="pb" data-nav="-1">← 上一步</button><button class="pb go" data-nav="1">下一步 →</button></div><ol>${S.steps.map((s,i)=>`<li class="${i===S.step?'cur':i<S.step?'past':''}"><button type="button" data-step="${i}"${i===S.step?' aria-current="step"':''}><small>${DEVN[s.d]}</small>${s.a}</button></li>`).join('')}</ol>
    <h2>視覺檢核</h2><div class="box">${P.checks.concat((P.af&&P.af.x)||[]).map(c=>`<div class="chk"><span class="tag ${c.r}">${tagName[c.r]}</span><div><b>${c.t}</b>${c.b?`<br><span class="text-panel-text-subtle">原稿</span>　${c.b}`:''}<br><span class="text-panel-text-subtle">現在</span>　${c.a}</div></div>`).join('')}</div>`;
  }
  document.querySelectorAll('[data-flag]').forEach(b=>{const k=b.dataset.flag;b.classList.toggle('on',S.flags[k]);
    b.textContent={appt:S.flags.appt?'有預約':'查無預約',paper:S.flags.paper?'有紙':'缺紙',online:S.flags.online?'連線中':'斷線',auto:S.flags.auto?'自動返回：開':'自動返回：關'}[k]});
  document.getElementById('devs').innerHTML=DEVS.map(([k,n])=>`<button class="pb ${S.dev===k?'on':''}" data-dev="${k}">${n}</button>`).join('');
  document.getElementById('phases').innerHTML=PRE.concat(PHASES).map(([k,n])=>`<button class="pb ${S.dev!=='kiosk'&&S.phase===k?'on':''} text-sm" data-phase="${k}">${n}</button>`).join('');
  document.getElementById('screens').innerHTML=SCREENS.map(([k,n])=>`<button class="pb ${S.dev==='kiosk'&&S.screen===k?'on':''} text-sm" data-screen="${k}">${n}</button>`).join('');
}
document.getElementById('panel').addEventListener('click',e=>{
  const st=e.target.closest('[data-step]');if(st)return jumpStep(+st.dataset.step);
  const nv=e.target.closest('[data-nav]');if(nv)return jumpStep(S.step+ +nv.dataset.nav);
  const dv=e.target.closest('[data-dev]');if(dv)return setDev(dv.dataset.dev);
  const ph=e.target.closest('[data-phase]');if(ph){if(S.dev==='kiosk')S.dev='board';return setPhase(ph.dataset.phase)}
  const sc=e.target.closest('[data-screen]');if(sc){if(sc.dataset.screen==='idinput')S.id='';return go(sc.dataset.screen,{jump:true,force:true})}
  const fl=e.target.closest('[data-flag]');if(fl){const k=fl.dataset.flag;S.flags[k]=!S.flags[k];if(k==='online')return go(S.flags.online?'home':'offline',{jump:true});render()}
});
psel.onchange=()=>setPersona(psel.value);
const cur=()=>psel.value===''?-1:+psel.value;
document.getElementById('pprev').onclick=()=>setPersona((cur()-1+PERSONAS.length)%PERSONAS.length);
document.getElementById('pnext').onclick=()=>setPersona((cur()+1)%PERSONAS.length);
document.getElementById('prestart').onclick=()=>setPersona(psel.value);
document.getElementById('simscan').onclick=()=>go('scanning');
const panel=document.getElementById('panel'),tg=document.getElementById('toggle');
/* 只在寬螢幕隱藏（lg:hidden）：縮回窄螢幕時面板仍會出現在畫面下方，不會因為看不到切換鈕而找不回來 */
tg.onclick=()=>{const hide=panel.classList.toggle('lg:hidden');tg.textContent=hide?'顯示面板':'隱藏面板';tg.setAttribute('aria-expanded',String(!hide));fit()};
/* 方向鍵切換步驟與角色。原型的單鍵「P」切換面板已移除：單一字元快捷鍵會與輔助技術的按鍵衝突（WCAG 2.1.4），改用畫面右上的按鈕 */
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||['SELECT','INPUT','TEXTAREA'].includes(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();jumpStep(S.step+1)}if(e.key==='ArrowLeft'){e.preventDefault();jumpStep(S.step-1)}if(e.key==='ArrowDown'){e.preventDefault();document.getElementById('pnext').click()}if(e.key==='ArrowUp'){e.preventDefault();document.getElementById('pprev').click()}});
function fit(){const w=document.getElementById('stageWrap'),k=Math.min(w.clientWidth/1920,w.clientHeight/1080);stage.style.transform=`scale(${k})`;const b=document.getElementById('stageBox');b.style.width=1920*k+'px';b.style.height=1080*k+'px'}
addEventListener('resize',fit);

/* ───────── 自動檢核：實際量測每個畫面 ───────── */
function lum(c){const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return {l:.2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2]),a:m[3]===undefined?1:m[3]}}
function bgOf(el){while(el&&el!==document.body){const b=getComputedStyle(el).backgroundColor;if(lum(b).a>0.5)return b;el=el.parentElement}return 'rgb(255,255,255)'}
function measure(){
  const sizes=new Set(),weights=new Set();let minC=99,over=0,cjk=0,minT=999;
  const w=document.createTreeWalker(stage,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){const n=w.currentNode;if(!n.textContent.trim())continue;const el=n.parentElement,cs=getComputedStyle(el);
    if(!el.closest('[data-brand]')){sizes.add(parseFloat(cs.fontSize));weights.add(+cs.fontWeight);} /* 機關識別（標誌＋名稱）視為一個圖形，不計入字級 */
    const a=lum(cs.color).l,b=lum(bgOf(el)).l;minC=Math.min(minC,(Math.max(a,b)+.05)/(Math.min(a,b)+.05));
    if(S.lang==='en'&&/[一-鿿]/.test(n.textContent)&&!el.closest('[data-act="lang"]'))cjk++;}
  stage.querySelectorAll('*').forEach(el=>{if(el.scrollWidth>el.clientWidth+1&&getComputedStyle(el).overflow!=='visible')over++;});
  stage.querySelectorAll('.title,.display,.body,.strong,.num,button').forEach(el=>{const r=el.getBoundingClientRect(),s=stage.getBoundingClientRect();if(r.right>s.right+1||r.bottom>s.bottom+1)over++;});
  stage.querySelectorAll('.card,.item,.scanbox,.status,.detail,.fact,.metric,.btn,.tool,.manual,.field,.pad,.cont,.pg,.col,.card2,.hero,.rowc,.now,.side,.paper,.cb,.tcard,.calls,.ad,.docs,.top,.strip,.island,.foot').forEach(el=>{if(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)over++;});
  const ba=stage.querySelector('.body-area');if(ba&&ba.scrollHeight>ba.clientHeight+1)over++;
  stage.querySelectorAll('button[data-act]').forEach(el=>{minT=Math.min(minT,el.offsetHeight)});
  return {sizes:[...sizes].sort((a,b)=>a-b),weights:[...weights].sort(),minC:+minC.toFixed(1),over,cjk,minT};
}
function paint(){stage.className='d-'+S.dev+(S.large&&S.dev==='kiosk'?' large':'');stage.innerHTML=S.dev==='kiosk'?nav()+R[S.screen]():DEV[S.dev]()}
function runAudit(){
  const P=S.persona,ST=S.steps,keep=JSON.stringify({...S,persona:null,steps:[]}),out=[];S.persona=null;
  for(const [lang,large] of [['zh',false],['zh',true],['en',false],['en',true]]){S.lang=lang;S.large=large;S.dev='kiosk';
    for(const [k] of SCREENS){S.screen=k;S.svc='job';S.item=0;S.no=null;S.id='A12345';paint();out.push({dev:'kiosk',mode:lang+(large?'-large':''),screen:k,...measure()});}}
  S.large=false;
  for(const dev of ['board','phone','citizen','counter'])for(const lang of dev==='counter'?['zh']:['zh','en'])for(const svc of ['cash','job'])for(const [ph] of PRE.filter(x=>x[2]===dev).concat(PHASES)){
    S.dev=dev;S.lang=lang;S.svc=svc;S.item=0;S.phase=ph;paint();const m=measure();m.cjk=0;out.push({dev,mode:lang,screen:svc+'/'+ph,...m});}
  Object.assign(S,JSON.parse(keep));S.persona=P;S.steps=ST;render();return out;
}
function exportAll(){return PERSONAS.map(p=>({id:p.id,steps:journey(p).map(s=>[s.d,s.a]),x:(p.af&&p.af.x)||[]}))}
window.runAudit=runAudit;window.exportAll=exportAll;
document.getElementById('auditBtn').onclick=()=>{
  const r=runAudit(),o=document.getElementById('auditOut');o.classList.remove('hidden');
  const by={};r.forEach(x=>{const k=DEVN[x.dev]+'・'+x.mode;(by[k]=by[k]||[]).push(x)});
  o.innerHTML='<table><tr><th>裝置・模式</th><th>字級</th><th>對比</th><th>破版</th></tr>'+Object.entries(by).map(([m,a])=>{
    const sz=[...new Set(a.flatMap(x=>x.sizes))].sort((p,q)=>p-q);
    return `<tr><td>${m}</td><td>${sz.join('/')}</td><td>${Math.min(...a.map(x=>x.minC))}:1</td><td>${a.reduce((t,x)=>t+x.over+x.cjk,0)}</td></tr>`}).join('')+'</table>';
};

fit();render();setInterval(()=>{if(!['idinput','done','checked','scanning','printing'].includes(S.screen)){const c=stage.querySelector('.clock');if(c){const d=new Date(),p=n=>String(n).padStart(2,'0');c.lastElementChild.textContent=p(d.getHours())+':'+p(d.getMinutes())}}},20000);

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
