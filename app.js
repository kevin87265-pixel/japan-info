(() => {
'use strict';
const D = window.JP, TK = window.JPTALK, $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = $('#view');
document.documentElement.style.colorScheme = 'light';

/* ---- 圖示 ---- */
const IC = {
  home: 'M4 11.500 12 5l8 6.500M6.500 10v9h11v-9M10 19v-5h4v5', info: 'M4.500 5h11v14h-9a2 2 0 0 1-2-2zM15.500 9h4v8a2 2 0 0 1-2 2M7.500 9h5M7.500 12.500h5M7.500 16h3',
  goods: 'M5.500 8.500h13l-1 11h-11zM9 8.500V7a3 3 0 0 1 6 0v1.500', people: 'M12 21s6.500-5.600 6.500-11a6.500 6.500 0 0 0-13 0c0 5.400 6.500 11 6.500 11zM9.600 10a2.400 2.400 0 1 0 4.800 0 2.400 2.400 0 1 0-4.800 0',
  talk: 'M4.500 6.500a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.500 3.500v-3.500a2 2 0 0 1-2-2zM8.500 9h7M8.500 12.500h4.500',
  warn: 'M12 4.5 21 19.500H3zM12 10v4.500M12 17v.200',
  join: 'M5 19l1-4L16.500 4.500l3 3L9 18zM14.500 6.500l3 3', find: 'M4.500 10.500a6 6 0 1 0 12 0 6 6 0 1 0-12 0M15 15l5 5', heart: 'M12 19.500s-7.500-4.600-7.500-9.900A4 4 0 0 1 12 7.700a4 4 0 0 1 7.500 1.900c0 5.300-7.500 9.900-7.500 9.900z', back: 'M14.500 5.500 8 12l6.500 6.500', copy: 'M9 9h10v11H9zM15 9V4H5v11h4'
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;

/* ---- 存在這支手機的資料（沿用第一版的鍵名，舊登記讀得到） ---- */
const K = { trips: 'jpinfo_trips_v1', favs: 'jpinfo_favs_v1', mine: 'jpinfo_mine_v1' }, mem = {};
const load = k => { try { const v = JSON.parse(localStorage.getItem(K[k])); return Array.isArray(v) ? v : mem[k] || []; } catch { return mem[k] || []; } };
const save = (k, v) => { mem[k] = v; try { localStorage.setItem(K[k], JSON.stringify(v)); } catch { toast('這支手機沒辦法保存，關掉頁面就會不見'); } };

/* ---- 共用名單。config.js 沒填就是試看版，登記只存這支手機 ---- */
const CF = window.JPCFG || null, net = { list: null, at: 0, bad: false, busy: null };
const ERR = { consent: '要先勾選同意，才能送出。', nick: '暱稱要 1 到 20 個字。', area: '地區太長了，30 個字以內。', link: '暱稱和地區不能放網址、電話或 LINE。', cities: '請選至少一個城市。', date: '日期不對，請再看一次。行程最長 400 天，長住請勾「長住日本」。', chat: '請選可不可以聊。', will: '請選願不願意幫買。', kinds: '幫買類型不對，請重選。', line: 'LINE ID 太長了，40 個字以內。', slow: '送出太多次了，請過一小時再試。', busy: '今天登記的人太多，請明天再試。', owner: '這筆登記找不到了，可能已經刪除。' };
async function rpc(fn, body) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(`${CF.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: CF.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), signal: c.signal }), j = await r.json().catch(() => null);
    if (!r.ok) { const code = /^jpi:(\w+)/.exec(j?.message || '')?.[1]; throw Object.assign(new Error(ERR[code] || '現在連不上，請等一下再試。'), { code }); }
    return j;
  } catch (e) { throw e.code !== undefined && ERR[e.code] ? e : Object.assign(new Error('現在連不上，請等一下再試。'), { code: '' }); } finally { clearTimeout(t); }
}
const pull = force => { if (!CF || (!force && Date.now() - net.at < (net.bad ? 20000 : 60000))) return Promise.resolve(); return net.busy ??= rpc('jpi_list').then(l => { net.list = Array.isArray(l) ? l : []; net.at = Date.now(); net.bad = false; }, () => { net.bad = true; net.at = Date.now(); }).then(() => { net.busy = null; if (/^(home|people)$/.test(cur)) redraw(); }); };
const own = id => load('mine').find(m => m.id === id);

/* ---- 日期：情報用東京時間 ---- */
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const plus = (s, n) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };
const md = s => { const [, m, d] = s.split('-'); return +m + '/' + +d; };
const wd = s => '日一二三四五六'[new Date(s + 'T00:00:00Z').getUTCDay()];
const gap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const ALL = D.infos.concat(TK.items);
const ended = x => x.until ? x.until < today() : !!x.to && x.to < today();
const isTalk = x => TK.items.includes(x);
const state = x => {
  const T = today();
  if (ended(x)) return ['end', isTalk(x) ? '已收起來' : '已結束'];
  if (x.when) return ['soon', x.when];
  if (x.frm && x.frm > T) return ['soon', md(x.frm) + ' 開始'];
  if (x.to && x.to >= T) return ['on', '到 ' + md(x.to)];
  return x.sec ? ['on', md(x.frm)] : null;
};
const yd = s => s.replace(/-0?/g, '/');
const span = x => x.frm && x.to ? gap(x.frm, x.to) > 180 ? `${yd(x.frm)} 到 ${yd(x.to)}` : `${md(x.frm)} 到 ${md(x.to)}` : x.frm ? `${md(x.frm)} 起` : '隨時適用';
const official = x => x.src.some(s => s.kind === '官方'), kindOf = x => official(x) ? '官方' : x.src.some(s => s.kind === '媒體') ? '媒體' : '整理站';
const KC = { '官方': 'of', '媒體': 'md', '整理站': 'st' }, KT = { '官方': '有官方公告', '媒體': '媒體報導', '整理站': '整理站' };

/* ---- 標題照詞換行，不把一個詞切成兩半 ---- */
const GLUE = /(?:\d[\d,/:.]*\s?(?:點|週年|日圓|元|天|則|開賣|開始|起|整棟)|\d+\/\d+、?|吉伊卡哇|三麗鷗|皮卡丘|米妮的|伊藤潤二 ×|新年初詣|就能去的|免簽|自用免稅額|快閃店?|去澀谷|大相撲|北千住|東京站|晴空塔|商場|福袋|糖果兔|大耳狗|迪士尼|咖啡杯|造型小包|肉包袋|免稅額|上限變小|先付再退|整棟休息|JR|通宵|不通宵|已截止|抽選|看得到的|進入尾聲|膠卷|全部賣完|最多|今年也|西瓜卡|旅客版|很難買|給你|一張圖|五分鐘|年末祭|熱門|星巴克|羊年杯|特典|塗鴉|配對|年糕湯|水滴貼紙|紅白歌唱大賽|漫才|冠軍|流行語|平安夜|支援|五條悟|信用卡|盜刷|爽約|聖誕味|普發一萬元|入帳|萬人次|煙火|京成押上線|還在停駛|脫軌|可能下雪|白雪公主|西武池袋|最簡單|藥師少女的獨語|聯名|剪票口|剪票口內|玩偶|嚕嚕米|市集|松屋銀座|最後一天|吊飾|表參道|體驗到|赤福|買得到|國際展示場|整棟關閉|全館關閉|回來|酒粕|面膜|回收|止咳藥|感冒藥|會被問|退稅|手續費|眼影|櫻桃紅|彩妝|保養|前三名|大賞|真空包裝|也不行|法蘭酥|羊年|伴手禮|限定|零錢包|印傳|不鏽鋼杯|鑰匙圈|棉花糖|隨行杯|托特包|紅白兩款|兩款)/g;
const cut = s => { if (!window.Intl?.Segmenter) return [s]; const seg = new Intl.Segmenter('zh-Hant', { granularity: 'word' }), out = []; let i = 0; const plain = t => { for (const w of seg.segment(t)) out.push(w.segment); }; for (const m of s.matchAll(GLUE)) { plain(s.slice(i, m.index)); out.push(m[0]); i = m.index + m[0].length; } plain(s.slice(i));
  return out.reduce((l, w) => { if (l.length && /^[，。、：；！？）」》\s]/.test(w)) l[l.length - 1] += w; else l.push(w); return l; }, []); };
const T2 = s => cut(String(s ?? '')).map(w => esc(w.replace(/(\d)[ ](?=\S)/g, '$1\u00a0').replace(/(\d)\/(?=\d)/g, '$1/\u2060'))).join('<wbr>');

/* ---- 小零件 ---- */
const kind = x => `<span class="tg ${KC[kindOf(x)]}">${KT[kindOf(x)]}</span>`;
const tags = (x, more) => { const s = state(x); return `<div class="tgs">${s ? `<span class="tg ${s[0]}">${s[1]}</span>` : ''}<span class="tg">${esc(x.topic)}</span>${more ? kind(x) : ''}</div>`; };
const card = x => `<a class="cd" href="#info-${x.id}"><span class="pic">${Art.cover(x.art)}</span><div>${tags(x)}<h3>${T2(x.title)}</h3><p>${esc(x.lead)}</p><p class="by">${esc(x.src[0].name.split(/[：（]/)[0])}，<span>${md(x.checked)} 查證</span></p></div></a>`;
/* 有官方圖就放官方圖，資料裡拿掉 img 就改用自己畫的插圖 */
const gpic = i => i.img ? `<img src="${esc(i.img)}" alt="${esc(i.name)}" loading="lazy">` : `<span class="gp">${Art.item(i.id)}</span>`;
const item = i => `<a href="#${i.id.replace('i-', 'item-')}">${gpic(i)}<span>${esc(i.brand)}</span><h3>${T2(i.name)}</h3><p class="yen">${i.price.toLocaleString('en-US')}<small> 日圓</small></p>${i.frm && i.frm > today() ? `<div class="tg soon">${md(i.frm)} 開賣</div>` : ''}</a>`;
const shop = p => `<article class="sp" id="shop-${p.id}"><h3>${esc(p.name)}</h3><p class="note" lang="ja">${esc(p.ja)}</p><dl><dt>位置</dt><dd>${esc(p.addr)}</dd><dt>平常</dt><dd>${esc(p.hours)}</dd><dt>新年</dt><dd class="ny">${esc(p.newyear)}</dd><dt>提醒</dt><dd>${esc(p.tip)}</dd></dl>${tmp(p)}<div class="lk"><a href="${esc(p.map)}" target="_blank" rel="noopener">看地圖</a>${p.src.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('')}</div><p class="note">查證日 ${md(p.checked)}</p></article>`;
const src = x => `<section class="src"><h2>來源</h2><ul>${x.src.map(s => `<li><span class="tg ${KC[s.kind] || 'md'}">${esc(s.kind)}</span><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join('')}</ul><p class="note">查證日 ${x.checked.replace(/-/g, '/')}${official(x) ? '' : '。沒有官方來源，請自己再確認一次'}</p></section>`;
const tmp = x => x.tmp && x.tmp.until >= today() ? `<p class="warn">${esc(x.tmp.text)}</p>` : '';
const stale = x => gap(x.checked, today()) > 7 ? '<p class="warn">這則超過一週沒重查，去之前請再確認。</p>' : '';
const hd = (t, h, l) => `<div class="hd"><h2>${T2(t)}</h2>${h ? `<a href="${h}">${l}</a>` : ''}</div>`;
const chip = (t, on, a) => `<button type="button" class="cp" aria-pressed="${on}" ${a}>${esc(t)}</button>`;
const faved = id => load('favs').includes(id);
const favBtn = id => `<button type="button" class="btn s" data-fav="${id}" aria-pressed="${faved(id)}">${ic('heart')}<span>${faved(id) ? '已收藏' : '收藏'}</span></button>`;
let tt; const toast = t => { const e = $('#toast'); e.textContent = t; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 2600); };
const byId = (l, id) => l.find(x => x.id === id);
const order = l => { const T = today(), w = x => !x.frm && !x.to ? 2 : x.frm > T ? 1 : x.to ? 0 : 2; return [...l].sort((a, b) => w(a) - w(b) || (w(a) === 1 ? (a.frm < b.frm ? -1 : 1) : w(a) === 0 ? (a.to < b.to ? -1 : 1) : 0)); };

/* ---- 誰在日本 ---- */
const KINDS = ['迪士尼', '吉伊卡哇', '寶可夢', '其他'], CITY = ['東京', '大阪', '京都', '橫濱', '名古屋', '福岡', '北海道', '沖繩', '其他'];
// 舊資料只有 city、will；補成新欄位再用，不改原本存的內容
const norm = t => ({ ...t, cities: t.cities?.length ? t.cities : [t.city || '其他'], chat: t.chat ?? (t.will === '只交流' ? true : null), buy: t.will === '願意' || t.will === '看情況', kinds: (t.kinds || []).filter(k => KINDS.includes(k)) });
const trips = () => (CF ? net.list || [] : load('trips')).map(norm).filter(t => t.end >= today()).sort((a, b) => a.start < b.start ? -1 : 1);
const uniq = l => new Set(l.map(t => t.nick)).size;
const stat = () => { const T = today(), all = trips(), here = all.filter(t => t.start <= T), soon = all.filter(t => t.start > T && t.start <= plus(T, 30)), act = [...here, ...soon]; return { all, act, here: uniq(here), soon: uniq(soon), chat: uniq(act.filter(t => t.chat)), buy: uniq(act.filter(t => t.buy)) }; };
const wait = () => CF && !net.list;
const nums = s => `<div class="nums">${[['現在在日本', s.here], ['30 天內會去', s.soon], ['可以聊', s.chat], ['願意幫買', s.buy]].map(a => `<div><b>${wait() ? '－' : a[1]}<small>人</small></b><span>${a[0]}</span></div>`).join('')}</div>`;
const LOCAL = CF ? '名單是大家自己填的，本站沒有查證身分。見面、付款前請自己多確認。' : '試用版：登記只存在這支手機，別人和站長都還看不到。接上共用資料庫後才會彼此看到。';
const AV = ['#1f56b5', '#d8432a', '#17805a', '#7a4bb8', '#b0680a', '#0f7f8c'];
const person = t => {
  const here = t.start <= today(), n = [...t.nick].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `<article class="pe"><span class="av" style="background:${AV[n % AV.length]}" aria-hidden="true">${esc([...t.nick][0])}</span><div><h3>${esc(t.nick)}${CF && own(t.id) ? ' <span class="tg soon">我的登記</span>' : ''}</h3><p class="wh">${esc(t.cities.join('、'))}${t.area ? `<span class="note">　${esc(t.area)}</span>` : ''}</p><p class="note">${t.stay ? '長住日本' : `${md(t.start)} 到 ${md(t.end)}`}</p>
<div class="tgs"><span class="tg ${here ? 'hot' : 'soon'}">${here ? '現在在日本' : '即將出發'}</span>${t.chat ? '<span class="tg of">可以聊</span>' : ''}${t.buy ? `<span class="tg on">${t.will === '看情況' ? '幫買看情況' : '願意幫買'}</span>` : ''}</div>
${t.buy && t.kinds.length ? `<p class="note" style="margin-top:7px">可以幫買：${esc(t.kinds.join('、'))}</p>` : ''}
${!CF || own(t.id) ? `<div class="act"><button type="button" class="btn s" data-edit="${esc(t.id)}">修改</button><button type="button" class="btn s" data-del="${esc(t.id)}">刪除</button></div>` : ''}</div></article>`;
};

/* ---- 畫面 ---- */
const st = { q: '', topic: '全部', sec: 'jp', cat: '全部', city: '全部', form: null };
const MUST = ['taxfree', 'powerbank', 'twcustoms', 'twmeat'];
const V = {
  home() {
    pull();
    const T = today(), live = D.infos.filter(x => !ended(x) && !MUST.includes(x.id)), now = order(live.filter(x => x.to)), top = byId(live, 'hatsumode') || now[0];
    const alert = ['k-keisei', 'k-snow'].map(i => byId(live, i)).filter(Boolean);
    const rest = ['illumi', 'k-chiipoke', 'nyetrain', 'junji', 'tdrny', 'chiipop', 'gransta'].map(i => byId(live, i)).filter(Boolean).concat(now).filter((x, i, a) => x !== top && !alert.includes(x) && a.indexOf(x) === i).slice(0, 3);
    const ev = {}; const add = (d, t, h) => { if (d > T && d <= plus(T, 45)) (ev[d] ??= []).push([t, h]); };
    D.infos.forEach(x => x.frm && !['hatsuuri', 'toyosu', 'takashimaya', 'nyetrain', 'tds25', 'shibuya', 'pikachu', 'k-snow', 'k-bigsight', 'k-akafuku', 'd-cosmetokyo'].includes(x.id) && add(x.frm, x.title.replace(/，?\s*1\/22 開賣$/, '').replace(/ 1\/4 起全館關閉.*/, ' 全館關閉'), '#info-' + x.id));
    add('2026-12-31', '跨年夜 JR 通宵', '#info-nyetrain'); add('2027-01-01', '原宿 @cosme TOKYO 10 點開', '#info-d-cosmetokyo'); add('2027-01-02', '伊勢丹、三越等百貨開賣', '#info-hatsuuri'); add('2027-01-05', '豐洲市場新年開市', '#info-toyosu'); add('2027-01-12', '迪士尼海洋 25 週年最後一波商品', '#info-tds25');
    const days = Object.keys(ev).sort().slice(0, 6), s = stat(), g = ['i-cafepouch', 'i-sheep', 'i-tote', 'i-tdstumbler', 'i-candy', 'i-purse', 'i-tumbler7', 'i-keychain'].map(i => byId(D.items, i));
    return `<section class="hero"><img class="hi" src="img/hero.jpg" alt=""><div><h1>東京旅遊<br>購物情報</h1><p>${T2('看查證過的最新情報，找同時在日本的人交流，願意幫買也可以先登記。')}</p></div><div class="go"><a class="btn" href="#info">看最新情報</a><a class="btn w" href="#join">登記行程</a></div></section>
${alert.length ? `<section class="band alert"><h2>出門前先注意</h2>${alert.map(x => `<a href="#info-${x.id}">${ic('warn')}<span><b>${T2(x.title)}</b><small>${md(x.checked)} 查證，會再變動</small></span></a>`).join('')}</section>` : ''}
<section class="band">${hd('現在去東京', '#info', '看全部')}<div class="top2"><a class="lead" href="#info-${top.id}"><span class="pic">${Art.cover(top.art)}</span><div>${tags(top, 1)}<h3>${T2(top.title)}</h3><p>${esc(top.lead)}</p></div></a><div class="cards">${rest.map(card).join('')}</div></div></section>
<section class="band sky">${hd('出發前先看')}<div class="must">${MUST.map(i => byId(D.infos, i)).map(x => `<a href="#info-${x.id}"><span class="pic">${Art.cover(x.art)}</span><b>${T2({ taxfree: '退稅改成先付再退', powerbank: '行動電源上限變小', twcustoms: '回台免稅額 35,000 元', twmeat: '肉類不能帶回台灣' }[x.id])}</b></a>`).join('')}</div></section>
<section class="band">${hd('新品和限定商品', '#goods', '看全部')}<div class="goods">${g.slice(0, matchMedia('(min-width:700px)').matches ? 8 : 4).map(item).join('')}</div><p class="note" style="margin-top:18px">日圓含稅價。現場有沒有貨，目前都還不知道。${D.items.some(i => i.img) ? '' : '圖是示意插圖，不是商品照。'}</p></section>
<section class="band pink">${hd('大家在聊', '#talk', '看全部')}<div class="two">${[['jp', '日本人'], ['tw', '台灣人']].map(k => `<div class="tk ${k[0]}"><h2>${k[1]}</h2><div class="cards one">${hotTalk(k[0]).slice(0, 2).map(card).join('') || '<p class="note">新話題整理中</p>'}</div></div>`).join('')}</div></section>
${days.length ? `<section class="band cream">${hd('接下來的日子')}<ol class="days">${days.map(d => `<li><time datetime="${d}">${md(d)}<small>星期${wd(d)}</small></time><div>${ev[d].slice(0, 4).map(e => `<a href="${e[1]}">${T2(e[0])}</a>`).join('')}</div></li>`).join('')}</ol></section>` : ''}
<section class="band ppl">${hd('誰在日本', '#people', '看名單')}${nums(s)}<p class="note">${LOCAL}</p><a class="btn w" href="#join">登記我的行程</a></section>
<section class="band">${hd('店家新年營業時間', '#shops', '看全部')}<div class="shops">${['disneyflag', 'nintendo', 'isetan', 'itoya'].slice(0, matchMedia('(min-width:700px)').matches ? 4 : 2).map(i => shop(byId(D.places, i))).join('')}</div></section>`;
  },
  info() {
    const tp = ['全部', ...new Set(D.infos.map(x => x.topic)), '幫買也用得到', '收藏'];
    return `<div class="ph"><img class="cv" src="img/c_info.jpg" alt=""><h1>東京情報</h1><p>共 ${D.infos.filter(x => !ended(x)).length} 則，每則都有來源和查證日。</p><label class="find">${ic('find')}<input type="text" id="q" placeholder="找活動、店家、商品" aria-label="搜尋" autocomplete="off" value="${esc(st.q)}"></label><div class="fl" id="topics">${tp.map(t => chip(t, t === st.topic, `data-topic="${t}"`)).join('')}</div></div><div class="body" id="res"></div>`;
  },
  talk() {
    const l = secList(st.sec), on = l.filter(x => !ended(x)), off = l.filter(ended);
    return `<div class="ph"><img class="cv" src="img/c_talk.jpg" alt=""><h1>大家在聊</h1><p>日本人和台灣人最近在聊什麼，每則都有來源和查證日。</p><div class="fl">${SEC.map(s => chip(s[1], s[0] === st.sec, `data-sec="${s[0]}"`)).join('')}</div></div><div class="body">${st.sec === 'app' ? `<div class="two" style="margin-bottom:26px">${['jp', 'tw'].map(barBox).join('')}</div><p class="warn">兩份調查的問法不同：日本問「有沒有在用」，台灣問「最常用哪一個」，所以不能直接比大小。</p>` : ''}${st.sec === 'drug' ? '<p class="note" style="margin-bottom:16px">這裡只整理消息，不賣也不代買藥妝。</p>' : ''}<div class="cards">${on.map(card).join('')}</div>${on.length ? '' : '<div class="none"><b>新話題整理中</b><p>舊的已經收起來，查到新的再放上來。</p></div>'}${off.length ? `<details class="old"><summary>之前聊過的 ${off.length} 則</summary><div class="cards">${off.map(card).join('')}</div></details>` : ''}<p class="note" style="margin-top:22px">更新日 ${esc(TK.updated.replace(/-/g, '/'))}。社群貼文本身多半讀不到，內容依新聞和整理站的報導。</p></div>`;
  },
  goods() { return shopPage('goods'); },
  shops() { return shopPage('shops'); },
  people() {
    pull();
    const s = stat(), cs = CITY.filter(c => s.all.some(t => t.cities.includes(c)));
    if (st.city !== '全部' && !cs.includes(st.city)) st.city = '全部';
    const cnt = cs.map(c => [c, uniq(s.act.filter(t => t.cities.includes(c)))]).filter(c => c[1]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...cnt.map(c => c[1]));
    return `<div class="ph lt"><img class="cv" src="img/c_people.jpg" alt=""><h1>誰在日本</h1><p>暱稱、城市和日期，由本人自己填。</p><div style="margin-top:18px">${nums(s)}</div><p class="note" style="margin-top:12px">可以聊、願意幫買，只算現在在日本和 30 天內會去的人。願意幫買是本人自填，沒有驗證。</p><p class="warn">${LOCAL}</p></div>
<div class="body">${cnt.length ? `<h2 class="area">各城市人數</h2><div class="bars">${cnt.map(c => `<div><span>${esc(c[0])}</span><i><u style="width:${c[1] / mx * 100}%"></u></i><span>${c[1]} 人</span></div>`).join('')}</div><p class="note" style="margin-top:8px">去兩個城市的人，兩邊都會算到。</p>` : ''}
${s.all.length ? `<div class="act" style="margin-top:26px"><a class="btn red" href="#join">登記行程</a></div><h2 class="area" style="margin-top:28px">名單</h2><div class="fl" style="margin:0 0 16px">${['全部', ...cs].map(c => chip(c, c === st.city, `data-city="${c}"`)).join('')}</div><div class="per">${s.all.filter(t => st.city === '全部' || t.cities.includes(st.city)).map(person).join('')}</div>` : wait() ? `<div class="none"><b>${net.bad ? '現在讀不到名單' : '名單讀取中'}</b>${net.bad ? '<p>可能是網路不穩，等一下再試。</p><button type="button" class="btn" data-retry="1">再讀一次</button>' : ''}</div>` : `<div class="none"><b>還沒有人登記</b><p>填暱稱、城市和日期就可以。</p><a class="btn" href="#join">登記行程</a></div>`}</div>`;
  },
  join() {
    const f = st.form ??= blank(), yr = +today().slice(0, 4);
    const sel = (k, i) => { const [y, m, d] = f[k].split('-').map(Number), days = new Date(y, m, 0).getDate(), op = (a, v, u) => a.map(n => `<option value="${n}"${n === v ? ' selected' : ''}>${n} ${u}</option>`).join(''), seq = (a, n) => Array.from({ length: n }, (_, j) => a + j); return `<div class="dt"><select id="${i}Y" data-date="${k}" aria-label="年">${op(seq(Math.min(yr, y), 4), y, '年')}</select><select id="${i}M" data-date="${k}" aria-label="月">${op(seq(1, 12), m, '月')}</select><select id="${i}D" data-date="${k}" aria-label="日">${op(seq(1, days), d, '日')}</select></div>`; };
    const pick = (k, l, multi) => `<div class="pk">${l.map(([v, t]) => chip(t, multi ? f[k].includes(v) : f[k] === v, `data-pick="${k}" data-v="${esc(v)}"${multi ? ' data-m="1"' : ''}`)).join('')}</div>`;
    return `<div class="ph"><img class="cv" src="img/c_join.jpg" alt=""><h1>${f.id ? '修改登記' : '登記行程'}</h1><p>不用真名，約一分鐘填完。</p></div><div class="body"><form id="jf" novalidate>
<div class="step"><h2>你是誰，去哪裡</h2><div class="fd"><label for="jNick">暱稱</label><input type="text" id="jNick" maxlength="20" autocomplete="off" value="${esc(f.nick)}"></div>
<fieldset class="fd"><legend>城市<small>可以選好幾個</small></legend>${pick('cities', CITY.map(c => [c, c]), 1)}</fieldset>
<div class="fd"><label for="jArea">會去的地區<small>可不填</small></label><input type="text" id="jArea" maxlength="30" autocomplete="off" placeholder="例：新宿。不要寫飯店" value="${esc(f.area)}"></div></div>
<div class="step"><h2>哪幾天在日本</h2><div class="fd"><b>到日本</b>${sel('start', 'jS')}</div>${f.stay ? '' : `<div class="fd"><b>離開日本</b>${sel('end', 'jE')}</div>`}<label class="ck"><input type="checkbox" id="jStay"${f.stay ? ' checked' : ''}><span>我長住日本，沒有離開日</span></label></div>
<div class="step"><h2>可以做什麼</h2><fieldset class="fd"><legend>可以跟其他旅客聊嗎</legend>${pick('chat', [['1', '可以聊'], ['0', '先不要']])}</fieldset>
<fieldset class="fd"><legend>願意幫別人買東西嗎</legend>${pick('will', [['願意', '願意'], ['看情況', '看情況'], ['不幫買', '不幫買']])}</fieldset>
${f.will === '願意' || f.will === '看情況' ? `<fieldset class="fd"><legend>可以幫買哪些<small>可以選好幾個</small></legend>${pick('kinds', KINDS.map(c => [c, c]), 1)}</fieldset>` : ''}
<p class="note">現在只登記意願，還沒有開放接單，也沒有付款功能。</p></div>
<div class="step"><h2>怎麼聯絡你</h2><div class="fd"><label for="jLine">LINE ID<small>可不填</small></label><input type="text" id="jLine" maxlength="40" autocomplete="off" value="${esc(f.line)}"></div><p class="note">${CF ? '不會出現在名單上，只有站長看得到，需要聯絡你時才用。' : '不會出現在名單上，目前只存在這支手機。'}</p></div>
<div class="step"><h2>確認後送出</h2><p class="priv">${CF ? '名單是公開的，任何人都看得到你的暱稱、城市、地區、日期，和可不可以聊、願不願意幫買。LINE ID 不會公開。行程結束後就不再顯示。' : '名單會顯示你的暱稱、城市、地區、日期，和可不可以聊、願不願意幫買。' + LOCAL}</p><label class="ck"><input type="checkbox" id="jOk"${f.ok ? ' checked' : ''}><span>我同意在這個網站${CF ? '公開' : ''}顯示以上資料，之後可以${CF ? '用這支手機' : '自己'}修改或刪除。</span></label><p class="msg" id="jMsg" role="alert"></p><button class="btn red" type="submit" id="jSend">${f.id ? '儲存修改' : '送出登記'}</button></div></form></div>`;
  }
};
const SEC = [['jp', '日本人在聊'], ['tw', '台灣人在聊'], ['app', '用什麼軟體'], ['tokyo', '東京'], ['drug', '藥妝']];
const secList = s => ALL.filter(x => x.sec === s).sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0));
const hotTalk = s => secList(s).filter(x => !ended(x));
const barBox = k => { const b = TK.bars[k]; return `<a class="tk ${k} bb" href="#info-${b.id}"><h2>${b.title}</h2><p class="note">${esc(b.note)}</p><div class="bars">${b.rows.map(r => `<div><span>${esc(r[0])}</span><i><u style="width:${r[1] / b.max * 100}%"></u></i><span>${Math.round(r[1] * 10) / 10}%</span></div>`).join('')}</div></a>`; };
function shopPage(mode) {
  const cats = ['全部', ...new Set(D.items.map(i => i.cat)), '收藏'];
  if (mode === 'goods' && !cats.includes(st.cat)) st.cat = '全部';
  const list = D.items.filter(i => st.cat === '全部' || (st.cat === '收藏' ? faved(i.id) : i.cat === st.cat));
  const area = [...new Set(D.places.map(p => p.district))];
  return `<div class="ph"><img class="cv" src="img/c_goods.jpg" alt=""><h1>${mode === 'goods' ? '商品' : '店家'}</h1><p>${mode === 'goods' ? '官方公布的日圓含稅價，庫存都還不知道。' + (D.items.some(i => i.img) ? '' : '圖是示意插圖，不是商品照。') : '平常和新年的營業時間。'}</p><div class="seg"><button type="button" data-go="goods" aria-pressed="${mode === 'goods'}">商品</button><button type="button" data-go="shops" aria-pressed="${mode === 'shops'}">店家</button></div>${mode === 'goods' ? `<div class="fl">${cats.map(c => chip(c, c === st.cat, `data-cat="${c}"`)).join('')}</div>` : ''}</div><div class="body">${mode === 'goods' ? list.length ? `<div class="goods">${list.map(item).join('')}</div>` : '<div class="none"><b>還沒有收藏商品</b><p>打開商品，按「收藏」就會放在這裡。</p></div>' : area.map(a => `<h2 class="area">${esc(a)}</h2><div class="shops">${D.places.filter(p => p.district === a).map(shop).join('')}</div>`).join('')}</div>`;
}
function results() {
  const box = $('#res'); if (!box) return;
  const q = st.q.trim().toLowerCase(), hit = o => !q || JSON.stringify(o).toLowerCase().includes(q), pickd = o => ({ ...o, src: 0, art: 0, map: 0, img: 0 });
  const l = D.infos.filter(x => (st.topic === '全部' || (st.topic === '收藏' ? faved(x.id) : st.topic === '幫買也用得到' ? x.buyer : x.topic === st.topic)) && hit(pickd(x)));
  const on = order(l.filter(x => !ended(x))), off = l.filter(ended), it = q ? D.items.filter(i => hit(pickd(i))) : [], sh = q ? D.places.filter(p => hit(pickd(p))) : [], tl = q ? TK.items.filter(x => !ended(x) && hit(pickd(x))) : st.topic === '收藏' ? TK.items.filter(x => faved(x.id)) : [];
  const T = today(), always = x => !x.to && !(x.frm > T), grp = [['正在進行', on.filter(x => x.to && !(x.frm > T))], ['快要開始', on.filter(x => x.frm > T)], ['去之前要知道', on.filter(always)]].filter(g => g[1].length);
  box.innerHTML = (on.length ? grp.map(g => `<h2 class="area">${g[0]}<small>${g[1].length} 則</small></h2><div class="cards">${g[1].map(card).join('')}</div>`).join('') : it.length || sh.length || off.length || tl.length ? '' : `<div class="none"><b>${st.topic === '收藏' && !q ? '還沒有收藏情報' : '找不到符合的內容'}</b><p>${st.topic === '收藏' && !q ? '打開情報，按「收藏」就會放在這裡。' : '換個字，或改選「全部」再找一次。'}</p></div>`)
    + (tl.length ? `<h2 class="rel">大家在聊</h2><div class="cards">${tl.map(card).join('')}</div>` : '') + (it.length ? `<h2 class="rel">商品</h2><div class="goods">${it.map(item).join('')}</div>` : '') + (sh.length ? `<h2 class="rel">店家</h2><div class="shops">${sh.map(shop).join('')}</div>` : '')
    + (off.length ? `<details class="old"${on.length ? '' : ' open'}><summary>已結束 ${off.length} 則</summary><div class="cards">${off.map(card).join('')}</div></details>` : '');
}
const infoOne = x => `<div class="art"><button type="button" class="back" data-back="${isTalk(x) ? 'talk' : 'info'}">${ic('back')}${isTalk(x) ? '大家在聊' : '東京情報'}</button><span class="pic">${Art.cover(x.art)}</span>${tags(x, 1)}<h1>${T2(x.title)}</h1><p class="ld">${esc(x.lead)}</p>${tmp(x)}${stale(x)}<ul class="pts">${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><dl class="kv"><div><dt>${x.sec && !x.to ? '日期' : '期間'}</dt><dd>${x.sec && !x.to ? x.when || md(x.frm) : span(x)}</dd></div><div><dt>地區</dt><dd>${esc(x.area)}</dd></div></dl><div class="act">${favBtn(x.id)}<button type="button" class="btn s" data-copy="${x.id}">${ic('copy')}複製分享文字</button></div>${src(x)}${x.items?.length ? `<h2 class="rel">相關商品</h2><div class="goods">${x.items.map(i => item(byId(D.items, i))).join('')}</div>` : ''}${x.places?.length ? `<h2 class="rel">相關店家</h2><div class="shops">${x.places.map(i => shop(byId(D.places, i))).join('')}</div>` : ''}${x.also?.some(i => !ended(byId(ALL, i))) ? `<h2 class="rel">也可以看</h2><div class="cards">${x.also.map(i => byId(ALL, i)).filter(y => !ended(y)).map(card).join('')}</div>` : ''}</div>`;
const itemOne = i => `<div class="art"><button type="button" class="back" data-back="goods">${ic('back')}商品</button>${gpic(i)}<p class="note">${esc(i.brand)}</p><h1 style="margin-top:2px">${T2(i.name)}</h1><p class="yen" style="font-size:32px">${i.price.toLocaleString('en-US')}<small style="font-size:17px"> 日圓含稅</small></p>${stale(i)}<dl class="kv"><div><dt>日文名</dt><dd lang="ja">${esc(i.ja)}</dd></div><div><dt>哪裡買</dt><dd>${esc(i.where)}</dd></div><div><dt>庫存</dt><dd>未知</dd></div>${i.frm ? `<div><dt>開賣</dt><dd>${md(i.frm)}${i.frm > today() ? '，還沒開賣' : ' 起'}</dd></div>` : ''}<div><dt>用途</dt><dd>${esc(i.use)}</dd></div><div><dt>提醒</dt><dd>${esc(i.note)}</dd></div></dl><div class="act">${favBtn(i.id)}</div>${src(i)}<p class="note" style="margin-top:12px">${i.img ? '圖片來源：' + esc(i.credit) : '這是示意插圖，不是商品照。實際樣子請看上面的官方頁面。'}</p>${i.place ? `<h2 class="rel">賣這個的店</h2><div class="shops">${shop(byId(D.places, i.place))}</div>` : ''}</div>`;

/* ---- 登記表 ---- */
const blank = () => ({ id: '', nick: '', area: '', line: '', cities: [], start: today(), end: plus(today(), 5), stay: false, chat: '', will: '', kinds: [], ok: false });
const keep = () => { const f = st.form; if (!f || !$('#jf')) return; f.nick = $('#jNick').value; f.area = $('#jArea').value; f.line = $('#jLine').value; f.ok = $('#jOk').checked; };
let sending = false;
async function submit() {
  if (sending) return;
  keep(); const f = st.form, T = today(), bad = (t, e) => { $('#jMsg').textContent = t; if (e) { const n = $(e); (n.closest('.fd') || n).scrollIntoView({ block: 'center' }); n.focus({ preventScroll: true }); } toast(t); };
  if (!f.nick.trim()) return bad('請填暱稱。', '#jNick');
  if (!f.cities.length) return bad('請選至少一個城市。', '[data-pick=cities]');
  if (!f.stay && f.end < f.start) return bad('離開日不能早於到日本那天。', '#jEM');
  if (!f.stay && f.end < T) return bad('這趟行程已經結束了。', '#jEM');
  if (!f.chat) return bad('請選可不可以聊。', '[data-pick=chat]');
  if (!f.will) return bad('請選願不願意幫買。', '[data-pick=will]');
  if (!f.ok) return bad('要先勾選同意，才能送出。', '#jOk');
  const l = load('trips'), old = l.find(t => t.id === f.id) || {};
  const rec = { ...old, id: f.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7), nick: f.nick.trim(), city: f.cities[0], cities: f.cities, area: f.area.trim(), start: f.start, end: f.stay ? '2099-12-31' : f.end, stay: f.stay, chat: f.chat === '1', will: f.will, kinds: f.will === '不幫買' ? [] : f.kinds, line: f.line.trim(), consentAt: Date.now(), at: old.at || Date.now() };
  if (CF) {
    const b = $('#jSend'), txt = b.textContent, me = own(f.id), p = { nick: rec.nick, cities: rec.cities, area: rec.area, start: rec.start, end: rec.end, stay: rec.stay, chat: rec.chat, will: rec.will, kinds: rec.kinds, line: rec.line, consent: true };
    sending = true; b.disabled = true; b.textContent = '送出中';
    try {
      if (me) { await rpc('jpi_edit', { p_id: me.id, p_key: me.key, p }); save('mine', load('mine').map(m => m.id === me.id ? { ...m, line: rec.line } : m)); }
      else { const r = await rpc('jpi_join', { p }); save('mine', [...load('mine'), { id: r.id, key: r.key, line: rec.line }]); }
    } catch (e) { sending = false; b.disabled = false; b.textContent = txt; return bad(e.message); }
    sending = false; await pull(true); st.form = null; st.city = '全部'; go('people'); toast(me ? '改好了' : '登記好了'); return;
  }
  save('trips', f.id ? l.map(t => t.id === f.id ? rec : t) : [...l, rec]);
  const was = f.id; st.form = null; st.city = '全部'; go('people'); toast(was ? '改好了' : '登記好了');
}

/* ---- 換頁 ---- */
const NAV = [['home', '首頁'], ['info', '情報'], ['talk', '大家在聊'], ['goods', '商品店家'], ['people', '誰在日本']];
const pos = {}; let cur = '', silent = 0;
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
function route() {
  if (cur) pos[cur] = scrollY;
  let h = location.hash.slice(1) || 'home', m, tab, html;
  if ((m = h.match(/^info-(.+)$/)) && byId(ALL, m[1])) { const x = byId(ALL, m[1]); html = infoOne(x); tab = isTalk(x) ? 'talk' : 'info'; }
  else if ((m = h.match(/^item-(.+)$/)) && byId(D.items, 'i-' + m[1])) { html = itemOne(byId(D.items, 'i-' + m[1])); tab = 'goods'; }
  else { if (!Object.hasOwn(V, h)) h = 'home'; html = V[h](); tab = h === 'shops' ? 'goods' : h === 'join' ? 'people' : h; }
  const same = cur === h; cur = h; view.innerHTML = html; if (h === 'info') results();
  $$('#tabs a,#topnav a').forEach(a => a.dataset.t === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, same || /^(home|info|talk|goods|shops|people)$/.test(h) && silent ? pos[h] || 0 : 0); silent = 0;
}
const redraw = () => { const y = scrollY; keep(); cur = ''; view.innerHTML = V[location.hash.slice(1) || 'home'](); cur = location.hash.slice(1) || 'home'; scrollTo(0, y); };
const link = (n, i) => `<a href="#${n[0]}" data-t="${n[0]}">${i ? ic(n[0]) : ''}<span>${n[1]}</span></a>`;
$('#tabs').innerHTML = NAV.map(n => link(n, 1)).join(''); $('#topnav').innerHTML = NAV.map(n => link(n)).join('');
$('#footnav').innerHTML = [...NAV.slice(1), ['join', '登記行程'], ['info-emergency', '緊急電話']].map(n => link(n)).join('');

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.topic) { st.topic = d.topic; $$('#topics .cp').forEach(x => x.setAttribute('aria-pressed', x === b)); results(); }
  else if (d.sec) { st.sec = d.sec; redraw(); }
  else if (d.cat) { st.cat = d.cat; redraw(); }
  else if (d.city) { st.city = d.city; redraw(); }
  else if (d.go) go(d.go);
  else if (d.back) { silent = 1; go(d.back); }
  else if (d.fav) { const f = load('favs'), on = f.includes(d.fav); save('favs', on ? f.filter(x => x !== d.fav) : [...f, d.fav]); b.setAttribute('aria-pressed', !on); $('span', b).textContent = on ? '收藏' : '已收藏'; toast(on ? '已取消收藏' : '收藏好了'); }
  else if (d.copy) { const x = byId(ALL, d.copy), t = `${x.title}\n${x.lead}\n${x.points.map(p => '・' + p).join('\n')}\n來源：${x.src[0].name}\n${x.src[0].url}\n查證日 ${x.checked}`; Promise.resolve(navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => toast('複製好了'), () => toast('這裡不能複製，請長按文字選取')); }
  else if (d.pick) { const f = st.form, v = d.v; keep(); if (d.m) f[d.pick] = f[d.pick].includes(v) ? f[d.pick].filter(x => x !== v) : [...f[d.pick], v]; else f[d.pick] = v; redraw(); $(`[data-pick="${d.pick}"][data-v="${CSS.escape(v)}"]`)?.focus({ preventScroll: true }); snap(); }
  else if (d.edit) { const t = trips().find(x => x.id === d.edit); st.form = { ...blank(), ...t, line: (CF ? own(t.id)?.line : t.line) || '', area: t.area || '', stay: !!t.stay, end: t.stay ? plus(today(), 5) : t.end, chat: t.chat == null ? '' : t.chat ? '1' : '0', will: t.will === '只交流' ? '不幫買' : t.will, ok: false }; go('join'); }
  else if (d.del) { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '再按一次刪除'; setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.textContent = '刪除'; } }, 4000); } else if (CF) { const me = own(d.del); b.disabled = true; b.textContent = '刪除中'; rpc('jpi_leave', { p_id: me?.id, p_key: me?.key }).then(() => 1, e => e.code === 'owner' ? 1 : (toast(e.message), 0)).then(async done => { if (done) { save('mine', load('mine').filter(x => x.id !== d.del)); await pull(true); toast('刪掉了'); } if (cur === 'people') redraw(); }); }
  else { save('trips', load('trips').filter(x => x.id !== d.del)); redraw(); toast('刪掉了'); } }
  else if (d.retry) { net.bad = false; pull(true); redraw(); }
});
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset.date) { const i = t.id.slice(0, 2), y = +$('#' + i + 'Y').value, m = +$('#' + i + 'M').value, d = Math.min(+$('#' + i + 'D').value, new Date(y, m, 0).getDate()); keep(); st.form[t.dataset.date] = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; const f = st.form, next = s => (+s.slice(0, 4) + 1) + s.slice(4);
    // 十二月選「1 月」，指的是明年
    if (!t.id.endsWith('Y')) { if (t.dataset.date === 'start' && !f.stay && gap(f.start, today()) > 180) f.start = next(f.start); if (t.dataset.date === 'end' && f.end < f.start && gap(f.start, next(f.end)) < 200) f.end = next(f.end); }
    if (t.dataset.date === 'start' && st.form.end < st.form.start) st.form.end = plus(st.form.start, 5); redraw(); $('#' + t.id)?.focus({ preventScroll: true }); snap(); }
  else if (t.id === 'jStay') { keep(); st.form.stay = t.checked; redraw(); $('#jStay').focus({ preventScroll: true }); snap(); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { st.q = e.target.value; results(); } snap(); });
