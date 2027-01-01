/* 刷哪張 — 資料檔（第 2 版格式）。每月更新只改這個檔。
   每張卡 r[情境代號] = 一串「回饋項目」，網頁會把使用者「拿得到的項目」加起來。
   一個項目的欄位：
     p    = 這一項給幾 %（現金或點數）
     m    = 這一項是每幾元給 1 哩（哩程卡用；多項會相加，例如兩個 m:18 等於 9 元 1 哩）
     need = 要符合什麼才算進去。寫這張卡 opts 裡的代號（使用者自己勾「我有」），
            或寫 "bday"（使用者設定的生日月等於這個月）。可以是一個字串或陣列（全部都要符合）
     sw   = 要先切到哪個方案（只提醒，不擋計算）
     cap  = 這一項最多算到刷多少元（台幣）；超過的部分這一項不給
     net  = 這一項只有某個卡別才有（例如 "JCB"）；使用者有這張卡但卡別不對就不算
     solo = 這一項成立時，只算標了 solo 的項目，其他項目不算（例如生日月改切別的方案）
     t    = 一句白話說明；u = 期限；q: 1 = 還沒查到當年度正式公告（畫面標「待確認」）
   卡片欄位：nets = 這張卡有哪些卡別（例如 ["Visa", "萬事達", "JCB"]）；只有卡別會影響回饋或能不能刷的卡才要填。
   merchants 的 noNet = 這個地方哪些卡別常刷不過（例如 ["JCB"]），畫面會提醒。
   卡片欄位：fee = 年費（數字開頭就是金額，例如 "22,000" 或 "3,000，首年免"；其他寫法照字面顯示，例如 "免年費"）。沒查到就不要填。
   卡片欄位：nofee: 1 = 這張卡國外交易不收 1.5% 手續費。
   卡片欄位：fam = 同一張卡的不同卡等歸在同一組（fname 是組名、tier 是卡等名、fdef: 1 是還沒選卡等時先用哪一個算）。
   skipped = 沒有收進來的卡（分組列出，給使用者自己去查）。
   卡片欄位：opts = 使用者可以勾的個人狀態 {代號: 白話說明}；status: "old" = 整張卡還是去年的資料。
   scenarios：fb = 這張卡沒有這個情境時，改看哪個情境；os: 1 = 國外交易（會另收 1.5% 手續費）。
   merchants：打字搜尋用。m = 店名關鍵字（小寫），k = 輔助字（日本、官網…），sc = 對到哪個情境，tip = 提醒。 */
