// 每日情報上架工具。用法：
//   node tools/update.js --todo          列出今天要重查和快到期的
//   node tools/update.js 新增.json        檢查後寫進 data.js、talk.js（有任何錯就什麼都不寫）
//   node tools/update.js 新增.json --dry  只檢查不寫
// 新增.json：{ infos:[…], talk:[…], fix:[{id, 要改的欄位…, checked}], drop:["id"], untmp:["id"] }
// untmp：拿掉情報、話題或店家上的臨時提醒（tmp）。過期的，或連到的那則（tmp.also）已經解除警報、結束、刪掉的，會自動拿掉。
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..'), f = n => path.join(R, n), read = n => fs.readFileSync(f(n), 'utf8');
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo' }).format(new Date());
const plus = (s, n) => new Date(Date.parse(s + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const w = {}; w.window = w; vm.createContext(w); for (const n of ['data.js', 'talk.js', 'art.js']) vm.runInContext(read(n) + (n === 'art.js' ? ';window.__art=Art.keys' : ''), w);
const D = JSON.parse(JSON.stringify(w.JP)), T = JSON.parse(JSON.stringify(w.JPTALK)), ART = [...w.__art];
const all = () => [...D.infos, ...T.items], end = x => x.until || x.to || '';
const withTmp = () => [...all(), ...D.places].filter(x => x.tmp);
const tmpOver = t => { if (t.until && t.until < today) return true; if (!t.also) return false; const y = all().find(z => z.id === t.also); return !y || !y.alert || !!(end(y) && end(y) < today); };
// 首頁固定用到的，不會自動清掉
const KEEP = ['taxfree', 'powerbank', 'twcustoms', 'twmeat', 'emergency', 'p-jp', 'p-tw'];
const TOPIC = [...new Set(D.infos.map(x => x.topic))], TTOPIC = [...new Set(T.items.map(x => x.topic))], SEC = ['app', 'jp', 'tw', 'tokyo', 'drug'];
const arg = process.argv.slice(2);
if (arg[0] === '--todo') {
  const live = all().filter(x => !end(x) || end(x) >= today);
  console.log(`今天 ${today}（東京）。情報 ${D.infos.filter(x => !end(x) || end(x) >= today).length} 則、話題 ${T.items.filter(x => !end(x) || end(x) >= today).length} 則還有效。匯率 ${D.rate?.v}（${D.rate?.at}，${D.rate?.name}）。`);
  console.log('\n最久沒重查（請開來源重看，內容沒變也要在 fix 更新 checked）：'); live.sort((a, b) => a.checked < b.checked ? -1 : 1).slice(0, 6).forEach(x => console.log(`- ${x.id}｜${x.checked}｜${x.title}｜${x.src[0].url}`));
  console.log('\n三天內到期：'); live.filter(x => end(x) && end(x) <= plus(today, 3)).forEach(x => console.log(`- ${x.id}｜${end(x)}｜${x.title}`));
  const tm = withTmp(); if (tm.length) { console.log('\n掛著的臨時提醒（事情過了就把 id 放進 untmp:[] 拿掉）：'); tm.forEach(x => console.log(`- ${x.id}｜到 ${x.tmp.until || '沒寫'}｜${x.tmp.text}${tmpOver(x.tmp) ? '（下次上架會自動拿掉）' : ''}`)); }
  console.log('\n情報分類：' + TOPIC.join('、') + '\n話題分類：' + TTOPIC.join('、') + '\n插圖（art）：' + ART.join(' ') + '\n店家 id：' + D.places.map(p => p.id + '=' + p.name).join('、') + '\n地區寫法：' + [...new Set(D.infos.map(x => x.area))].join('、'));
  console.log('\n已經有的標題（不要重複）：'); all().forEach(x => console.log(`- ${x.id}｜${x.title}`)); process.exit();
}
const N = JSON.parse(fs.readFileSync(arg[0], 'utf8')), err = [], bad = (x, m) => err.push(`${x.id || x.title || '？'}：${m}`);
const isD = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
const len = s => [...String(s || '')].length, norm = s => s.replace(/[\s，。、：；！？「」（）()・]/g, '');
const check = (x, talk, old) => {
  if (!/^[a-z0-9][a-z0-9-]{1,40}$/.test(x.id || '')) bad(x, 'id 只能用小寫英文、數字、橫線');
  if (len(x.title) < 4 || len(x.title) > 34) bad(x, '標題要 4 到 34 個字'); if (len(x.lead) < 10 || len(x.lead) > 140) bad(x, '說明要 10 到 140 個字');
  if (!Array.isArray(x.points) || x.points.length < 1 || x.points.length > 8 || x.points.some(p => len(p) < 2 || len(p) > 120)) bad(x, '重點要 1 到 8 條，每條 120 個字以內');
  if (!(talk ? [...TTOPIC, ...TOPIC] : TOPIC).includes(x.topic)) bad(x, '分類不在清單裡：' + x.topic); if (talk && !SEC.includes(x.sec)) bad(x, 'sec 只能是 ' + SEC.join('、'));
  if (!x.area || len(x.area) > 12) bad(x, '要寫地區');
  for (const k of ['frm', 'to', 'until']) if (x[k] != null && !isD(x[k])) bad(x, k + ' 日期要寫成 2026-12-31'); if (x.frm && x.to && x.to < x.frm) bad(x, '結束日比開始日早');
  if (!old && end(x) && end(x) < today) bad(x, '已經過期'); if (!old && !end(x)) bad(x, '新的一定要有結束日（to 或 until）'); if (!old && end(x) > plus(today, 400)) bad(x, '結束日太遠');
  if (!isD(x.checked) || x.checked > today || (!old && x.checked < plus(today, -1))) bad(x, 'checked 要寫今天的日期');
  if (!Array.isArray(x.src) || !x.src.length) bad(x, '沒有來源'); else x.src.forEach(s => { let u; try { u = new URL(s.url); } catch {} if (!u || u.protocol !== 'https:' || /(^|\.)(x|twitter|threads|instagram|facebook|bit|t|google)\.(com|net|ly|co)$/.test(u.hostname)) bad(x, '來源要是 https 的官方或媒體頁：' + s.url); if (!s.name || !['官方', '媒體', '整理站'].includes(s.kind)) bad(x, '來源要有名稱，kind 只能是 官方、媒體、整理站'); });
  if (!ART.includes(x.art)) bad(x, '沒有這張插圖：' + x.art); (x.places || []).forEach(i => D.places.some(p => p.id === i) || bad(x, '沒有這間店：' + i)); (x.items || []).forEach(i => D.items.some(p => p.id === i) || bad(x, '沒有這個商品：' + i));
  const t = [x.title, x.lead, ...(x.points || [])].join(' '); if (/<|https?:|@\w{3,}|加\s*(賴|LINE)|治療|療效|保證/i.test(t)) bad(x, '內文不能有網址、帳號、標籤或療效保證');
};
const OK = ['id', 'sec', 'topic', 'area', 'title', 'lead', 'points', 'frm', 'to', 'until', 'when', 'checked', 'src', 'buyer', 'places', 'items', 'art', 'also', 'hot', 'alert', 'posts', 'postzh'];
const okPosts = x => { if (x.posts !== undefined && (!Array.isArray(x.posts) || x.posts.length > 2 || x.posts.some(p => !/^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/status\/\d{5,25}$/.test(p)))) bad(x, 'posts 最多放 2 則官方帳號的 X 貼文，格式 https://x.com/帳號/status/數字'); };
const okZh = x => { if (x.postzh !== undefined && (!Array.isArray(x.postzh) || x.postzh.length > 2 || x.postzh.some(p => typeof p !== 'string' || p.length > 120 || /https?:|@|#/.test(p)))) bad(x, 'postzh 是官方貼文的中文大意，最多 2 句、每句 120 字內，不放網址、帳號、標籤'); };
const add = (l, talk) => (l || []).forEach(x => {
  Object.keys(x).forEach(k => OK.includes(k) || bad(x, '多了不認識的欄位 ' + k)); check(x, talk); okPosts(x); okZh(x);
  if (all().some(y => y.id === x.id)) bad(x, 'id 已經有了'); const same = all().find(y => norm(y.title) === norm(x.title || '')); if (same) bad(x, '標題跟 ' + same.id + ' 重複');
  const o = { frm: null, to: null, buyer: false, places: [], items: [], also: [], ...x, added: today }; talk ? T.items.unshift(o) : D.infos.push(o);
});
if ((N.infos || []).length + (N.talk || []).length > 12) err.push('一天最多新增 12 則');
add(N.infos, 0); add(N.talk, 1);
// goods：新增商品。只放品名、日本的含稅定價、哪裡買、來源；lite:1 表示沒有插圖，列表用文字列
(N.goods || []).forEach(p => { const K = ['id', 'name', 'ja', 'brand', 'price', 'where', 'frm', 'to', 'src', 'cat', 'note', 'place', 'checked', 'stock', 'use', 'lite', 'sec'];
  Object.keys(p).forEach(k => K.includes(k) || bad(p, '商品多了不認識的欄位 ' + k)); ['id', 'name', 'brand', 'where', 'cat', 'note'].forEach(k => (typeof p[k] === 'string' && p[k].trim()) || bad(p, '商品少了 ' + k));
  if (!/^i-[a-z0-9]{2,20}$/.test(p.id || '')) bad(p, '商品 id 要是 i- 加小寫英文數字'); if (D.items.some(q => q.id === p.id)) bad(p, '已經有這個商品'); if (!isD(p.checked)) bad(p, '商品要有 checked');
  if (!Number.isInteger(p.price) || p.price < 50 || p.price > 300000) bad(p, '商品價格不對勁：' + p.price);
  if (!Array.isArray(p.src) || !p.src.length || p.src.some(s => !/^https:\/\//.test(s.url || '') || !s.name || !['官方', '媒體', '整理站'].includes(s.kind))) bad(p, '商品要有來源');
  D.items.push({ ja: '', frm: null, to: null, place: '', stock: '未知', use: '可當幫買候選，先看店家有沒有限購', ...p }); });
// places：新增店家。每間都要有官方或可查證的來源，營業時間不確定就寫「各店不同，去之前看官網」，不要猜
(N.places || []).forEach(p => { const K = ['id', 'name', 'ja', 'district', 'addr', 'hours', 'newyear', 'tip', 'checked', 'src', 'cat', 'map'];
  Object.keys(p).forEach(k => K.includes(k) || bad(p, '店家多了不認識的欄位 ' + k)); ['id', 'name', 'ja', 'district', 'addr', 'hours', 'tip', 'cat'].forEach(k => (typeof p[k] === 'string' && p[k].trim()) || bad(p, '店家少了 ' + k));
  if (!/^[a-z0-9]{2,20}$/.test(p.id || '')) bad(p, '店家 id 只能用小寫英文和數字'); if (D.places.some(q => q.id === p.id)) bad(p, '已經有這間店'); if (!isD(p.checked)) bad(p, '店家要有 checked');
  if (!Array.isArray(p.src) || !p.src.length || p.src.some(s => !/^https:\/\//.test(s.url || '') || !s.name || !['官方', '媒體', '整理站'].includes(s.kind))) bad(p, '店家要有來源（name、url、kind）');
  D.places.push({ newyear: '', ...p, map: p.map || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.ja + ' ' + p.district) }); });
(N.fix || []).forEach(p => { const x = all().find(y => y.id === p.id); if (!x) return bad(p, '找不到這一則'); Object.keys(p).forEach(k => OK.includes(k) && k !== 'sec' || bad(p, '不能改 ' + k)); if (!isD(p.checked)) bad(p, 'fix 要附新的 checked'); okPosts(p); Object.assign(x, p); check(x, T.items.includes(x), 1); });
if (N.rate) { const r = N.rate, was = D.rate?.v; if (typeof r.v !== 'number' || r.v < .12 || r.v > .35 || (was && Math.abs(r.v / was - 1) > .06)) err.push('匯率不對勁：' + r.v + '（上次 ' + was + '），請換一家銀行再對一次'); else if (!isD(r.at) || r.at > today || r.at < plus(today, -6) || !/^https:/.test(r.url || '') || !r.name) err.push('匯率要有 at 日期（6 天內）、name 銀行、url'); else D.rate = { v: r.v, at: r.at, name: r.name, url: r.url }; }
const old = plus(today, -14), drop = new Set((N.drop || []).filter(i => { if (KEEP.includes(i)) { err.push(i + ' 是首頁固定的，不能刪'); return 0; } return 1; })); if (drop.size > 5) err.push('一天最多刪 5 則');
all().forEach(x => { if (end(x) && end(x) < old && !KEEP.includes(x.id)) drop.add(x.id); });
D.infos = D.infos.filter(x => !drop.has(x.id)); T.items = T.items.filter(x => !drop.has(x.id));
let cut = 0; const un = new Set(N.untmp || []); un.forEach(i => withTmp().some(x => x.id === i) || err.push(i + ' 沒有臨時提醒可以拿掉'));
withTmp().forEach(x => { if (un.has(x.id) || tmpOver(x.tmp)) { delete x.tmp; cut++; } });
const ids = new Set(all().map(x => x.id)); (N.infos || []).concat(N.talk || []).forEach(x => (x.also || []).forEach(i => ids.has(i) || bad(x, 'also 裡沒有這一則：' + i))); all().forEach(x => { if (x.also) x.also = x.also.filter(i => ids.has(i)); });
if (D.infos.filter(x => !end(x) || end(x) >= today).length < 10) err.push('有效的情報少於 10 則，不對勁，先不要動');
if (err.length) { console.log('沒有寫入，請修正：\n' + err.map(e => '- ' + e).join('\n')); process.exit(1); }
D.built = today; if ((N.talk || []).length) T.updated = today;
if (!arg.includes('--dry')) {
  const js = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');
  fs.writeFileSync(f('data.js'), `window.JP = ${js(D)};\n`); fs.writeFileSync(f('talk.js'), read('talk.js').split('\n').filter(l => l.startsWith('//')).join('\n') + `\nwindow.JPTALK = ${js(T)};\n`);
  const v = Date.now().toString(36); fs.writeFileSync(f('index.html'), read('index.html').replace(/((?:data|talk)\.js)\?v=\w+/g, `$1?v=${v}`));
}
if (!arg.includes('--dry')) console.log('獨立網址 ' + require('./pages.js')() + ' 頁');
console.log(`${arg.includes('--dry') ? '檢查通過（沒寫入）' : '寫好了'}：新增 ${(N.infos || []).length} 則情報、${(N.talk || []).length} 則話題，更新 ${(N.fix || []).length} 則，清掉 ${drop.size} 則，拿掉臨時提醒 ${cut} 個。`);
