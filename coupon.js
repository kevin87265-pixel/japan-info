/* 優惠券：各店給旅客的折扣券。這裡只整理條件和連結，條碼在來源頁面上，本站不複製。
   位置只在使用者的手機上比對，不會傳出去。每張券的 checked 是最後一次對過來源頁面的日期。 */
(() => {
'use strict';
const A = window.JPA;
const { $, esc, ic, md, toast, V, redraw, hook, sheet, toList } = A;
const LJ = k => `https://livejapan.com/public/operation/coupon/${k}/zh-tw.html`, FJ = n => `https://www.fun-japan.jp/tw/light-coupons/${n}`;
const C = [
  { id: 'donki', name: '唐吉訶德', jp: 'ドン・キホーテ', cat: '綜合', max: '再折 5% 或 7%', min: 11000,
    tiers: ['含稅滿 11,000 日圓：再折 5%', '含稅滿 33,000 日圓：再折 7%'],
    no: '酒、香菸、遊戲主機、Apple 商品、勞力士、未稅單價 10 萬日圓以上的東西',
    tips: ['截圖不能用，結帳時要連上網路打開條碼', '要辦退稅的那一筆才能用', '不能和 majica 會員卡或其他折扣一起用'],
    until: null, unt: '頁面沒寫到期日，條碼打得開就能用', checked: '2027-01-02', url: LJ('donki'), src: 'LIVE JAPAN',
    at: { 新宿: '歌舞伎町店、東南口店', 澀谷: 'MEGA 澀谷本店', 池袋: '東口站前店、西口店', 銀座: '銀座本館', 上野: '上野店', 秋葉原: '秋葉原店', 淺草: '淺草店', 六本木: '六本木店' } },
  { id: 'matsukiyo', name: '松本清', jp: 'マツモトキヨシ', cat: '藥妝', max: '再折 3% 到 7%', min: 10000,
    tiers: ['滿 10,000 日圓：再折 3%', '滿 30,000 日圓：再折 5%', '滿 50,000 日圓：再折 7%'],
    no: '專櫃化妝品、香菸、雜誌、尿布、嬰兒食品',
    tips: ['結帳前先給店員看', '不能和其他折扣一起用', 'Outlet 等部分店不能用'],
    until: '2027-03-31', checked: '2027-01-02', url: 'https://matcha-jp.com/tw/coupon/72', src: 'MATCHA',
    at: { 新宿: 1, 澀谷: 1, 原宿: 1, 池袋: 1, 銀座: 1, 上野: 1, 秋葉原: 1, 淺草: 1, 六本木: 1 } },
  { id: 'bic', name: 'Bic Camera', jp: 'ビックカメラ', cat: '電器', max: '再折 3% 到 7%', min: 5000,
    tiers: ['相機、手錶、家電、玩具：再折 7%', '藥品、化妝品、日用品、食品：再折 5%', '日本酒：再折 3%', '折完滿 5,000 日圓才能用'],
    no: 'Apple 原廠、遊戲主機和遊戲片、部分 Panasonic、DJI、Outlet 和二手商品',
    tips: ['可以先截圖存起來', '酒要另外結帳', '不能和其他折扣一起用'],
    until: '2027-04-30', checked: '2027-01-02', url: LJ('biccamera'), src: 'LIVE JAPAN',
    at: { 新宿: '東口店、西口店、東口站前店', 澀谷: '八公口店、東口店', 池袋: '本店、西口店、相機電腦館', 銀座: '有樂町店（走路約 5 分鐘）', 東京站: '有樂町店（隔一站）、日本橋三越', 秋葉原: '秋葉原店', 晴空塔: '晴空街道店', 台場: 'DiverCity 店、Aqua City 店', 羽田機場: '第 3 航廈店' } },
  { id: 'sundrug', name: 'SUNDRUG', jp: 'サンドラッグ', cat: '藥妝', max: '再折 3% 到 7%', min: 10000,
    tiers: ['未稅滿 10,000 日圓：再折 3%', '未稅滿 30,000 日圓：再折 5%', '未稅滿 50,000 日圓：再折 7%'],
    no: '一部分藥品、專櫃化妝品',
    tips: ['付錢前先給店員看，付完不能補', '一筆只能用一次', '不能和其他優惠券一起用'],
    until: null, unt: '頁面沒寫到期日', checked: '2027-01-02', url: LJ('sundrug'), src: 'LIVE JAPAN',
    at: { 新宿: 1, 澀谷: 1, 池袋: 1, 上野: 1, 淺草: 1 } },
  { id: 'cocokara', name: 'Cocokara Fine', jp: 'ココカラファイン', cat: '藥妝', max: '最高再折 7%', min: 10000,
    tiers: ['最高再折 7%，各級門檻看優惠券畫面'],
    no: '頁面沒寫，結帳前問店員',
    tips: ['結帳時給店員看手機畫面', '不能和其他優惠券一起用'],
    until: '2027-03-31', checked: '2027-01-02', url: FJ(44), src: 'FUN! JAPAN',
    at: { 新宿: 1, 池袋: 1, 原宿: 1, 淺草: 1 } },
  { id: 'tsuruha', name: '鶴羽藥妝', jp: 'ツルハドラッグ', cat: '藥妝', max: '再折 3% 到 7%', min: 10000,
    tiers: ['含稅滿 10,000 日圓：再折 3%', '含稅滿 30,000 日圓：再折 5%', '含稅滿 50,000 日圓：再折 7%'],
    no: '部分商品不能折，頁面沒寫是哪些',
    tips: ['要辦退稅、出示護照才能用', '不能和其他優惠一起用'],
    until: null, unt: '頁面沒寫到期日', checked: '2027-01-02', url: LJ('tsuruhadrug'), src: 'LIVE JAPAN',
    at: { 澀谷: '澀谷中央街店' } },
  { id: 'yamada', name: '山田電機 LABI', jp: 'ヤマダデンキ', cat: '電器', max: '最高再折 7%', min: 5000,
    tiers: ['最高再折 7%，每樣商品折多少不一樣'],
    no: 'Apple 商品、遊戲主機、Outlet 和二手、部分 Panasonic 和 Dyson、特價品',
    tips: ['有效期內可以用很多次，一次結帳用一張', '不能和其他活動一起用', '部分店沒有賣藥品和化妝品'],
    until: '2027-03-31', checked: '2027-01-02', url: LJ('yamadadenki'), src: 'LIVE JAPAN',
    at: { 新宿: 'LABI 新宿西口館', 澀谷: 'LABI 澀谷', 池袋: 'LABI 池袋本店', 東京站: 'LABI 東京八重洲', 吉祥寺: 'LABI 吉祥寺' } },
  { id: 'edion', name: 'EDION 愛電王', jp: 'エディオン', cat: '電器', max: '再折 5% 或 7%', min: 5000,
    tiers: ['家電、手錶、相機：再折 7%', '食品、日用品、美妝：再折 5%'],
    no: 'Apple、手機、遊戲主機和遊戲片、玩具、酒、特賣品',
    tips: ['到寫著 Tax-Free 的收銀台結帳', '不能和其他折扣一起用'],
    until: '2027-12-31', checked: '2027-01-02', url: LJ('edion'), src: 'LIVE JAPAN',
    at: { 秋葉原: 'AKIBA 店' } },
  { id: 'laox', name: 'Laox 樂購仕', jp: 'ラオックス', cat: '免稅店', max: '再折 8%', min: 5000,
    tiers: ['再折 8%，沒有分級'],
    no: '遊戲、奢侈品牌、進口手錶、藥品、特價品',
    tips: ['結帳前給店員看', '不能和其他優惠券一起用'],
    until: '2027-12-31', checked: '2027-01-02', url: LJ('laox'), src: 'LIVE JAPAN',
    at: { 秋葉原: '秋葉原本店', 淺草: '淺草店', 銀座: '銀座店', 台場: 'DiverCity 3 樓（手錶店）' } },
  { id: 'takeya', name: '多慶屋', jp: '多慶屋 TAKEYA', cat: '綜合', max: '再折 5% 或 7%', min: 5000,
    tiers: ['滿 5,000 日圓：再折 5%', '滿 30,000 日圓：再折 7%', '一筆最多折 10,000 日圓'],
    no: '藥品、化妝品、高級手錶可能不能折，結帳前問店員',
    tips: ['不辦退稅也可以用', '不能和其他優惠一起用'],
    until: '2027-04-30', checked: '2027-01-02', url: LJ('takeya'), src: 'LIVE JAPAN',
    at: { 上野: '御徒町站北口走路約 3 分鐘，紫色大樓' } },
  { id: 'odakyu', name: '小田急百貨 新宿店', jp: '小田急百貨店', cat: '百貨', max: '折 6%', min: 1000,
    tiers: ['一筆含稅滿 1,000 日圓：折 6%'],
    no: '食品、特價品、餐廳、香奈兒等部分精品、勞力士',
    tips: ['不辦退稅也可以用', '建議先截圖，店裡有些地方收訊不好', '同一棟的 Bic Camera 不能用這張'],
    until: '2028-03-31', checked: '2027-01-02', url: LJ('odakyudepartmentstore'), src: 'LIVE JAPAN',
    at: { 新宿: '新宿站西口 HALC 裡面' } },
  { id: 'keio', name: '京王百貨 新宿店', jp: '京王百貨店', cat: '百貨', max: '折 5%', min: 3000,
    tiers: ['一筆未稅滿 3,000 日圓：折 5%'],
    no: '食品、餐廳、特價品、香奈兒化妝品、勞力士和部分櫃位',
    tips: ['付錢前在收銀台給店員看', '不能和其他折扣一起用'],
    until: null, unt: '頁面沒寫到期日', checked: '2027-01-02', url: LJ('keioshinjukudepartmentstore'), src: 'LIVE JAPAN',
    at: { 新宿: '新宿站西口正上方' } },
  { id: 'seibu', name: '西武百貨 池袋本店', jp: '西武池袋本店', cat: '百貨', max: '折 5%', min: 1000,
    tiers: ['未稅滿 1,000 日圓：折 5%'],
    no: '食品、特價品、餐廳、專賣店、LV、愛馬仕、香奈兒等精品',
    tips: ['結帳前給店員看條碼和護照', '用這張買的東西不能退換', '澀谷的西武不能用'],
    until: '2027-12-31', checked: '2027-01-02', url: FJ(29), src: 'FUN! JAPAN',
    at: { 池袋: '池袋站東口' } },
  { id: 'lotte', name: '樂天免稅店 銀座', jp: 'ロッテ免税店銀座', cat: '免稅店', max: '折 1,000 或 2,000 日圓', min: 10000,
    tiers: ['滿 10,000 日圓：折 1,000 日圓', '滿 20,000 日圓：折 2,000 日圓'],
    no: '已經打 7 折以下的商品、部分品牌',
    tips: ['60 天內要從羽田或成田出境的人才能用', '每次出國只能用一次'],
    until: null, unt: '頁面沒寫到期日', checked: '2027-01-02', url: LJ('lotte'), src: 'LIVE JAPAN',
    at: { 銀座: '東急廣場銀座 8、9 樓' } },
];
/* 地區：名字、其他叫法、中心座標 */
const AR = [
  ['新宿', 'shinjuku 歌舞伎町 新宿三丁目', 35.6909, 139.7003], ['澀谷', 'shibuya 渋谷 涩谷', 35.659, 139.7016], ['原宿', 'harajuku 表參道 竹下通 明治神宮', 35.6702, 139.7027],
  ['池袋', 'ikebukuro 太陽城 sunshine', 35.7295, 139.7109], ['銀座', 'ginza 有樂町 日比谷', 35.6717, 139.765], ['東京站', 'tokyo 丸之內 八重洲 日本橋', 35.6812, 139.7671],
  ['上野', 'ueno 御徒町 阿美橫', 35.71, 139.7745], ['秋葉原', 'akihabara akiba 秋叶原', 35.6984, 139.7731], ['淺草', 'asakusa 浅草 雷門', 35.7119, 139.7967],
  ['晴空塔', 'skytree 押上 天空樹', 35.7101, 139.8107], ['台場', 'odaiba お台場 divercity', 35.6267, 139.775], ['六本木', 'roppongi 麻布', 35.6628, 139.7314],
  ['吉祥寺', 'kichijoji', 35.703, 139.5798], ['羽田機場', 'haneda 羽田', 35.5439, 139.7687],
];
const today = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const live = () => C.filter(c => !c.until || c.until >= today());
const s = { q: '', area: '', cat: '', msg: '' }, CATS = ['藥妝', '電器', '百貨', '綜合', '免稅店'];
const low = t => t.trim().toLowerCase();
const areaOf = q => { const w = low(q); return w ? AR.find(a => a[0] === q.trim() || a[0].includes(w) || w.includes(a[0]) || a[1].toLowerCase().split(' ').some(k => k === w || (w.length > 1 && (k.includes(w) || w.includes(k)))))?.[0] || '' : ''; };
const hitC = (c, q) => { const w = low(q); return w.length > 0 && [c.name, c.jp, c.cat, c.id].some(t => t.toLowerCase().includes(w)); };
const cur = () => s.area || areaOf(s.q);
const sel = (a, k, q) => live().filter(c => (!a || c.at[a]) && (!k || c.cat === k) && (!q || hitC(c, q)));
const pick = () => { const q = s.q.trim(); return sel(cur(), s.cat, !s.area && areaOf(q) ? '' : q); };
const fb = (k, t, v) => `<button type="button" class="fb${v ? ' on' : ''}" data-cpsh="${k}"><small>${t}</small><b>${esc(v || '全部')}</b>${ic('down')}</button>`;
const bar = () => fb('area', '地區', cur()) + fb('cat', '類別', s.cat);
const card = (c, a) => `<article class="cp" id="cp-${c.id}"><header><div><h3>${esc(c.name)}</h3><small>${c.cat}${c.until ? '・用到 ' + c.until.replace(/-0?/g, '/') : ''}</small></div><b class="cpx">${esc(c.max)}</b></header>
<ul class="cpt">${c.tiers.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
${a && c.at[a] ? `<p class="cpa">${ic('people')}<span>${esc(a)}：${c.at[a] === 1 ? '這一區有店' : esc(c.at[a])}</span></p>` : `<p class="cpa">${ic('people')}<span>${Object.keys(c.at).join('、')}有店</span></p>`}
<a class="btn" href="${esc(c.url)}" target="_blank" rel="noopener">打開優惠券</a>
<details class="cpd"><summary>不能折的東西和注意事項</summary><p><b>不能折：</b>${esc(c.no)}</p><ul>${c.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="note">${c.until ? '用到 ' + c.until.replace(/-0?/g, '/') : esc(c.unt)}・${md(c.checked)} 查證・來源 ${esc(c.src)}</p></details></article>`;
const list = () => { const l = pick(), a = cur(), q = s.q.trim();
  const nm = !s.area && areaOf(q) ? '' : q, ti = [a, s.cat, nm && '「' + nm + '」'].filter(Boolean).map(esc).join('・');
  return `${s.msg ? `<p class="warn">${esc(s.msg)}</p>` : ''}<h2 class="area">${ti ? ti + (a && !nm && !s.cat ? '用得到的' : '') : '全部'}<small>${l.length} 張</small></h2>${l.length ? `<div class="cps">${l.map(c => card(c, a)).join('')}</div>` : `<div class="none"><b>這裡還沒有整理到</b><p>換一個地區或類別，或直接看全部。</p><button type="button" class="btn s" data-cpall="1">看全部</button></div>`}`; };
V.coupon = () => `<div class="ph"><h1>優惠券</h1><p>結帳前打開給店員看，退稅之外還能再折。都是店家給旅客的，不用錢、不用註冊。</p></div><div class="body cpw">
<label class="find">${ic('find')}<input type="text" id="cpQ" placeholder="找店家或地名，例：松本清、新宿" aria-label="店家或地名" autocomplete="off" enterkeyhint="search" value="${esc(s.q)}"></label>
<button type="button" class="btn w cpg" data-cpgeo="1">${ic('people')}用我現在的位置找</button>
<div class="fbar" id="cpB">${bar()}</div>
<div id="cpL">${list()}</div>
<h2 class="area">用之前先知道</h2><ul class="cpn"><li>退稅和優惠券是兩件事。退稅是出境時退消費稅，優惠券是店家另外再折。<a href="#info-taxfree">退稅新制看這裡</a></li><li>一筆只能用一張，不能和其他折扣一起用。</li><li>付錢前就要給店員看，付完不能補。</li><li>只買幾千日圓：Bic Camera、多慶屋滿 5,000 就能折，百貨滿 1,000 到 3,000 就能折。唐吉訶德和藥妝店要滿 1 萬。</li><li>條碼在各家的優惠券頁面上，按「打開優惠券」會連過去。條件以那一頁和店員說的為準。</li><li>你的位置只在你的手機上比對，不會傳給我們。</li></ul></div>`;
const toB = () => { const y = $('#cpB').getBoundingClientRect().top + scrollY - document.getElementById('bar').offsetHeight; if (scrollY > y) scrollTo(0, y); };
const paintL = () => { const b = $('#cpL'); if (b) b.innerHTML = list(); const f = $('#cpB'); if (f) f.innerHTML = bar(); };
hook.input.push(t => { if (t.id === 'cpQ') { s.q = t.value; if (areaOf(s.q)) s.area = ''; s.msg = ''; paintL(); } });
hook.click.push((d, b) => {
  if (d.cpall) { s.area = s.cat = s.q = s.msg = ''; const i = $('#cpQ'); if (i) i.value = ''; paintL(); return true; }
  if (d.cpsh) { const ar = d.cpsh === 'area', now = ar ? cur() : s.cat, q = !s.area && areaOf(s.q) ? '' : s.q.trim(), n = v => ar ? sel(v, s.cat, q).length : sel(cur(), v, q).length;
    sheet(ar ? '地區' : '類別', `<div class="ops">${[['', '全部'], ...(ar ? AR.map(a => [a[0], a[0]]) : CATS.map(c => [c, c]))].map(o => `<button type="button" data-cpset="${d.cpsh}" data-v="${o[0]}" aria-pressed="${o[0] === now}"${n(o[0]) ? '' : ' disabled'}><span>${o[1]}</span><small>${n(o[0])} 張</small>${o[0] === now ? ic('check') : ''}</button>`).join('')}</div>`); return true; }
  if (d.cpset) { if (d.cpset === 'area') { s.area = d.v; if (areaOf(s.q)) { s.q = ''; const i = $('#cpQ'); if (i) i.value = ''; } } else s.cat = d.v; s.msg = ''; $('dialog[open]')?.close(); paintL(); toB(); return true; }
  if (d.cpgeo) {
    if (!navigator.geolocation) { toast('這個瀏覽器不能讀位置，請直接點地名'); return true; }
    b.disabled = true;
    navigator.geolocation.getCurrentPosition(p => { b.disabled = false; const { latitude: la, longitude: lo } = p.coords, km = a => Math.hypot((a[2] - la) * 111, (a[3] - lo) * 91), n = [...AR].sort((x, y) => km(x) - km(y))[0];
      s.q = ''; const i = $('#cpQ'); if (i) i.value = '';
      if (km(n) <= 2.5) { s.area = n[0]; s.msg = ''; } else { s.area = ''; s.msg = '你附近沒有整理到的地區，先列出全部。'; }
      paintL(); const y = $('#cpB').getBoundingClientRect().top + scrollY - document.getElementById('bar').offsetHeight; scrollTo(0, y); }, () => { b.disabled = false; toast('讀不到位置，請直接點地名'); }, { timeout: 8000, maximumAge: 300000 });
    return true; }
});
/* 給全站搜尋用：打地名或店名，先跳出用得到的優惠券 */
window.JPCP = q => { const w = q.trim(); if (!w) return ''; const a = areaOf(w), l = live().filter(c => a ? c.at[a] : hitC(c, w)); if (!l.length) return '';
  return `<a class="cph" href="#coupon" data-cpgo="${esc(a || w)}" data-cpk="${a ? 'a' : 'q'}">${ic('coupon')}<span><b>${a ? esc(a) + '用得到的優惠券' : '優惠券'} ${l.length} 張</b><small>${l.slice(0, 3).map(c => c.name).join('、')}${l.length > 3 ? '…' : ''}</small></span></a>`; };
document.addEventListener('click', e => { const t = e.target.closest('[data-cpgo]'); if (!t) return; if (t.dataset.cpk === 'a') { s.area = t.dataset.cpgo; s.q = ''; } else { s.q = t.dataset.cpgo; s.area = ''; } s.cat = ''; s.msg = ''; }, true);
A.couponN = () => live().length;
})();