window.CARD_DATA = {
  updated: "2027/01/02",
  nextCheck: "2027/02/02",
  feePct: 1.5,
  changes: [
    "年費：今天補了 65 張，現在大部分的卡都看得到年費和免年費條件。",
    "生日月：全部有卡片介紹頁的卡都查過一輪。有刷卡加碼的是 CUBE、華航、星宇、亞洲萬里通、Agoda 聯名卡；國泰航空、長榮簽帳白金、第一銀行一卡通、永豐是生日禮或不定期活動，寫在備註。",
    "亞洲萬里通聯名卡：國外刷外幣改成 10 元 1 里，生日當月 5 元 1 里（2026 年規則）。",
    "記帳可以打字選卡，也可以一次貼上多筆。",
    "國泰 CUBE 卡：7-11 改切「台塑家」、全聯改切「全支付」才有 2%；生日當月切「慶生月」，東京迪士尼、大阪環球影城現場刷 10%。",
    "富邦 J 卡：日本、韓國、泰國 3% 不限額，確定延到 2027 年底；再加 3% 的登錄活動先到 3/31。",
    "目前共收 117 張卡。"
  ],
  skipped: [
    { g: "刷卡回饋很低（多半 0.5% 以下）", list: ["玉山 數位 e 卡", "玉山 icash 聯名卡", "中信 LaLaport 聯名卡", "永豐 三井 Outlet 卡", "富邦 鑽保卡", "元大 分享黑啤卡", "國泰世華 世界卡", "台新 新光三越聯名卡", "台新 財富無限卡、環球無限卡", "台新 昇恆昌聯名卡（御璽、白金、普卡）", "台新 棉花田聯名卡", "台新 大全聯信用卡"] },
    { g: "已經停辦或即將停發", list: ["玉山 Only 卡", "玉山 家樂福聯名卡", "渣打 LINE Bank 聯名卡", "富邦 無限卡", "永豐 財富無限卡"] },
    { g: "查到的資料不夠，還沒辦法算", list: ["中信 Yahoo 聯名卡", "中信 大中華攜手飛聯名卡", "遠東 Bankee 信用卡", "遠東 HAPPY GO 世界卡、無限卡", "遠東 New Century 世界卡、無限卡", "星展 PChome 聯名卡", "星展 極耀無限卡", "合庫 利 high 卡", "台中銀 My Sense 御璽卡", "第一 icash 聯名卡、悠遊聯名卡", "兆豐 雙幣鈦金商旅卡、無限卡、世界卡"] },
    { g: "百貨、賣場聯名卡（優惠主要是館內折扣和停車）", list: ["聯邦 微風聯名卡", "中信 漢神百貨聯名卡", "中信 Global Mall 聯名卡", "中信 勤美天地聯名卡", "中信 無印良品聯名卡", "玉山 漢神巨蛋聯名卡", "玉山 南山廣場聯名卡", "玉山 中友百貨聯名卡", "富邦 台茂聯名卡", "永豐 美麗華卡", "華南 夢時代聯名卡"] },
    { g: "還沒查的銀行", list: ["土地銀行", "台灣銀行", "安泰銀行", "王道銀行", "高雄銀行", "三信商銀", "各家的認同卡、學校卡、地方聯名卡"] }
  ],
  scenarios: [
    { id: "jp_store", g: "日本", name: "日本店裡刷卡", os: 1, fb: "ov_store" },
    { id: "jp_online", g: "日本", name: "日本的網站", os: 1, fb: "ov_online" },
    { id: "jp_park", g: "日本", name: "迪士尼、環球影城", os: 1, fb: "jp_store" },
    { id: "jp_suica", g: "日本", name: "手機儲值西瓜卡", os: 1 },
    { id: "kt_store", g: "出國", name: "韓國、泰國店裡刷卡", os: 1, fb: "ov_store" },
    { id: "ov_store", g: "出國", name: "其他國家店裡刷卡", os: 1, fb: "tw_general" },
    { id: "ov_online", g: "出國", name: "其他國家的網站", os: 1, fb: "tw_general" },
    { id: "flight", g: "出國", name: "買機票", fb: "tw_general" },
    { id: "hotel", g: "出國", name: "訂房網訂住宿", fb: "tw_general" },
    { id: "tw_general", g: "台灣", name: "一般刷卡" },
    { id: "tw_online", g: "台灣", name: "蝦皮、momo 網購", fb: "tw_general" },
    { id: "tw_food", g: "台灣", name: "餐廳、外送", fb: "tw_general" },
    { id: "tw_dept", g: "台灣", name: "百貨公司", fb: "tw_general" },
    { id: "tw_cvs", g: "台灣", name: "超商", fb: "tw_general" },
    { id: "tw_px", g: "台灣", name: "全聯", fb: "tw_general" },
    { id: "costco", g: "台灣", name: "好市多", tip: "好市多店內刷卡只收富邦 Costco 聯名卡，其他卡不能刷。" },
    { id: "gas", g: "台灣", name: "中油加油", fb: "tw_general" },
    { id: "sub", g: "台灣", name: "AI、影音訂閱", fb: "tw_general" },
    { id: "linepay", g: "台灣", name: "用 LINE Pay 付", fb: "tw_general" },
    { id: "hsr", g: "台灣", name: "高鐵", fb: "tw_general" },
    { id: "telecom", g: "台灣", name: "電信費", tip: "這裡只列出查得到電信費回饋的卡。其他卡繳電信費多半不給回饋，或只有最基本的。" }
  ],
  merchants: [
    { n: "日本 Apple 官網", m: ["apple", "蘋果"], k: ["日本", "官網", "網站", "線上", "網購"], sc: "jp_online", noNet: ["JCB"], tip: "官網結帳不算店裡刷卡，所以店裡才有的加倍、加碼都拿不到。官網不一定收台灣發的卡（JCB 常刷不過），刷不過可以換 Visa 或萬事達，或改到日本直營店現場刷。", q: 1 },
    { n: "日本 Apple 直營店（現場）", m: ["apple", "蘋果"], k: ["日本", "直營店", "門市", "現場", "店裡"], sc: "jp_store" },
    { n: "台灣 Apple 官網、直營店", m: ["apple", "蘋果"], k: ["台灣", "官網", "直營店"], sc: "tw_general", tip: "選分期 0 利率的話，多數銀行就不給回饋了。" },
    { n: "日本亞馬遜", m: ["amazon", "亞馬遜"], k: ["日本", "網站"], sc: "jp_online" },
    { n: "日本樂天市場", m: ["樂天", "rakuten"], k: ["日本", "網站"], sc: "jp_online" },
    { n: "ZOZOTOWN", m: ["zozo"], k: ["日本", "網站"], sc: "jp_online" },
    { n: "Mercari、日本雅虎拍賣", m: ["mercari", "煤爐", "雅虎", "yahoo"], k: ["日本", "網站"], sc: "jp_online" },
    { n: "日本迪士尼官網、App 買票或點餐", m: ["迪士尼", "disney"], k: ["官網", "app", "網站", "線上", "買票", "門票"], sc: "jp_online", tip: "在官網或 App 付款算網路交易；銀行有時不認成樂園，加碼不一定有。", q: 1 },
    { n: "東京迪士尼（園區現場）", m: ["迪士尼", "disney"], k: ["日本", "東京", "現場", "園區", "樂園"], sc: "jp_park" },
    { n: "大阪環球影城（現場）", m: ["環球", "usj"], k: ["日本", "大阪", "現場"], sc: "jp_park" },
    { n: "日本藥妝店（松本清、大國、SUNDRUG）", m: ["藥妝", "松本清", "大國", "sundrug", "鶴羽", "cosmos"], k: ["日本"], sc: "jp_store" },
    { n: "唐吉訶德", m: ["唐吉", "驚安", "donki", "don quijote"], k: ["日本"], sc: "jp_store" },
    { n: "Bic Camera、Yodobashi、電器行", m: ["bic", "yodobashi", "友都八喜", "電器"], k: ["日本"], sc: "jp_store" },
    { n: "UNIQLO、GU（日本門市）", m: ["uniqlo", "gu", "優衣庫"], k: ["日本", "門市"], sc: "jp_store" },
    { n: "日本百貨、Outlet", m: ["百貨", "outlet", "大丸", "高島屋", "伊勢丹", "阪急", "parco", "lumine"], k: ["日本"], sc: "jp_store" },
    { n: "日本超商、超市", m: ["lawson", "羅森", "超市", "aeon", "永旺", "maruetsu"], k: ["日本"], sc: "jp_store" },
    { n: "日本餐廳", m: ["燒肉", "拉麵", "壽司", "居酒屋"], k: ["日本", "餐廳"], sc: "jp_store" },
    { n: "日本機場免稅店", m: ["免稅", "ana festa", "anafesta", "羽田", "成田", "關西機場"], k: ["日本", "機場"], sc: "jp_store" },
    { n: "西瓜卡、PASMO、ICOCA 儲值", m: ["西瓜卡", "suica", "pasmo", "icoca", "交通卡"], k: ["儲值", "日本"], sc: "jp_suica" },
    { n: "PayPay 掃碼", m: ["paypay"], k: ["日本"], sc: "jp_store", tip: "用台灣的全支付、街口掃 PayPay 不收 1.5% 手續費，常比直接刷卡划算；這頁只排信用卡。" },
    { n: "韓國店裡刷卡", m: ["韓國", "首爾", "釜山"], k: [], sc: "kt_store" },
    { n: "泰國店裡刷卡", m: ["泰國", "曼谷"], k: [], sc: "kt_store" },
    { n: "中國大陸掃碼（支付寶、微信）", m: ["支付寶", "微信", "大陸", "中國", "上海"], k: ["掃碼"], sc: "ov_online", tip: "掃碼不算店裡面對面刷卡，國外加倍通常拿不到。" },
    { n: "淘寶", m: ["淘寶", "taobao"], k: [], sc: "ov_online" },
    { n: "華航、長榮、星宇官網買機票", m: ["機票", "華航", "長榮", "星宇", "航空"], k: ["官網"], sc: "flight" },
    { n: "Trip.com、Agoda、Klook、KKday", m: ["trip", "agoda", "klook", "kkday", "訂房"], k: [], sc: "hotel" },
    { n: "Booking.com、Airbnb", m: ["booking", "airbnb"], k: [], sc: "hotel", tip: "國泰 CUBE 卡今年在 Booking、Airbnb 沒有加碼了。" },
    { n: "蝦皮、momo、PChome、酷澎", m: ["蝦皮", "momo", "pchome", "酷澎", "coupang"], k: [], sc: "tw_online" },
    { n: "餐廳、Uber Eats、foodpanda", m: ["餐廳", "uber eats", "ubereats", "foodpanda", "熊貓", "外送", "麥當勞"], k: ["台灣"], sc: "tw_food" },
    { n: "新光三越、SOGO、遠百等百貨", m: ["新光三越", "sogo", "遠百", "微風", "101", "漢神"], k: ["台灣"], sc: "tw_dept" },
    { n: "7-11、全家、萊爾富", m: ["7-11", "711", "全家", "萊爾富", "超商"], k: ["台灣"], sc: "tw_cvs" },
    { n: "全聯", m: ["全聯", "px"], k: [], sc: "tw_px" },
    { n: "好市多", m: ["好市多", "costco"], k: [], sc: "costco" },
    { n: "中油加油", m: ["加油", "中油"], k: [], sc: "gas" },
    { n: "ChatGPT、Claude、Netflix、YouTube 等訂閱", m: ["chatgpt", "claude", "gemini", "netflix", "youtube", "spotify", "disney+", "訂閱"], k: [], sc: "sub" },
    { n: "LINE Pay 付款", m: ["line pay", "linepay"], k: [], sc: "linepay" },
    { n: "高鐵", m: ["高鐵"], k: [], sc: "hsr" },
    { n: "電信費（中華電信、台灣大哥大、遠傳）", m: ["電信", "中華電信", "台灣大", "遠傳", "電話費", "手機費"], k: [], sc: "telecom", tip: "電信聯名卡的加碼只限自家電信費，每一項都有寫是哪一家。" },
    { n: "日本的網站（其他）", m: [], k: ["日本", "官網", "網站", "網購", "線上"], need: ["日本"], sc: "jp_online" },
    { n: "日本店裡刷卡（其他）", m: [], k: ["日本", "東京", "大阪", "沖繩", "京都", "北海道", "福岡"], sc: "jp_store" },
    { n: "其他國家的網站", m: [], k: ["國外", "海外", "美國", "歐洲", "官網", "網站"], need: ["國外", "海外", "美國", "歐洲"], sc: "ov_online" },
    { n: "其他國家店裡刷卡", m: [], k: ["國外", "海外", "美國", "歐洲", "香港", "新加坡"], sc: "ov_store" }
  ],
  cards: [
    { id: "cube", bank: "國泰世華", name: "CUBE 卡", kind: "pts", unit: "小樹點", nets: ["Visa", "萬事達", "JCB"],
      fee: "1,800，首年免，辦電子帳單就免",
      opts: { lv2: "我用 CUBE App 繳卡費，或有設國泰帳戶自動扣繳" },
      note: "每天只能選一個方案，刷之前先在 CUBE App 切好；沒切到對的方案只有 0.3%。生日當月可切「慶生月」：指定餐廳、樂園、KTV 10%，指定百貨、外送、購票平台 3.5%（店家名單以 CUBE App 為準）。JCB 卡別另外有：沖繩指定商店 10%（到 2027/3/31，每期最多回饋 2 萬日圓）、名古屋指定店家最高 10%（每期最多 2,000 日圓）。",
      r: {
        tw_general: [{ p: 0.3, t: "沒有對應方案時的回饋" }],
        ov_store: [{ p: 2, sw: "趣旅行", u: "2027/6/30" }, { p: 1, need: "lv2" }],
        jp_store: [{ p: 2, sw: "趣旅行", u: "2027/6/30" }, { p: 1, need: "lv2" }, { p: 0.5, net: "JCB", t: "JCB 卡別可以改切限時的「JCB 冬日遊／日本賞」方案，日本店裡 3.5%；1 月之後有沒有延續待確認", q: 1 }],
        ov_online: [{ p: 0.3, t: "國外網站不在加碼名單裡", q: 1 }],
        jp_park: [{ p: 2, sw: "趣旅行", u: "2027/6/30" }, { p: 1, need: "lv2" }, { p: 10, need: "bday", solo: 1, sw: "慶生月", t: "生日當月改切「慶生月」，東京迪士尼、大阪環球影城現場刷 10%；線上買票不算", u: "2027/3/31" }],
        jp_suica: [{ p: 2, sw: "趣旅行", t: "用 Apple 錢包儲值", u: "2027/6/30" }, { p: 1, need: "lv2" }],
        flight: [{ p: 2, sw: "趣旅行", t: "限指定航空公司的官網或 App", u: "2027/6/30" }, { p: 1, need: "lv2" }],
        hotel: [{ p: 2, sw: "趣旅行", t: "Agoda、Trip.com、Klook、KKday 有；Booking、Airbnb 沒有", u: "2027/6/30" }, { p: 1, need: "lv2" }],
        tw_online: [{ p: 2, sw: "玩數位", t: "蝦皮、momo、PChome、酷澎", u: "2027/6/30" }, { p: 1, need: "lv2" }],
        tw_food: [{ p: 2, sw: "樂饗購", t: "餐券不算", u: "2027/6/30" }, { p: 1, need: "lv2" }],
        tw_dept: [{ p: 2, sw: "樂饗購", t: "限指定百貨，店中櫃不算", u: "2027/6/30" }, { p: 1, need: "lv2" }],
        tw_cvs: [{ p: 2, sw: "台塑家", t: "7-11、全家、萊爾富", u: "2027/6/30" }],
        tw_px: [{ p: 2, sw: "全支付", t: "要用全支付或 PX Pay 綁卡付，直接刷卡沒有", u: "2027/6/30" }],
        gas: [{ p: 2, sw: "集精選", t: "限中油直營站", u: "2027/6/30" }],
        sub: [{ p: 2, sw: "玩數位", t: "ChatGPT、Claude、Gemini、Netflix、YouTube 等", u: "2027/6/30" }, { p: 1, need: "lv2" }],
        hsr: [{ p: 2, sw: "趣旅行", u: "2027/6/30" }, { p: 1, need: "lv2" }]
      } },
    { id: "ci_dz", fam: "ci_ca", fname: "華航聯名卡", tier: "鼎尊無限", bank: "中國信託", name: "華航聯名卡（鼎尊）", kind: "mile", unit: "華航哩程",
      fee: "22,000", note: "稅、罰單、管理費、電信費、分期都不給哩程。",
      r: {
        tw_general: [{ m: 18, t: "基本哩程" }],
        ov_store: [{ m: 18, t: "基本哩程" }, { m: 18, t: "國外店裡面對面刷，加一倍" }, { m: 18, need: "bday", t: "生日當月在國外店裡刷，再加一倍" }],
        ov_online: [{ m: 18, t: "網路交易、掃碼都不加倍，只有基本哩程" }],
        jp_suica: [{ p: 0, t: "儲值類不給哩程", q: 1 }],
        flight: [{ m: 18, t: "基本哩程" }, { m: 18, t: "限華航、華信官網買票，加一倍" }],
        hotel: [{ m: 18, t: "基本哩程" }, { m: 18, t: "Agoda、Trip.com、Booking、Airbnb 等訂房平台，加一倍" }],
        tw_cvs: [{ p: 0, t: "四大超商不給哩程" }],
        tw_px: [{ p: 0, t: "全聯不給哩程" }]
      } },
    { id: "ci_cc", fam: "ci_ca", fname: "華航聯名卡", tier: "璀璨無限", fdef: 1, bank: "中國信託", name: "華航聯名卡（璀璨）", kind: "mile", unit: "華航哩程",
      fee: "8,000", note: "稅、罰單、管理費、電信費、分期都不給哩程。",
      r: {
        tw_general: [{ m: 20, t: "基本哩程" }],
        ov_store: [{ m: 20, t: "基本哩程" }, { m: 20, t: "國外店裡面對面刷，加一倍" }, { m: 20, need: "bday", t: "生日當月在國外店裡刷，再加一倍" }],
        ov_online: [{ m: 20, t: "網路交易、掃碼都不加倍，只有基本哩程" }],
        jp_suica: [{ p: 0, t: "儲值類不給哩程", q: 1 }],
        flight: [{ m: 20, t: "基本哩程" }, { m: 20, t: "限華航、華信官網買票，加一倍" }],
        hotel: [{ m: 20, t: "基本哩程" }, { m: 20, t: "Agoda、Trip.com、Booking、Airbnb 等訂房平台，加一倍" }],
        tw_cvs: [{ p: 0, t: "四大超商不給哩程" }],
        tw_px: [{ p: 0, t: "全聯不給哩程" }]
      } },
    { id: "ci_sw", fam: "ci_ca", fname: "華航聯名卡", tier: "商務御璽", bank: "中國信託", name: "華航聯名卡（商務御璽）", kind: "mile", unit: "華航哩程",
      fee: "1,800，首年免，一年刷滿 6 萬就免",
      note: "稅、罰單、管理費、電信費、分期都不給哩程。",
      r: {
        tw_general: [{ m: 30, t: "基本哩程" }],
        ov_store: [{ m: 30, t: "基本哩程" }, { m: 30, t: "國外店裡面對面刷，加一倍" }, { m: 30, need: "bday", t: "生日當月在國外店裡刷，再加一倍" }],
        ov_online: [{ m: 30, t: "網路交易、掃碼都不加倍，只有基本哩程" }],
        jp_suica: [{ p: 0, t: "儲值類不給哩程", q: 1 }],
        flight: [{ m: 30, t: "基本哩程" }, { m: 30, t: "限華航、華信官網買票，加一倍" }],
        tw_cvs: [{ p: 0, t: "四大超商不給哩程" }],
        tw_px: [{ p: 0, t: "全聯不給哩程" }]
      } },
    { id: "ci_line", bank: "中國信託", name: "LINE Pay 卡", kind: "pts", unit: "LINE 點數",
      fee: "首年免年費，之後有綁 LINE Pay 就免",
      opts: { reg: "這一季我有搶到「海外實體加碼」登錄" },
      r: {
        tw_general: [{ p: 1, t: "基本回饋" }],
        ov_store: [{ p: 1, t: "基本回饋" }, { p: 1.8, t: "國外店裡面對面刷", u: "2027/12/31" }, { p: 2.2, need: "reg", cap: 20454, t: "要搶登錄；每季最多 450 點", u: "2027/3/31" }],
        ov_online: [{ p: 1, t: "國外網站只有基本回饋" }],
        linepay: [{ p: 1, t: "基本回饋；指定店家另有活動" }]
      } },
    { id: "ci_cpc", bank: "中國信託", name: "中油聯名卡", kind: "pts", unit: "紅利點數", status: "old",
      fee: "首年免年費，辦電子帳單或綁中油 Pay 就免",
      opts: { pre: "我會先在中油 Pay 儲值再加油（週一儲值滿 3,000）" },
      note: "這張只適合加油。拿去國外或一般消費，回饋很少。",
      r: {
        tw_general: [{ p: 0.3, t: "一般消費的紅利很少", q: 1 }],
        gas: [{ p: 0.8, t: "用中油 Pay 加油的紅利", q: 1 }, { p: 2, t: "中油會員點數", q: 1 }, { p: 4, need: "pre", cap: 10000, t: "先儲值的回饋", q: 1 }]
      } },
    { id: "ci_show", bank: "中國信託", name: "秀泰聯名卡", kind: "pts", unit: "紅利點數", status: "old",
      fee: "1,800，首年免",
      note: "這張是看電影用的：秀泰影城現場買票平日 6 折、假日 8 折。刷卡回饋很少，這裡不排名。",
      r: {} },
    { id: "ci_uni", bank: "中國信託", name: "uniopen 聯名卡", kind: "pts", unit: "點數",
      fee: "首年免年費，辦電子帳單或設自動扣繳就免",
      r: {
        ov_store: [{ p: 3, t: "國外店裡刷，不用登錄", u: "2027/6/30" }, { p: 3, cap: 13333, t: "加碼每月最多 400 點", u: "2027/6/30" }],
        ov_online: [{ p: 2, u: "2027/6/30" }],
        tw_cvs: [{ p: 3, t: "7-11 等統一集團通路", u: "2027/6/30", q: 1 }]
      } },
    { id: "fb_costco", bank: "台北富邦", name: "Costco 聯名卡", kind: "pts", unit: "好多金",
      fee: "1,800（鈦金卡），首年免，維持好市多會員就免",
      opts: { reg: "這個月 1 日我有登錄「海外旅遊加碼」" },
      note: "回饋是好多金，只能在好市多折抵。",
      r: {
        costco: [{ p: 2, t: "店內 2%；線上購物是 3%", u: "2027/12/31" }],
        tw_general: [{ p: 1, t: "好市多以外的一般消費" }],
        tw_cvs: [{ p: 0, t: "超商不給回饋" }],
        tw_px: [{ p: 0, t: "全聯不給回饋" }],
        ov_store: [{ p: 1, t: "基本回饋" }, { p: 4, need: "reg", cap: 15000, t: "每月 1 日要登錄；加碼每月最多 600 元", u: "2027/6/30" }],
        ov_online: [{ p: 1, t: "國外網站只有基本回饋" }],
        flight: [{ p: 1, t: "基本回饋" }, { p: 2, need: "reg", cap: 30000, t: "指定航空公司；和國外加碼共用每月 600 元", q: 1 }],
        hotel: [{ p: 1, t: "基本回饋" }, { p: 2, need: "reg", cap: 30000, t: "指定訂房網；和國外加碼共用每月 600 元", q: 1 }]
      } },
    { id: "fb_j", bank: "台北富邦", name: "J 卡", nets: ["JCB"], kind: "cash", unit: "現金或 LINE 點數",
      fee: "1,800，首年免，辦電子帳單就免",
      opts: { auto: "我有設富邦帳戶自動扣繳和電子帳單", reg: "這一季我有搶到「日韓泰加碼」登錄", regs: "我有登錄「交通卡加碼」" },
      r: {
        tw_general: [{ p: 0.5, t: "基本回饋" }, { p: 0.5, need: "auto" }],
        jp_store: [{ p: 0.5, t: "基本回饋" }, { p: 2.5, need: "auto", u: "2027/12/31" }, { p: 3, need: "reg", cap: 33333, t: "要搶登錄、單筆滿 1,000 元；每季最多 1,000 元", u: "2027/3/31" }],
        jp_online: [{ p: 0.5, t: "基本回饋" }, { p: 2.5, need: "auto", t: "日本網站也算", u: "2027/12/31" }],
        kt_store: [{ p: 0.5, t: "基本回饋" }, { p: 2.5, need: "auto", u: "2027/12/31" }, { p: 3, need: "reg", cap: 33333, t: "要搶登錄、單筆滿 1,000 元；每季最多 1,000 元", u: "2027/3/31" }],
        jp_suica: [{ p: 0.5, t: "基本回饋" }, { p: 2.5, need: "auto" }, { p: 7, need: "regs", cap: 2857, t: "用 Apple Pay 儲值單筆滿 2,000 元；每季最多 200 元", u: "2027/3/31" }],
        ov_store: [{ p: 0.5, t: "基本回饋" }, { p: 0.5, need: "auto" }],
        ov_online: [{ p: 0.5, t: "基本回饋" }, { p: 0.5, need: "auto" }]
      } },
    { id: "es_star", fam: "es_sx", fname: "星宇聯名卡", tier: "世界卡", fdef: 1, bank: "玉山", name: "星宇聯名卡（世界卡）", kind: "mile", unit: "星宇哩程", status: "old",
      opts: { reg: "我有登錄「生日月加倍」" },
      fee: "6,000", note: "2027 的規則還沒公告，先放 2026 的。",
      r: {
        tw_general: [{ m: 20, t: "國內消費" }],
        ov_store: [{ m: 10, t: "國外消費" }, { m: 10, need: ["bday", "reg"], t: "生日當月在國外店裡刷，要先登錄" }],
        ov_online: [{ m: 10, t: "國外消費（網站是否比照，待確認）", q: 1 }],
        flight: [{ m: 20, t: "基本哩程" }, { m: 20, t: "限星宇官網或 App 買票，加一倍" }]
      } },
    { id: "es_kuma", bank: "玉山", name: "熊本熊卡", nets: ["JCB"], kind: "cash", unit: "現金",
      note: "到 2027/3/31：日本指定百貨店面累積刷滿 25,000 元並登錄，另外回 1,500 元。",
      fee: "3,000，首年免，有刷一筆或辦電子帳單就免",
      opts: { reg: "我今年有登錄「指定商店加碼」" },
      r: {
        jp_store: [{ p: 2.5, t: "日本一般消費", u: "2027/6/30" }, { p: 6, need: "reg", cap: 6666, t: "限指定商店；每期最多 400 元", u: "2027/3/31" }],
        jp_online: [{ p: 2.5, q: 1 }],
        jp_suica: [{ p: 2.5 }, { p: 6, need: "reg", cap: 6666, t: "交通卡儲值算指定通路；每期最多 400 元", q: 1 }]
      } },
    { id: "es_uni", bank: "玉山", name: "Unicard", kind: "pts", unit: "玉山點數",
      fee: "3,000，首年免，每年有刷或辦電子帳單就免",
      opts: { auto: "我有設電子帳單和玉山帳戶自動扣繳", any: "我選「任意選」，而且有把要刷的地方選進去" },
      r: {
        tw_general: [{ p: 0.3, t: "基本回饋" }, { p: 0.7, need: "auto" }],
        jp_store: [{ p: 0.3, t: "基本回饋" }, { p: 0.7, need: "auto" }, { p: 2.5, need: "any", cap: 40000, t: "加碼每月最多 1,000 點", u: "2027/6/30" }],
        tw_online: [{ p: 0.3, t: "基本回饋" }, { p: 0.7, need: "auto" }, { p: 2.5, need: "any", cap: 40000, t: "蝦皮、momo 等百大指定通路；加碼每月最多 1,000 點", u: "2027/6/30" }],
        tw_food: [{ p: 0.3, t: "基本回饋" }, { p: 0.7, need: "auto" }, { p: 2.5, need: "any", cap: 40000, t: "Uber Eats 等百大指定通路；加碼每月最多 1,000 點", u: "2027/6/30" }],
        linepay: [{ p: 0.3, t: "基本回饋" }, { p: 0.7, need: "auto" }, { p: 2.5, need: "any", cap: 40000, t: "行動支付列在百大指定通路；加碼每月最多 1,000 點", u: "2027/6/30" }],
        tw_cvs: [{ p: 0, t: "超商不給回饋" }],
        tw_px: [{ p: 0, t: "全聯不給回饋" }]
      } },
    { id: "es_ubear", bank: "玉山", name: "U Bear 卡", kind: "cash", unit: "現金",
      fee: "3,000，首年免，有刷一筆或辦電子帳單就免",
      opts: { auto: "我有設電子帳單和玉山帳戶自動扣繳" },
      r: {
        tw_general: [{ p: 1, t: "基本回饋" }],
        tw_online: [{ p: 1, t: "基本回饋" }, { p: 1.5, cap: 7500, t: "網購加碼；每期最多刷 7,500", u: "2027/2/28" }, { p: 0.5, need: "auto", cap: 7500 }],
        linepay: [{ p: 1, t: "基本回饋" }, { p: 1.5, cap: 7500, t: "行動支付加碼；和網購共用上限", u: "2027/2/28" }, { p: 0.5, need: "auto", cap: 7500 }],
        sub: [{ p: 10, cap: 1000, t: "Netflix、ChatGPT、Gemini 等，要直接在原平台綁卡；每期最多 100 元", u: "2027/2/28" }]
      } },
    { id: "ub_jihe", bank: "聯邦", name: "吉鶴卡", nets: ["JCB"], kind: "cash", unit: "現金",
      fee: "1,000，首年免，用電子帳單又一年刷 10 次就免",
      opts: { auto: "我有設聯邦帳戶自動扣繳並登錄", reg: "我有登錄「行動支付加碼」" },
      r: {
        tw_general: [{ p: 1 }, { p: 1, need: "auto", u: "2027/6/30" }],
        jp_store: [{ p: 2.5, t: "日幣消費", u: "2027/6/30" }, { p: 1, need: "auto" }, { p: 2.5, need: "reg", cap: 24000, t: "用 Apple Pay 或 Google Pay 感應；每月最多 600 元" }],
        jp_online: [{ p: 2.5, t: "日幣消費，網站也算", u: "2027/6/30" }],
        ov_store: [{ p: 1, q: 1 }],
        ov_online: [{ p: 1, q: 1 }]
      } },
    { id: "ub_lai", bank: "聯邦", name: "賴點卡", kind: "pts", unit: "LINE 點數",
      fee: "2,000，首年免，辦電子帳單就免",
      opts: { eb: "我有辦電子帳單並綁 LINE Pay" },
      r: {
        ov_store: [{ p: 3, need: "eb" }],
        ov_online: [{ p: 3, need: "eb" }]
      } },
    { id: "ub_lb", bank: "聯邦", name: "LINE Bank 聯名卡", kind: "cash", unit: "現金",
      fee: "1,000，首年免，用電子帳單就免",
      r: {
        ov_store: [{ p: 2.5, u: "2027/7/31" }],
        tw_online: [{ p: 1, q: 1 }, { p: 3, cap: 10000, t: "指定網購通路；每月最多 300 元", u: "2027/7/31", q: 1 }]
      } },
    { id: "ts_rich", bank: "台新", name: "Richart 卡", kind: "pts", unit: "台新點數",
      fee: "4,500，首年免，用電子帳單就免",
      opts: { auto: "我有設台新帳戶自動扣繳" },
      note: "每天只能選一個方案，刷之前先在 App 切好。",
      r: {
        tw_general: [{ p: 0.3 }],
        ov_store: [{ p: 1.3, sw: "玩旅刷", u: "2027/12/31" }, { p: 2, need: "auto" }],
        ov_online: [{ p: 1.3, sw: "玩旅刷", t: "國外網站也算", u: "2027/12/31" }, { p: 2, need: "auto" }],
        jp_suica: [{ p: 1.3, sw: "玩旅刷", t: "用 Apple 錢包儲值", u: "2027/12/31" }, { p: 2, need: "auto" }],
        flight: [{ p: 1.3, sw: "玩旅刷", q: 1 }, { p: 2, need: "auto", q: 1 }],
        hotel: [{ p: 1.3, sw: "玩旅刷", q: 1 }, { p: 2, need: "auto", q: 1 }],
        tw_online: [{ p: 1.3, sw: "數趣刷", u: "2027/12/31" }, { p: 2, need: "auto" }],
        tw_food: [{ p: 1.3, sw: "好饗刷", u: "2027/12/31" }, { p: 2, need: "auto" }],
        tw_cvs: [{ p: 1.3, sw: "Pay 著刷", t: "用台新 Pay 付（7-11、全家）", u: "2027/12/31" }, { p: 2.5, need: "auto" }],
        linepay: [{ p: 1.3, sw: "Pay 著刷", u: "2027/12/31" }, { p: 1, need: "auto" }],
        gas: [{ p: 1.3, sw: "天天刷", t: "限中油直營站、全國加油站", u: "2027/12/31" }, { p: 2, need: "auto" }]
      } },
    { id: "sp_jcb", bank: "永豐", name: "現金回饋 JCB 卡", nets: ["JCB"], kind: "cash", unit: "現金",
      note: "永豐卡不定期有壽星活動（2026 年是生日當月國外消費再加 2%，要登錄、有名額），2027 年還沒公告。",
      fee: "3,000，首年免，用電子帳單就免",
      opts: { auto: "我有設永豐帳戶自動扣繳（或當期刷滿 3,000）" },
      r: {
        jp_store: [{ p: 2, u: "2027/6/30" }, { p: 3, need: "auto", cap: 10000, t: "每期最多 300 元" }],
        jp_online: [{ p: 2, t: "日本網站也算", u: "2027/6/30" }, { p: 3, need: "auto", cap: 10000, t: "每期最多 300 元" }],
        tw_online: [{ p: 4, need: "auto", cap: 10000, t: "限特選網購通路", u: "2027/6/30", q: 1 }]
      } },
    { id: "sp_dual", bank: "永豐", name: "幣倍卡", kind: "cash", unit: "現金",
      note: "永豐卡不定期有壽星活動（2026 年是生日當月國外消費再加 2%，要登錄、有名額），2027 年還沒公告。",
      fee: "3,000，首年免，用電子帳單就免",
      opts: { vip: "我是大戶或資產 10 萬以上，並設永豐自動扣繳和電子帳單" },
      r: {
        ov_store: [{ p: 2, u: "2027/6/30" }, { p: 4, need: "vip", cap: 20000, t: "加碼每期大約刷 2 萬" }],
        ov_online: [{ p: 2, u: "2027/6/30" }]
      } },
    { id: "sp_dawho", bank: "永豐", name: "大戶卡", kind: "cash", unit: "現金",
      fee: "3,000，首年免，用電子帳單就免",
      opts: { auto: "我有設大戶帳戶自動扣繳和電子帳單", vip: "我是大戶等級（平均資產 30 萬）" },
      r: {
        tw_general: [{ p: 1, need: "auto", u: "2027/6/30" }, { p: 2.5, need: ["auto", "vip"], cap: 16000, t: "加碼每期最多 400 元" }],
        ov_store: [{ p: 2, need: "auto", u: "2027/6/30" }, { p: 2.5, need: ["auto", "vip"], cap: 16000, t: "加碼每期最多 400 元" }],
        ov_online: [{ p: 2, need: "auto", u: "2027/6/30" }, { p: 2.5, need: ["auto", "vip"], cap: 16000, t: "加碼每期最多 400 元" }]
      } },
    { id: "hsbc_cash", bank: "滙豐", name: "現金回饋御璽卡", kind: "cash", unit: "現金",
      fee: "2,000，首年免，用電子帳單就免",
      note: "不用登錄、不用切方案。",
      r: {
        tw_general: [{ p: 1.22, u: "2027/3/31" }],
        ov_store: [{ p: 2.22, t: "歐盟和英國的實體店除外", u: "2027/3/31" }],
        ov_online: [{ p: 2.22, u: "2027/3/31" }]
      } },
    { id: "dbs_eco", bank: "星展", name: "eco 永續卡", kind: "pts", unit: "現金積點",
      fee: "3,000，首年免，用電子帳單或一年刷 12 次就免",
      r: {
        tw_general: [{ p: 1 }],
        ov_store: [{ p: 1 }, { p: 4, cap: 15000, t: "日本、韓國、泰國、新加坡、美洲、歐洲店裡刷，不用登錄；加碼每期大約刷 1.5 萬", u: "2027/12/31" }]
      } },
    { id: "kgi_eslite", bank: "凱基", name: "誠品聯名卡", kind: "cash", unit: "現金點",
      fee: "3,000，首年免，用電子帳單或一年刷 6 次就免",
      opts: { auto: "我有設凱基帳戶自動扣繳" },
      r: {
        tw_general: [{ p: 2.3, need: "auto", cap: 20000, t: "每期最多刷 2 萬", u: "2027/6/30" }],
        ov_store: [{ p: 2.3, need: "auto", cap: 20000, t: "每期最多刷 2 萬", u: "2027/6/30" }],
        ov_online: [{ p: 2.3, need: "auto", cap: 20000, t: "每期最多刷 2 萬", u: "2027/6/30" }]
      } },
    { id: "kgi_buy", bank: "凱基", name: "魔 BUY 卡", kind: "cash", unit: "現金點",
      fee: "3,000，首年免，用電子帳單或一年刷 12 次就免",
      opts: { reg: "這個月我有登錄，而且行動支付會刷滿 3,000" },
      r: {
        tw_general: [{ p: 0.7 }],
        linepay: [{ p: 0.7 }, { p: 3.3, need: "reg", cap: 9090, t: "每月要登錄、行動支付滿 3,000；每月最多 300 點", q: 1 }]
      } },
    { id: "hsbc_live", bank: "滙豐", name: "Live+ 現金回饋卡", kind: "cash", unit: "現金積點",
      fee: "首年免年費，用電子帳單就免",
      opts: { auto: "我有設滙豐帳戶自動扣繳" },
      note: "加碼看商店類別，用 LINE Pay、街口付可能不算，直接刷實體卡比較保險。",
      r: {
        tw_general: [{ p: 0.88 }],
        tw_food: [{ p: 0.88 }, { p: 3, cap: 29600, t: "餐飲、購物、娛樂合計每期最多 888 點", u: "2027/3/31" }, { p: 1, need: "auto", cap: 20000 }],
        tw_dept: [{ p: 0.88 }, { p: 3, cap: 29600, t: "餐飲、購物、娛樂合計每期最多 888 點", u: "2027/3/31" }, { p: 1, need: "auto", cap: 20000 }],
        ov_store: [{ p: 0.88, t: "日本等地餐廳另有加碼" }]
      } },
    { id: "hsbc_travel", fam: "hsbc_tr", fname: "旅人卡", tier: "無限", bank: "滙豐", name: "旅人無限卡", kind: "mile", unit: "旅人積分（可 1:1 換多家航空哩程）",
      fee: "8,000",
      r: {
        tw_general: [{ m: 18 }],
        ov_store: [{ m: 10 }],
        ov_online: [{ m: 10, q: 1 }]
      } },
    { id: "hsbc_diamond", bank: "滙豐", name: "匯鑽卡", kind: "cash", unit: "現金積點",
      fee: "2,000，首年免，用電子帳單就免",
      r: {
        tw_online: [{ p: 3, cap: 66667, t: "限 momo、街口等指定通路", u: "2027/6/30" }],
        hotel: [{ p: 3, cap: 66667, t: "限 Agoda 等指定通路", u: "2027/6/30" }],
        gas: [{ p: 3, cap: 66667, t: "要綁街口支付付款", u: "2027/6/30" }]
      } },
    { id: "next_card", bank: "將來銀行", name: "大將卡", kind: "cash", unit: "現金",
      opts: { dep: "我有符合將來銀行的存款條件" },
      r: {
        tw_general: [{ p: 1.5, need: "dep", u: "2027/3/31" }],
        ov_store: [{ p: 2.5, need: "dep", u: "2027/3/31" }],
        ov_online: [{ p: 2.5, need: "dep", u: "2027/3/31", q: 1 }]
      } },
    { id: "tbb_eco", bank: "台灣企銀", name: "永續生活卡", kind: "cash", unit: "現金",
      opts: { hokii: "我有 Hokii 帳戶自動扣繳，而且當期帳單滿 6,000" },
      r: {
        tw_general: [{ p: 1.5, need: "hokii", cap: 35000, t: "每期最多刷 3.5 萬", u: "2027/12/31" }],
        ov_store: [{ p: 2.5, need: "hokii", cap: 35000, t: "每期最多刷 3.5 萬", u: "2027/12/31" }],
        ov_online: [{ p: 2.5, need: "hokii", cap: 35000, t: "每期最多刷 3.5 萬", u: "2027/12/31" }]
      } },
    { id: "scsb_minion", bank: "上海商銀", name: "小小兵回饋卡", kind: "cash", unit: "現金",
      fee: "1,200，線上申辦前三年免，一年刷 12 次就免",
      r: {
        tw_general: [{ p: 1.234, cap: 81000, t: "每期回饋最多 1,000 元", u: "2027/12/31" }],
        ov_store: [{ p: 2.234, cap: 44000, t: "每期回饋最多 1,000 元", u: "2027/12/31" }],
        ov_online: [{ p: 2.234, cap: 44000, t: "每期回饋最多 1,000 元", u: "2027/12/31" }]
      } },
    { id: "sunny_jcb", bank: "陽信", name: "JCB 晶緻卡", nets: ["JCB"], kind: "pts", unit: "紅利點數",
      r: {
        tw_general: [{ p: 1 }],
        linepay: [{ p: 1 }, { p: 4, cap: 7500, t: "綁 LINE Pay、街口、台灣 Pay、悠遊付；每月最多 300 點", u: "2027/6/30" }],
        jp_store: [{ p: 3, t: "日本、韓國、泰國不限額", u: "2027/12/31" }],
        jp_online: [{ p: 3, t: "日韓泰網站也算", u: "2027/12/31" }],
        kt_store: [{ p: 3, u: "2027/12/31" }]
      } },
    { id: "sunny_visa", bank: "陽信", name: "VISA 曜晶卡", kind: "pts", unit: "紅利點數（6 個月到期）",
      r: {
        tw_general: [{ p: 0.6 }],
        ov_store: [{ p: 3.1, u: "2027/12/31" }],
        ov_online: [{ p: 3.1, t: "國外網站也算", u: "2027/12/31" }]
      } },
    { id: "ub_m", bank: "聯邦", name: "M 卡", kind: "cash", unit: "現金",
      fee: "首年免年費，辦電子帳單或一年刷 6 次就免",
      opts: { eb: "我有辦電子帳單" },
      r: {
        tw_general: [{ p: 0.5 }, { p: 0.5, need: "eb" }],
        ov_store: [{ p: 1.5 }, { p: 1.5, need: "eb", u: "2027/12/31" }],
        ov_online: [{ p: 1.5 }, { p: 1.5, need: "eb", u: "2027/12/31" }]
      } },
    { id: "hncb_life", bank: "華南", name: "享利樂活卡", kind: "cash", unit: "現金",
      opts: { eb: "我有辦電子帳單" },
      r: {
        ov_store: [{ p: 2 }, { p: 0.5, need: "eb", u: "2027/3/31" }],
        ov_online: [{ p: 2 }, { p: 0.5, need: "eb", u: "2027/3/31" }]
      } },
    { id: "hncb_inet", bank: "華南", name: "i 網購卡", kind: "cash", unit: "現金",
      fee: "1,200，首年免，一年刷 3 筆就免",
      opts: { eb: "我有辦電子帳單並綁華南 LINE 通知" },
      r: {
        tw_online: [{ p: 2, need: "eb", cap: 10000, t: "單筆滿 300 元；每期最多刷 1 萬", u: "2027/6/30" }]
      } },
    { id: "dbs_aov", bank: "星展", name: "傳說對決聯名卡", kind: "pts", unit: "現金積點",
      opts: { auto: "我有設星展帳戶自動扣繳" },
      r: {
        tw_general: [{ p: 1, need: "auto" }],
        tw_online: [{ p: 1, need: "auto" }, { p: 9, need: "auto", cap: 5555, t: "蝦皮等指定通路；每月最多 500 點", u: "2027/6/30" }],
        sub: [{ p: 1, need: "auto" }, { p: 9, need: "auto", cap: 5555, t: "Netflix、Spotify 等；每月最多 500 點，和網購共用", u: "2027/6/30" }],
        ov_store: [{ p: 1, need: "auto" }, { p: 4, need: "auto", cap: 12500, t: "日韓泰、新加坡、美洲、歐洲店裡刷", u: "2027/6/30" }]
      } },
    { id: "es_pi", bank: "玉山", name: "Pi 拍錢包卡", kind: "pts", unit: "P 幣",
      fee: "3,000，首年免，有刷一筆或辦電子帳單就免",
      opts: { eb: "我有辦電子帳單" },
      r: {
        tw_general: [{ p: 1, need: "eb", u: "2027/2/28" }]
      } },
    { id: "feib_happy", bank: "遠東", name: "快樂信用卡", kind: "cash", unit: "刷卡金",
      fee: "2,000，首年免，一年刷滿 6 萬或 12 筆就免",
      opts: { reg: "這個月我有搶到登錄，而且指定通路會刷滿 5,000" },
      r: {
        linepay: [{ p: 6, need: "reg", cap: 5000, t: "當月指定通路刷滿 5,000 元回饋 300 元；每月限 15,000 名", u: "2027/6/30" }],
        tw_dept: [{ p: 6, need: "reg", cap: 5000, t: "和 LINE Pay、網購共用每月 300 元", u: "2027/6/30" }],
        tw_online: [{ p: 6, need: "reg", cap: 5000, t: "和 LINE Pay、百貨共用每月 300 元", u: "2027/6/30" }]
      } },
    { id: "feib_home", bank: "遠東", name: "樂家+ 卡", kind: "cash", unit: "現金",
      fee: "2,000，首年免，一年刷滿 6 萬或 12 筆就免",
      r: {
        ov_store: [{ p: 2.5, t: "歐洲指定實體店除外", u: "2027/6/30" }],
        ov_online: [{ p: 2.5, u: "2027/6/30", q: 1 }]
      } },
    { id: "rakuten_j", bank: "樂天", name: "Panda J 卡", nets: ["JCB"], kind: "cash", unit: "現金",
      fee: "2,000，辦電子帳單首年免，之後一年刷 12 次就免",
      r: {
        jp_store: [{ p: 1.5 }, { p: 2.5, cap: 10000, t: "日韓泰店裡刷當地貨幣；每期最多 250 元", u: "2027/6/30" }],
        kt_store: [{ p: 1.5 }, { p: 2.5, cap: 10000, t: "每期最多 250 元", u: "2027/6/30" }],
        ov_store: [{ p: 1.5 }],
        ov_online: [{ p: 1.5 }]
      } },
    { id: "fcb_ileo", bank: "第一銀行", name: "iLEO 卡", kind: "cash", unit: "現金",
      fee: "1,200，首年免，辦電子帳單或有刷一筆就免",
      r: {
        linepay: [{ p: 3, cap: 20000, t: "LINE Pay、街口，單筆滿 1,000 元", u: "2027/6/30", q: 1 }]
      } },
    { id: "sp_daway", bank: "永豐", name: "DAWAY 卡", kind: "pts", unit: "LINE 點數",
      fee: "3,000，首年免，用電子帳單就免",
      opts: { go: "我有綁 LINE Pay，並設好自動扣繳、電子帳單、填過投資問卷" },
      r: {
        linepay: [{ p: 2, need: "go", cap: 15000, t: "每期最多 300 點", u: "2027/6/30" }]
      } },
    { id: "sp_55688", bank: "永豐", name: "55688 聯名卡", kind: "cash", unit: "現金",
      fee: "3,000，首年免，用電子帳單就免",
      r: {
        gas: [{ p: 4, cap: 6666, t: "精選通路每月合計最多刷 6,666", u: "2027/6/30" }],
        hsr: [{ p: 4, cap: 6666, t: "高鐵、台鐵；精選通路每月合計最多刷 6,666", u: "2027/6/30" }],
        tw_food: [{ p: 4, cap: 6666, t: "餐廳、foodpanda；精選通路每月合計最多刷 6,666", u: "2027/6/30" }]
      } },
    { id: "tcb_blue", bank: "合作金庫", name: "夢想藍卡", kind: "cash", unit: "現金",
      r: {
        tw_online: [{ p: 3, cap: 7500, t: "每期最多刷 7,500", u: "2027/6/30" }]
      } },
    { id: "mega_e", bank: "兆豐", name: "e 秒刷", kind: "cash", unit: "現金",
      fee: "2,400，前三年免，辦電子帳單或一年刷 2 次就免",
      opts: { auto: "我有辦電子帳單，上一期用兆豐帳戶扣繳成功" },
      r: {
        tw_online: [{ p: 3, need: "auto", cap: 8000, t: "每期最多刷 8,000", u: "2027/6/30" }]
      } },
    { id: "ci_allme", bank: "中國信託", name: "ALL ME 卡", kind: "pts", unit: "中信點",
      fee: "首年免年費，綁 Hami Pay 或 Pi 拍錢包就免",
      r: {
        tw_online: [{ p: 3, cap: 15000, t: "PChome、露天等指定通路", u: "2027/6/30", q: 1 }]
      } },
    { id: "cathay_eva", bank: "國泰世華", name: "長榮航空聯名卡（極致無限）", kind: "mile", unit: "長榮哩程", status: "old",
      fee: "20,000", note: "2027 的規則還沒查到，先放 2026 的。",
      r: {
        tw_general: [{ m: 20 }],
        ov_store: [{ m: 10, t: "國外指定消費", q: 1 }],
        flight: [{ m: 10, t: "限長榮官網買票", q: 1 }]
      } },
    { id: "fb_momo", bank: "台北富邦", name: "momo 卡", kind: "pts", unit: "mo 幣（店內）／現金（店外）",
      fee: "1,800，首年免，在 momo 刷一筆或辦電子帳單就免",
      note: "用 LINE Pay、街口付只算一般消費；分期沒有回饋。",
      r: {
        tw_online: [{ p: 3, cap: 66667, t: "限 momo 購物網；每期最多 2,000 mo 幣（到 2027 年 1 月帳單）" }],
        tw_general: [{ p: 1, t: "momo 以外的一般消費" }],
        ov_store: [{ p: 1 }],
        ov_online: [{ p: 1 }]
      } },
    { id: "cathay_shopee", bank: "國泰世華", name: "蝦皮購物聯名卡", kind: "pts", unit: "蝦幣",
      fee: "1,800，首年免，辦電子帳單又有刷一筆就免",
      r: {
        tw_online: [{ p: 4, t: "限蝦皮站內，最高 4% 蝦幣；細項條件待確認", q: 1 }]
      } },
    { id: "ci_panda", bank: "中國信託", name: "foodpanda 聯名卡", kind: "pts", unit: "胖達幣（只能折 foodpanda）", status: "old",
      fee: "1,800，首年免，一年刷滿 6 萬或 12 次就免",
      opts: { reg: "這一季我有登錄" },
      r: {
        tw_food: [{ p: 5, need: "reg", cap: 4000, t: "限 foodpanda App、單筆滿 288 元；每月最多 200 元", q: 1 }]
      } },
    { id: "fcb_ipass", bank: "第一銀行", name: "一卡通聯名卡", kind: "cash", unit: "現金",
      note: "2026 下半年有「生日當月週六、日國內消費 2%」（要辦電子帳單，加碼最多 500 元），2027 年還沒公告。",
      fee: "300，首年免，辦電子帳單或有刷一筆就免",
      opts: { auto: "我有設第一銀行帳戶自動扣繳" },
      r: {
        jp_store: [{ p: 3.5, need: "auto", t: "日本、韓國實體店", q: 1 }],
        kt_store: [{ p: 3.5, need: "auto", t: "韓國實體店（泰國不算）", q: 1 }]
      } },
    { id: "hsbc_travel2", fam: "hsbc_tr", fname: "旅人卡", tier: "御璽", fdef: 1, bank: "滙豐", name: "旅人御璽卡", kind: "mile", unit: "旅人積分（可 1:1 換多家航空哩程）", status: "old",
      fee: "2,500",
      r: { tw_general: [{ m: 18 }], ov_store: [{ m: 15 }], ov_online: [{ m: 15, q: 1 }] } },
    { id: "hsbc_travel3", fam: "hsbc_tr", fname: "旅人卡", tier: "輕旅", bank: "滙豐", name: "旅人輕旅卡", kind: "mile", unit: "旅人積分（可 1:1 換多家航空哩程）", status: "old",
      fee: "辦電子帳單可免年費",
      r: { tw_general: [{ m: 20 }], ov_store: [{ m: 20 }], ov_online: [{ m: 20, q: 1 }] } },
    { id: "kgi_mile", bank: "凱基", name: "雙幣哩程卡", kind: "mile", unit: "哩程點（可換華航、長榮、亞洲萬里通）", status: "old",
      fee: "3,000，首年免，用電子帳單或一年刷 12 次就免",
      note: "每期最多 20,000 點。",
      r: { tw_general: [{ m: 22 }], ov_store: [{ m: 22 }], ov_online: [{ m: 22, q: 1 }] } },
    { id: "ts_cx1", fam: "ts_cx", fname: "國泰航空聯名卡", tier: "鈦金", bank: "台新", name: "國泰航空聯名卡（鈦金）", kind: "mile", unit: "亞洲萬里通", status: "old",
      fee: "免年費",
      note: "生日當月在國泰航空官網買機票 7 折起（最多折 3,000，2026 年規則，2027 待公告）。",
      r: { tw_general: [{ m: 30 }], ov_store: [{ m: 25 }], ov_online: [{ m: 25, q: 1 }] } },
    { id: "ts_cx2", fam: "ts_cx", fname: "國泰航空聯名卡", tier: "翱翔鈦金", fdef: 1, bank: "台新", name: "國泰航空聯名卡（翱翔鈦金）", kind: "mile", unit: "亞洲萬里通", status: "old",
      fee: "2,400", note: "生日當月在國泰航空官網買機票 6 折起（最多折 5,000，2026 年規則，2027 待公告）。",
      r: { tw_general: [{ m: 25 }], ov_store: [{ m: 15 }], ov_online: [{ m: 15, q: 1 }] } },
    { id: "ts_cx3", fam: "ts_cx", fname: "國泰航空聯名卡", tier: "世界卡", bank: "台新", name: "國泰航空聯名卡（世界卡）", kind: "mile", unit: "亞洲萬里通", status: "old",
      fee: "20,000", note: "生日當月在國泰航空官網買機票 5 折起（最多折 15,000，2026 年規則，2027 待公告）。",
      r: { tw_general: [{ m: 22 }], ov_store: [{ m: 15 }], ov_online: [{ m: 15, q: 1 }] } },
    { id: "cathay_am1", fam: "cathay_am", fname: "亞洲萬里通聯名卡", tier: "世界卡", bank: "國泰世華", name: "亞洲萬里通聯名卡（世界卡）", kind: "mile", unit: "亞洲萬里通", status: "old",
      fee: "8,000", note: "蝦皮、星巴克、中油、威秀等指定商店也算「哩程加速器」10 元 1 里；生日當月加速器消費加一倍。加碼每月帳單最多算 15 萬元。這是 2026 年的規則。",
      r: { tw_general: [{ m: 22 }], ov_store: [{ m: 10, t: "國外刷外幣算「哩程加速器」" }, { m: 10, need: "bday", t: "生日當月加速器消費加一倍" }] } },
    { id: "cathay_am2", fam: "cathay_am", fname: "亞洲萬里通聯名卡", tier: "鈦商", fdef: 1, bank: "國泰世華", name: "亞洲萬里通聯名卡（鈦商卡）", kind: "mile", unit: "亞洲萬里通", status: "old",
      fee: "1,800", note: "蝦皮、星巴克、中油、威秀等指定商店也算「哩程加速器」10 元 1 里；生日當月加速器消費加一倍。加碼每月帳單最多算 10 萬元。這是 2026 年的規則。",
      r: { tw_general: [{ m: 25 }], ov_store: [{ m: 10, t: "國外刷外幣算「哩程加速器」" }, { m: 10, need: "bday", t: "生日當月加速器消費加一倍" }] } },
    { id: "amex_eva", bank: "美國運通", name: "長榮航空簽帳白金卡", kind: "mile", unit: "長榮哩程", status: "old",
      note: "生日當月搭長榮航空，最長的那一段航程多送一倍哩程（搭機才有，不是刷卡回饋）。",
      fee: "36,800",
      r: {
        tw_general: [{ m: 25 }],
        ov_store: [{ m: 25 }, { m: 50, t: "國外消費加碼 50%" }],
        flight: [{ m: 25 }, { m: 50, t: "限長榮機票、長榮假期，加碼 50%" }]
      } },
    { id: "yuanta_icash", bank: "元大", name: "鑽金 icash 聯名卡", kind: "cash", unit: "現金",
      fee: "免年費",
      r: { tw_general: [{ p: 1.2 }], ov_store: [{ p: 2.2 }], ov_online: [{ p: 2.2, q: 1 }] } },
    { id: "dbs_biz", bank: "星展", name: "優仕商務卡", kind: "cash", unit: "現金",
      opts: { m2: "這個月我會刷滿 2 萬" },
      r: { tw_general: [{ p: 1.2 }], ov_store: [{ p: 1.2, q: 1 }, { p: 1.8, need: "m2", t: "當月刷滿 2 萬後，國外是 3%" }], ov_online: [{ p: 1.2, q: 1 }, { p: 1.8, need: "m2", t: "當月刷滿 2 萬後，國外是 3%", q: 1 }] } },
    { id: "ts_jko", bank: "台新", name: "街口聯名卡", kind: "pts", unit: "街口幣",
      fee: "4,500，用電子帳單就免",
      note: "用街口支付付款另有加碼，這裡只算直接刷卡。",
      r: { tw_general: [{ p: 1 }], kt_store: [{ p: 3.5, cap: 285000, t: "限韓國；每月最多 10,000 街口幣（泰國不算）", q: 1 }] } },
    { id: "ts_ever", bank: "台新", name: "昇恆昌無限卡", kind: "cash", unit: "現金",
      r: { tw_general: [{ p: 1 }], ov_store: [{ p: 2.2, q: 1 }], ov_online: [{ p: 2.2, q: 1 }] } },
    { id: "ci_lol", bank: "中國信託", name: "英雄聯盟卡", kind: "pts", unit: "點數",
      fee: "1,800，一年刷滿 6 萬就免",
      r: { tw_general: [{ p: 1 }], ov_store: [{ p: 2.5 }], ov_online: [{ p: 2.5, q: 1 }] } },
    { id: "ci_biz", bank: "中國信託", name: "商旅鈦金卡", kind: "cash", unit: "現金",
      fee: "首年免年費，之後要達銀行條件才免",
      r: { tw_general: [{ p: 1 }], ov_store: [{ p: 2.5, t: "國外實體商店" }], ov_online: [{ p: 1 }] } },
    { id: "chb_buy", bank: "彰化銀行", name: "My 購卡", kind: "cash", unit: "現金",
      fee: "2,000，首年免，辦電子帳單或一年刷 12 次就免",
      r: { tw_general: [{ p: 1 }], tw_online: [{ p: 1 }, { p: 0.8, cap: 6666, t: "網購加碼；假日指定電商更高，加碼合計每月最多 200 元", u: "2027/6/30", q: 1 }] } },
    { id: "tcb_life", bank: "合作金庫", name: "樂活卡", kind: "cash", unit: "現金",
      fee: "1,800，首年免，辦電子帳單就免",
      opts: { eb: "我有辦電子帳單" },
      r: { hsr: [{ p: 6, need: "eb", cap: 2000, t: "高鐵、台鐵；每個通路每月最多刷 2,000", u: "2027/6/30" }] } },
    { id: "sunny_ipass", bank: "陽信", name: "一卡通鈦金認同卡", kind: "cash", unit: "現金",
      r: { tw_general: [{ p: 1.1 }], ov_store: [{ p: 2.5 }], ov_online: [{ p: 2.5, q: 1 }] } },
    { id: "es_dual", bank: "玉山", name: "雙幣卡", kind: "cash", unit: "現金", status: "old", nofee: 1,
      fee: "3,000，首年免", note: "國外交易不收 1.5% 手續費（用外幣帳戶繳款）。美元、歐元卡在美國、歐盟再加 1%（每期最多 1,000 元）。",
      r: { tw_general: [{ p: 0.2 }], ov_store: [{ p: 1.5 }], ov_online: [{ p: 1.5, q: 1 }] } },
    { id: "es_world", bank: "玉山", name: "世界卡", kind: "pts", unit: "玉山 e point", status: "old",
      opts: { reg: "我有登錄，而且當月國外店裡刷滿 2 萬", m5: "我有登錄，而且當月刷滿 5 萬" },
      fee: "10,000，首年免", note: "玉山理財會員的國外加碼更高（最高共 3.5%）。",
      r: {
        ov_store: [{ p: 1 }, { p: 1, need: "reg", cap: 500000, t: "國外實體店加碼；每月最多 5,000 點" }],
        flight: [{ p: 0.2 }, { p: 3, need: "m5", t: "華航、長榮、星宇機票和指定旅行社", q: 1 }],
        hsr: [{ p: 0.2 }, { p: 3, need: "m5", q: 1 }]
      } },
    { id: "es_ez", bank: "玉山", name: "易遊卡", kind: "pts", unit: "eMoney",
      opts: { m15: "這個月其他消費會刷滿 15,000" },
      fee: "3,000，首年免", note: "eMoney 只能在易遊網折抵。訂房的 8% 加碼要先在易遊網買機票、60 天內再訂房才有，這裡沒算。",
      r: {
        tw_general: [{ p: 0.5 }], ov_store: [{ p: 0.5 }],
        flight: [{ p: 2, t: "限易遊網買機票" }, { p: 8, need: "m15", cap: 6250, t: "限易遊網；加碼每月最多 500 點", u: "2027/6/30" }],
        hotel: [{ p: 2, t: "限易遊網訂房", u: "2027/6/30" }]
      } },
    { id: "ci_101", bank: "中國信託", name: "TAIPEI 101 聯名卡", kind: "pts", unit: "點數",
      fee: "御璽卡年費 1,800，首年免", note: "館內回饋是 101 購物金。",
      r: { tw_general: [{ p: 1 }], tw_dept: [{ p: 1 }, { p: 1, t: "限台北 101 館內", q: 1 }] } },
    { id: "ci_sogo", bank: "中國信託", name: "遠東 SOGO 聯名卡", kind: "pts", unit: "SOGO 金", status: "old",
      note: "SOGO 金只能在 SOGO 折抵。館內另有專櫃折扣、停車優惠。",
      r: { tw_general: [{ p: 0.5 }], tw_dept: [{ p: 0.5 }, { p: 2.5, cap: 100000, t: "限遠東 SOGO 館內；御璽卡加碼每月最多 2,500 點", u: "2026/12/31" }] } },
    { id: "ci_dualbiz", bank: "中國信託", name: "雙幣商務卡", kind: "cash", unit: "現金", status: "old",
      fee: "4,500",
      r: { ov_store: [{ p: 2.88, t: "國外實體店", q: 1 }], ov_online: [{ p: 1 }] } },
    { id: "ci_ana1", fam: "ci_ana", fname: "ANA 聯名卡", tier: "極緻無限", bank: "中國信託", name: "ANA 聯名卡（極緻卡、無限卡）", kind: "mile", unit: "ANA 哩程", status: "old",
      fee: "8,000", note: "搭 ANA 班機的飛行哩程另外加碼。",
      r: { tw_general: [{ m: 20 }], ov_store: [{ m: 10, t: "國外實體店" }], ov_online: [{ m: 20 }], hotel: [{ m: 10, t: "Agoda、Airbnb、Booking 的國外訂房", q: 1 }] } },
    { id: "ci_ana2", fam: "ci_ana", fname: "ANA 聯名卡", tier: "晶緻商務", fdef: 1, bank: "中國信託", name: "ANA 聯名卡（晶緻卡、商務御璽卡）", kind: "mile", unit: "ANA 哩程", status: "old",
      fee: "2,000",
      r: { tw_general: [{ m: 30 }], ov_store: [{ m: 15, t: "國外實體店" }], ov_online: [{ m: 30 }] } },
    { id: "ci_agoda", bank: "中國信託", name: "Agoda 聯名卡", kind: "pts", unit: "A 金", status: "old",
      fee: "1,800，首年免", note: "高鐵、台鐵、指定餐廳另有最高 5%，細項待確認。",
      r: {
        tw_general: [{ p: 1 }], ov_store: [{ p: 2.5 }], ov_online: [{ p: 2.5, q: 1 }],
        hotel: [{ p: 3, t: "限 Agoda 官網" }, { p: 3, need: "bday", cap: 5000, t: "生日當月 Agoda 再加；最多 150 點" }]
      } },
    { id: "ci_hotai", bank: "中國信託", name: "和泰聯名卡", kind: "pts", unit: "和泰 Points", status: "old",
      fee: "首年免年費，綁和泰 Pay 或辦電子帳單就免",
      opts: { hp: "我有先綁好和泰 Pay" },
      note: "加碼每月合計最多 800 點。保養廠、yoxi、iRent 另有更高回饋。",
      r: {
        tw_general: [{ p: 1 }],
        ov_store: [{ p: 1 }, { p: 1, need: "hp", cap: 80000 }], ov_online: [{ p: 1 }, { p: 1, need: "hp", cap: 80000, q: 1 }],
        gas: [{ p: 1 }, { p: 1, need: "hp", cap: 80000, t: "限中信收單的中油站" }],
        flight: [{ p: 1 }, { p: 1, need: "hp", cap: 80000 }], hotel: [{ p: 1 }, { p: 1, need: "hp", cap: 80000 }]
      } },
    { id: "ci_cht", bank: "中國信託", name: "中華電信聯名卡", kind: "pts", unit: "Hami Point", status: "old",
      fee: "首年免年費，之後以銀行公告為準",
      r: { telecom: [{ p: 2, cap: 15000, t: "限代扣中華電信費；每月最多 300 點" }] } },
    { id: "fb_op", bank: "台北富邦", name: "Open Possible 聯名卡", kind: "cash", unit: "現金", status: "old",
      fee: "1,800，設台灣大哥大電信費代扣或辦電子帳單就免",
      opts: { m5k: "這期帳單這張卡會刷滿 5,000" },
      note: "加碼每期帳單合計最多 600 元。",
      r: {
        tw_general: [{ p: 1 }],
        telecom: [{ p: 1 }, { p: 2.5, need: "m5k", cap: 24000, t: "限台灣大哥大電信費" }],
        tw_cvs: [{ p: 1 }, { p: 1, need: "m5k", cap: 60000, t: "7-11、全家實體門市" }],
        gas: [{ p: 1 }, { p: 1, need: "m5k", cap: 60000, t: "不限哪家加油站" }],
        sub: [{ p: 1 }, { p: 1, need: "m5k", cap: 60000, t: "限 ChatGPT、Gemini、Perplexity、Copilot、Grok" }],
        ov_store: [{ p: 1 }, { p: 1, need: "m5k", cap: 60000, t: "歐洲實體店不算" }],
        ov_online: [{ p: 1 }, { p: 1, need: "m5k", cap: 60000 }]
      } },
    { id: "fb_imp", bank: "台北富邦", name: "尊御世界卡", kind: "cash", unit: "現金",
      opts: { auto: "我有設自動扣繳或電子帳單" },
      fee: "10,000，年刷滿 50 萬免", note: "邀請制。",
      r: { tw_general: [{ p: 0.5 }, { p: 0.5, need: "auto" }], jp_store: [{ p: 3, q: 1 }], ov_store: [{ p: 1.5 }], ov_online: [{ p: 1.5, q: 1 }] } },
    { id: "fcb_sig", bank: "第一銀行", name: "御璽商旅卡", kind: "cash", unit: "現金", status: "old",
      fee: "2,000，首年免，辦電子帳單或有刷一筆就免",
      opts: { eb: "我有辦電子帳單" },
      r: {
        ov_store: [{ p: 1.5 }, { p: 0.5, t: "國外實體店加碼" }, { p: 1, need: "eb" }],
        ov_online: [{ p: 1.5 }, { p: 1, need: "eb" }]
      } },
    { id: "fcb_ti", bank: "第一銀行", name: "鈦金商旅卡", kind: "cash", unit: "現金", status: "old",
      opts: { eb: "我有辦電子帳單", reg: "我有登錄指定通路活動" },
      fee: "2,000，辦電子帳單就免",
      r: {
        ov_store: [{ p: 1.5 }, { p: 0.8, t: "國外實體店加碼" }, { p: 1, need: "eb" }],
        ov_online: [{ p: 1.5 }, { p: 1, need: "eb" }],
        flight: [{ p: 3, need: "reg", q: 1 }], hsr: [{ p: 3, need: "reg", t: "高鐵、台鐵", q: 1 }],
        gas: [{ p: 3, need: "reg", t: "中油直營站", q: 1 }],
        hotel: [{ p: 3, need: "reg", t: "Agoda、Booking、Trip.com", q: 1 }]
      } },
    { id: "mega_one", bank: "兆豐", name: "Mega One 一卡通聯名卡", kind: "cash", unit: "現金", status: "old",
      opts: { eb: "我有辦電子帳單", auto: "我有設自動扣繳" },
      fee: "免年費",
      r: {
        tw_general: [{ p: 0.5 }, { p: 0.5, need: "eb" }],
        ov_store: [{ p: 1.5 }, { p: 1.38, need: "eb" }, { p: 0.12, need: "auto" }],
        ov_online: [{ p: 1.5 }, { p: 1.38, need: "eb", q: 1 }, { p: 0.12, need: "auto", q: 1 }],
        jp_store: [{ p: 1.5 }, { p: 1.38, need: "eb" }, { p: 0.12, need: "auto" }, { p: 1, t: "日本、韓國實體店再加" }],
        kt_store: [{ p: 1.5 }, { p: 1.38, need: "eb" }, { p: 0.12, need: "auto" }, { p: 1, t: "限韓國實體店（泰國不算）" }]
      } },
    { id: "mega_ld", bank: "兆豐", name: "利多御璽卡", kind: "cash", unit: "現金", status: "old",
      fee: "3,000，首年免，辦電子帳單或一年刷 2 次就免",
      opts: { reg: "我有登錄日幣加碼活動" },
      r: {
        tw_general: [{ p: 0.6 }], tw_online: [{ p: 1 }],
        ov_store: [{ p: 2 }, { p: 1, t: "上一期帳單有刷過才有" }],
        ov_online: [{ p: 2 }, { p: 1, t: "上一期帳單有刷過才有", q: 1 }],
        jp_store: [{ p: 2 }, { p: 1, t: "上一期帳單有刷過才有" }, { p: 1.7, need: "reg", t: "日幣消費要滿額才有，門檻待確認", q: 1 }]
      } },
    { id: "mega_happy", bank: "兆豐", name: "e 秒 Happy 卡", kind: "cash", unit: "現金", status: "old",
      fee: "2,400，前三年免，辦電子帳單或一年刷 2 次就免",
      opts: { ea: "我有辦電子帳單，也設了自動扣繳" },
      note: "超商、全聯不給回饋。",
      r: {
        tw_general: [{ p: 0.4 }], ov_store: [{ p: 1.5 }],
        tw_online: [{ p: 0.4 }, { p: 2.1, need: "ea", cap: 8000, t: "網購；每期最多 200 元", q: 1 }],
        hotel: [{ p: 0.4 }, { p: 2.1, need: "ea", cap: 8000, q: 1 }, { p: 2.5, need: "ea", cap: 8000, t: "限 Agoda、Klook、KKday、Trip.com；每期最多 200 元" }]
      } },
    { id: "mega_bt21", bank: "兆豐", name: "宇宙明星 BT21 卡", kind: "cash", unit: "現金", status: "old",
      fee: "3,000，首年免，辦電子帳單或一年刷 2 次就免",
      opts: { ea: "我有辦電子帳單，也設了自動扣繳" },
      r: {
        tw_general: [{ p: 1 }], ov_store: [{ p: 2, t: "歐洲、英國不算" }], ov_online: [{ p: 2, q: 1 }],
        linepay: [{ p: 1 }, { p: 2, need: "ea", cap: 10000, t: "LINE Pay、街口、Apple Pay 等；每期最多 200 元" }]
      } },
    { id: "mega_gogoro", bank: "兆豐", name: "Gogoro 聯名卡", kind: "cash", unit: "現金", status: "old",
      fee: "首年免年費，辦電子帳單或一年刷 2 次就免",
      note: "用 Apple Pay 刷再加 1%。Gogoro 電池資費另有加碼。",
      r: { tw_general: [{ p: 1 }], ov_store: [{ p: 2 }], ov_online: [{ p: 2, q: 1 }] } },
    { id: "yuanta_diamond", bank: "元大", name: "鑽金卡（含 Hello Kitty 版）", kind: "cash", unit: "現金",
      fee: "辦電子帳單免年費",
      r: { tw_general: [{ p: 1.2 }], ov_store: [{ p: 2.2 }], ov_online: [{ p: 2.2, q: 1 }] } },
    { id: "yuanta_inf", bank: "元大", name: "富貴無限卡", kind: "cash", unit: "現金", status: "old",
      fee: "20,000，首年免，年刷滿 60 萬免",
      r: { tw_general: [{ p: 0.6 }], ov_store: [{ p: 2.2 }], ov_online: [{ p: 2.2, q: 1 }] } },
    { id: "sp_green", bank: "永豐", name: "現金回饋 Green 卡", kind: "cash", unit: "現金", status: "old",
      fee: "3,000，首年免，用電子帳單就免",
      note: "指定綠色通路（星巴克、路易莎、家樂福、UNIQLO、Gogoro 等）辦電子帳單加永豐帳戶扣繳，最高 5%，加碼每期最多 300 元。",
      r: { tw_general: [{ p: 1 }], ov_store: [{ p: 2 }], ov_online: [{ p: 2, q: 1 }] } },
    { id: "ts_gogoro", bank: "台新", name: "Gogoro Rewards 聯名卡", kind: "pts", unit: "點數", status: "old",
      opts: { ea: "我有用台新帳戶扣繳，也用數位帳單" },
      fee: "4,500，符合條件首年免",
      r: { tw_general: [{ p: 1 }], ov_store: [{ p: 1 }, { p: 3, need: "ea", q: 1 }], ov_online: [{ p: 1 }, { p: 3, need: "ea", q: 1 }] } },
    { id: "ts_wealth", bank: "台新", name: "卓富無限卡", kind: "cash", unit: "現金",
      fee: "25,000",
      r: { tw_general: [{ p: 1 }], ov_store: [{ p: 3, u: "2027/1/31" }], ov_online: [{ p: 3, u: "2027/1/31", q: 1 }] } },
    { id: "ts_dual", bank: "台新", name: "雙幣卡", kind: "cash", unit: "現金", status: "old",
      fee: "4,500，一年刷滿 6 萬就免",
      r: { ov_store: [{ p: 2.5, q: 1 }], ov_online: [{ p: 2.5, q: 1 }] } },
    { id: "ts_biz", bank: "台新", name: "商務卡", kind: "cash", unit: "現金", status: "old",
      fee: "4,500",
      r: { ov_store: [{ p: 2.5 }], ov_online: [{ p: 2.5, q: 1 }] } },
    { id: "tcb_ijoy", bank: "合作金庫", name: "i 享樂生活卡", kind: "cash", unit: "現金", status: "old",
      fee: "1,800，首年免，辦電子帳單就免",
      opts: { m3k: "這期帳單會刷滿 2,999" },
      note: "加碼每卡每月合計最多 300 元。",
      r: {
        tw_general: [{ p: 1 }], ov_store: [{ p: 2 }], ov_online: [{ p: 2, q: 1 }],
        gas: [{ p: 1 }, { p: 4, need: "m3k", cap: 2500, t: "中油直營站；每月最多 100 元" }],
        tw_food: [{ p: 1 }, { p: 4, need: "m3k", cap: 2500, t: "限 Uber Eats、foodpanda；每月最多 100 元" }],
        linepay: [{ p: 1 }, { p: 4, need: "m3k", cap: 2500, t: "指定行動支付；每月最多 100 元", q: 1 }]
      } },
    { id: "chb_biz", bank: "彰化銀行", name: "商旅御璽卡", kind: "cash", unit: "現金", status: "old",
      fee: "2,000，首年免，一年刷滿 6 萬或 12 次就免",
      r: { tw_general: [{ p: 0.6 }], ov_store: [{ p: 2.5 }], ov_online: [{ p: 2.5, q: 1 }] } },
    { id: "feib_trip", bank: "遠東", name: "樂行卡", kind: "cash", unit: "現金", status: "old",
      fee: "2,000，首年免，一年刷滿 6 萬或 12 筆就免",
      r: { ov_store: [{ p: 2 }], ov_online: [{ p: 2, q: 1 }] } },
    { id: "feib_wbiz", bank: "遠東", name: "快樂世界商務卡", kind: "cash", unit: "現金", status: "old",
      fee: "10,000，首年免，一年刷滿 30 萬就免",
      r: { ov_store: [{ p: 2.5 }], ov_online: [{ p: 2.5, q: 1 }] } },
    { id: "feib_inf", bank: "遠東", name: "快樂無限卡", kind: "cash", unit: "現金",
      note: "指定國家刷滿額再登錄，最高 5%。",
      r: { ov_store: [{ p: 2.5, u: "2027/6/30" }], ov_online: [{ p: 2.5, u: "2027/6/30", q: 1 }] } },
    { id: "tbb_inf", bank: "台灣企銀", name: "福企無限卡", kind: "cash", unit: "現金", status: "old",
      opts: { eb: "我有辦電子帳單" },
      fee: "10,000，首年免，年刷滿 20 萬免",
      r: { tw_general: [{ p: 0.6 }], ov_store: [{ p: 2 }, { p: 0.5, need: "eb" }], ov_online: [{ p: 2, q: 1 }, { p: 0.5, need: "eb", q: 1 }] } },
    { id: "ub_green", bank: "聯邦", name: "綠卡", kind: "cash", unit: "現金", status: "old",
      fee: "首年免年費，辦電子帳單或一年刷 6 次就免",
      note: "指定綠色消費最高 6%，細項待確認。",
      r: { tw_general: [{ p: 1 }], ov_store: [{ p: 2 }], ov_online: [{ p: 2, q: 1 }] } },
    { id: "ub_inf", bank: "聯邦", name: "無限卡", kind: "cash", unit: "現金", status: "old",
      fee: "10,000，首年免，年刷滿 30 萬免",
      r: { tw_general: [{ p: 0.8 }], ov_store: [{ p: 2 }], ov_online: [{ p: 0.8, t: "國外網路交易沒有 2%" }] } },
    { id: "tcbk_world", bank: "台中銀行", name: "世界卡", kind: "cash", unit: "現金", status: "old",
      fee: "5,000，首年免", note: "邀請制。",
      r: { ov_store: [{ p: 2.5 }], ov_online: [{ p: 2.5, q: 1 }] } },
    { id: "amex_plat", bank: "美國運通", name: "簽帳白金卡", kind: "mile", unit: "會員酬賓積分", status: "old",
      opts: { reg: "我有先登錄海外加碼" },
      fee: "36,800", note: "積分可以換多家航空哩程，比例各家不同，這裡先當 1 分換 1 哩。",
      r: { tw_general: [{ m: 30, q: 1 }], ov_store: [{ m: 30, q: 1 }, { m: 30, need: "reg", t: "海外消費多給 1 分" }] } },
    { id: "amex_cplat", bank: "美國運通", name: "信用白金卡", kind: "mile", unit: "會員酬賓積分", status: "old",
      fee: "8,500", note: "積分可以換多家航空哩程，比例各家不同，這裡先當 1 分換 1 哩。",
      r: { tw_general: [{ m: 30, q: 1 }], ov_store: [{ m: 30, q: 1 }] } },
    { id: "kgi_coin", bank: "凱基", name: "幣享卡", kind: "pts", unit: "幣享點", nofee: 1,
      fee: "3,000，辦電子帳單免", note: "國外交易不收 1.5% 手續費。海外最高 3.5% 的加碼條件待確認，這裡只算基本的。",
      r: { tw_general: [{ p: 1 }], ov_store: [{ p: 2 }], ov_online: [{ p: 2, q: 1 }] } },
    { id: "chb_fun", bank: "彰化銀行", name: "My 樂現金回饋卡", kind: "cash", unit: "現金", status: "old",
      fee: "2,000，首年免，辦電子帳單或一年刷 12 次就免",
      opts: { reg: "我這個月 1 日有登錄" },
      note: "超市量販、百貨、餐廳另有最高 3%，細項待確認。",
      r: {
        tw_general: [{ p: 0.5 }], ov_store: [{ p: 1 }],
        linepay: [{ p: 0.5 }, { p: 3, need: "reg", t: "LINE Pay、街口、Google Pay、悠遊付；每月 1 日當天才能登錄" }],
        telecom: [{ p: 2.5, t: "電信費代扣", q: 1 }]
      } },
    { id: "yuanta_ipass", bank: "元大", name: "iPASS 現賺御璽卡", kind: "cash", unit: "現金", status: "old",
      fee: "3,000，首年免，一年刷 6 次或滿 3 萬就免",
      opts: { m4k: "這期帳單會刷滿 4,000" },
      note: "國內外合計每期最多回饋 1,000 元。",
      r: {
        tw_general: [{ p: 1.1, need: "m4k", cap: 90000, t: "當期刷滿 4,000 才有" }],
        ov_store: [{ p: 2, cap: 50000 }], ov_online: [{ p: 2, cap: 50000, q: 1 }]
      } },
    { id: "ts_friday", bank: "台新", name: "遠傳 friDay 聯名卡", kind: "pts", unit: "遠傳幣",
      fee: "3,000，首年免，一年刷滿 6 萬或 6 次就免",
      note: "每週二、五在遠傳門市、指定訂房網、加油最高 5%（要綁遠傳心生活 App），這裡沒算。",
      r: { tw_general: [{ p: 0.5 }], telecom: [{ p: 0.5 }, { p: 2, cap: 15000, t: "限遠傳電信費代扣；加碼每期最多 300 遠傳幣", u: "2027/1/31" }] } },
    { id: "sc_cash", bank: "渣打", name: "現金回饋御璽卡", kind: "cash", unit: "現金", status: "old",
      fee: "首年免年費，一年刷 24 次或滿 2.4 萬就免",
      opts: { pb: "我是渣打優先理財貴賓" },
      r: { tw_general: [{ p: 1 }, { p: 1, need: "pb", q: 1 }], ov_store: [{ p: 1 }, { p: 1, need: "pb", q: 1 }], ov_online: [{ p: 1 }] } },
    { id: "ci_ana3", fam: "ci_ana", fname: "ANA 聯名卡", tier: "御璽白金", bank: "中國信託", name: "ANA 聯名卡（御璽卡、白金卡）", kind: "mile", unit: "ANA 哩程", status: "old",
      fee: "御璽卡年費 1,800、白金卡 1,500，首年免",
      r: { tw_general: [{ m: 40 }], ov_store: [{ m: 30, t: "國外實體店" }], ov_online: [{ m: 40 }] } },
    { id: "es_star_t", fam: "es_sx", fname: "星宇聯名卡", tier: "鈦金", bank: "玉山", name: "星宇聯名卡（鈦金卡）", kind: "mile", unit: "星宇哩程", status: "old",
      fee: "500",
      r: { tw_general: [{ m: 28, t: "國內消費" }], ov_store: [{ m: 20, t: "國外消費" }], ov_online: [{ m: 20, t: "國外消費（網站是否比照，待確認）", q: 1 }] } },
    { id: "es_star_b", fam: "es_sx", fname: "星宇聯名卡", tier: "商務鈦金", bank: "玉山", name: "星宇聯名卡（商務鈦金卡）", kind: "mile", unit: "星宇哩程", status: "old",
      fee: "1,200", note: "國內幾元 1 哩還沒查到。",
      r: { ov_store: [{ m: 15, t: "國外消費", q: 1 }] } },
    { id: "es_star_e", fam: "es_sx", fname: "星宇聯名卡", tier: "世界之極", bank: "玉山", name: "星宇聯名卡（世界之極卡）", kind: "mile", unit: "星宇哩程", status: "old",
      fee: "邀請制，年費 100,000", note: "國內幾元 1 哩還沒查到。",
      r: { ov_store: [{ m: 10, t: "國外消費", q: 1 }] } }
  ]
};