document.addEventListener('submit', e => { e.preventDefault(); submit(); });
// 點到輸入格：把標題和格子一起捲到鍵盤上方看得到的地方
const isField = t => /^(INPUT|SELECT)$/.test(t?.tagName) && t.type !== 'checkbox';
const center = () => { const t = document.activeElement; if (!isField(t)) return; const f = t.closest('.fd') || t.closest('.find') || t, vv = window.visualViewport, h = vv ? vv.height : innerHeight, q = f.getBoundingClientRect(); scrollBy({ top: q.top + q.height / 2 - (vv?.offsetTop || 0) - h / 2, behavior: 'auto' }); };
document.addEventListener('focusin', e => { if (!isField(e.target)) return; if (e.target.tagName === 'INPUT') document.body.classList.add('typing'); if (e.target.id !== 'q') setTimeout(center, 320); });
document.addEventListener('focusout', () => setTimeout(() => { if (document.activeElement?.tagName !== 'INPUT' || document.activeElement.type === 'checkbox') document.body.classList.remove('typing'); }, 60));
window.visualViewport?.addEventListener('resize', () => { if (document.activeElement?.id !== 'q') center(); });
// 網頁更新時，填到一半的登記表不會不見
const hot = window.claude?.hot;
function snap() { hot?.snapshot?.(() => { keep(); return { form: st.form }; }); }
const start = d => { if (d?.form && typeof d.form === 'object') st.form = { ...blank(), ...d.form }; route(); addEventListener('hashchange', route); };
hot?.ready ? hot.ready(start) : start(hot?.data);
})();
