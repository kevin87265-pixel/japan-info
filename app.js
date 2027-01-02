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
  yen: 'M7 5l5 7 5-7M12 12v7M8 12.500h8M8 15.500h8',
  plane: 'M12 3c.800 0 1.300.900 1.300 2v4.200l7.200 4.300v2l-7.200-2.200v4l2.200 1.700v1.500L12 19.500l-3.500 1v-1.500l2.200-1.700v-4L3.500 15.500v-2l7.200-4.300V5c0-1.100.500-2 1.300-2z', bed: 'M3.500 18.500v-12M3.500 14.500h17v4M20.500 14.500V12a3 3 0 0 0-3-3h-6.500v5.500M5.300 11a1.800 1.800 0 1 0 3.600 0 1.800 1.800 0 1 0-3.600 0',
  phone: 'M6.500 4h3l1.500 4-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2 4 1.500v3a1.500 1.500 0 0 1-1.500 1.500C10.500 19 5 13.500 5 5.500A1.500 1.500 0 0 1 6.500 4z', key: 'M4.500 15.500a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0M10.500 13l8.500-8.500M16 7.500l2.500 2.500M13.500 10l2 2',
  wifi: 'M4 9.500a12 12 0 0 1 16 0M6.800 12.800a8 8 0 0 1 10.400 0M9.500 16a4 4 0 0 1 5 0M12 19v.200', door: 'M6.500 20.500v-16h11v16M4 20.500h16M14 12.500v.200',
  coupon: 'M4 8.500a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1.500a2 2 0 0 0 0 4v1.500a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V14a2 2 0 0 0 0-4zM9.500 14.500l5-5M9.700 10v.200M14.300 14v.200',
  join: 'M5 19l1-4L16.500 4.500l3 3L9 18zM14.500 6.500l3 3', find: 'M4.500 10.500a6 6 0 1 0 12 0 6 6 0 1 0-12 0M15 15l5 5', heart: 'M12 19.500s-7.500-4.600-7.500-9.900A4 4 0 0 1 12 7.700a4 4 0 0 1 7.500 1.900c0 5.300-7.500 9.900-7.500 9.900z', back: 'M14.500 5.500 8 12l6.500 6.500', copy: 'M9 9h10v11H9zM15 9V4H5v11h4',
  plan: 'M5 6.500h14v13H5zM5 10.500h14M8.500 4v4M15.500 4v4M8.500 14h3M8.500 16.800h6', msg: 'M4.500 6h15v11h-9l-4 3v-3h-2zM8 10h8M8 13h5', me: 'M8.300 8.500a3.700 3.700 0 1 0 7.400 0 3.700 3.700 0 1 0-7.400 0M5 19.500c.600-3.600 3.400-5.500 7-5.500s6.400 1.900 7 5.500',
  route: 'M5.200 6.500a1.800 1.800 0 1 0 3.600 0 1.800 1.800 0 1 0-3.600 0M15.200 17.500a1.800 1.800 0 1 0 3.600 0 1.800 1.800 0 1 0-3.600 0M9 6.500h6.500a2.800 2.800 0 0 1 0 5.500h-7a2.800 2.800 0 0 0 0 5.500H15', down: 'M6.500 9.500 12 15l5.500-5.500', up: 'M6.500 14.500 12 9l5.500 5.500', more: 'M12 6v.100M12 12v.100M12 18v.100', plus: 'M12 5.500v13M5.500 12h13', close: 'M6.500 6.500l11 11M17.500 6.500l-11 11', check: 'M5 12.500l4.500 4.500L19 7.500', shop: 'M5 10v9h14v-9M4 10l1.500-5h13L20 10zM10 19v-5h4v5', map: 'M4.500 6.500l5-2 5 2 5-2v13l-5 2-5-2-5 2zM9.500 4.500v13M14.500 6.500v13', send: 'M4.500 12 19.500 5l-4.500 14.500-3.500-6z', sos: 'M12 4.500a7.500 7.500 0 1 0 0 15 7.500 7.500 0 1 0 0-15M12 8.500v4.500M12 15.800v.100'
};
const ic = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;

/* ---- 存在這支手機的資料（沿用第一版的鍵名，舊登記讀得到） ---- */
const K = { trips: 'jpinfo_trips_v1', favs: 'jpinfo_favs_v1', mine: 'jpinfo_mine_v1', me: 'jpinfo_me_v1', plan: 'jpinfo_plan_v1', planst: 'jpinfo_planst_v1', bell: 'jpinfo_bell_v1' }, mem = {};
const load = k => { try { const v = JSON.parse(localStorage.getItem(K[k])); return Array.isArray(v) ? v : mem[k] || []; } catch { return mem[k] || []; } };
const loadO = k => { try { const v = JSON.parse(localStorage.getItem(K[k])); return v && typeof v === 'object' && !Array.isArray(v) ? v : mem[k] || null; } catch { return mem[k] || null; } };
const save = (k, v) => { mem[k] = v; try { localStorage.setItem(K[k], JSON.stringify(v)); } catch { toast('這支手機沒辦法保存，關掉頁面就會不見'); } };

/* ---- 共用名單。config.js 沒填就是試看版，登記只存這支手機 ---- */
const CF = window.JPCFG || null, V2 = !!CF?.v2, net = { list: null, at: 0, bad: false, busy: null };
const ERR = { note: '請寫 5 到 1000 個字，聯絡方式 100 個字以內。', push: '這個瀏覽器不能開通知。', consent: '要先勾選同意，才能送出。', nick: '暱稱要 1 到 20 個字。', area: '地區太長了，30 個字以內。', link: '暱稱和地區不能放網址、電話或 LINE。', cities: '請選至少一個城市。', date: '日期不對，請再看一次。行程最長 400 天，長住請勾「長住日本」。', chat: '請選可不可以聊。', will: '請選願不願意幫買。', kinds: '幫買類型不對，請重選。', line: 'LINE ID 太長了，40 個字以內。', slow: '送出太多次了，請過一小時再試。', busy: '今天登記的人太多，請明天再試。', owner: '這筆登記找不到了，可能已經刪除。', official: '暱稱不能用站長、客服、官方這類字。', key: '登入過期了，請再登入一次。', banned: '這個帳號已被停用。', trips: '最多同時登記 5 趟，請先刪掉舊的。', body: '訊息要 1 到 500 個字。', gone: '對方已經離開，不能傳訊息了。', blocked: '現在不能傳訊息給這個人。', fast: '傳太快了，等一下再傳。', nochat: '對方沒有開放聊天。', many: '今天已經找了 10 個新的人，明天再找其他人。', waitreply: '對方還沒回，先等他回覆再傳。', reason: '請選原因。', plan: '行程內容太多，存不下了，請刪掉一些。', admin: '這一頁只有站長看得到。', login: '登入沒有成功，請再試一次。', expired: '登入過期了，請再登入一次。', linked: '這個 Google 或 LINE 已經綁在別的帳號，或你已經綁過了。', real: '要先留真實姓名和手機。', rname: '姓名要 2 到 40 個字，不能有數字。', rphone: '手機號碼不對。台灣寫 09 開頭 10 碼，國外前面加 + 和國碼。', rused: '這支手機已經有別的帳號在用。', rlock: '有進行中的約定單，完成後才能改資料。', talkfirst: '對方回過你訊息後，才能開約定單。', deal: '這張約定單不能這樣改，請重新整理再看。', dealday: '日期已經過了，請重新開一張。', deals: '等回覆的約定單太多了，先收回幾張。', flaked: '你有兩次跑單紀錄，不能再約。有誤會請傳訊息給站長。', noreview: '交貨完成後 60 天內才能評價。', stars: '請選 1 到 5 顆星，留言 200 個字以內。', revlink: '評價不能放網址、電話或 LINE。', reviewed: '這張約定單你已經評過了。', want: '內容不對，請再看一次。', wantban: '藥品、菸酒、肉製品這類不能貼，帶回台灣會有問題。', wants: '最多同時貼 10 則，先收掉幾則。', notyet: '約好的日子還沒過，隔天才能回報。', opendeal: '還有進行中的約定單，處理完才能刪帳號。' };
async function rpc(fn, body) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(`${CF.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: CF.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), signal: c.signal }), j = await r.json().catch(() => null);
    if (!r.ok) { const code = /^jpi:(\w+)/.exec(j?.message || '')?.[1]; throw Object.assign(new Error(ERR[code] || '現在連不上，請等一下再試。'), { code }); }
    if (/^jpi_(send|report|deal_new|deal_act|contact)$/.test(fn)) fetch(CF.url + '/functions/v1/jpi-push', { method: 'POST', keepalive: true, headers: { apikey: CF.key, 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
    return j;
  } catch (e) { throw e.code !== undefined && ERR[e.code] ? e : Object.assign(new Error('現在連不上，請等一下再試。'), { code: '' }); } finally { clearTimeout(t); }
}
const pull = force => { if (!CF || (!force && Date.now() - net.at < (net.bad ? 20000 : 60000))) return Promise.resolve(); return net.busy ??= rpc(V2 ? 'jpi_people' : 'jpi_list').then(l => { net.list = Array.isArray(l) ? l : []; net.at = Date.now(); net.bad = false; }, () => { net.bad = true; net.at = Date.now(); }).then(() => { net.busy = null; if (/^(home|people)$/.test(cur)) redraw(); }); };
const A = window.JPA = { SEG3: [['people', '誰在日本'], ['wants', '需求牆'], ['msg', '我的訊息']], me: loadO('me'), blocks: [], unread: 0, reports: 0 };
const own = id => V2 ? (A.me && (net.list || []).find(t => t.id === id && t.uid === A.me.id)) || null : load('mine').find(m => m.id === id);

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
const RT = () => D.rate && gap(D.rate.at, today()) <= 20 ? D.rate : null, twd = y => { const r = RT(); return r ? `約台幣 ${Math.round(y * r.v).toLocaleString('en-US')} 元` : ''; };
const item = i => i.lite ? `<a class="gl" href="#${i.id.replace('i-', 'item-')}"><span><b>${T2(i.name)}</b><small>${esc(i.sec || i.brand)}</small></span><span class="yen">${i.price.toLocaleString('en-US')}<small> 日圓</small>${RT() ? `<i>${twd(i.price).replace('約台幣 ', '約 ').replace(' 元', ' 元')}</i>` : ''}</span></a>` : `<a href="#${i.id.replace('i-', 'item-')}">${gpic(i)}<span>${esc(i.brand)}</span><h3>${T2(i.name)}</h3><p class="yen">${i.price.toLocaleString('en-US')}<small> 日圓</small></p>${RT() ? `<p class="twd">${twd(i.price)}</p>` : ''}${i.frm && i.frm > today() ? `<div class="tg soon">${md(i.frm)} 開賣</div>` : ''}</a>`;
const toPlan = (k, id) => `<button type="button" class="btn s" data-toplan="${k}" data-v="${esc(id)}">${ic('plan')}排進行程</button>`;
const shop = (p, open) => `<details class="sp" id="shop-${p.id}"${open === true ? ' open' : ''}><summary><span class="si">${ic('shop')}</span><span class="sm"><b>${esc(p.name)}</b><span class="tgs"><span class="tg of">${esc(p.cat)}</span><span class="tg">${esc(p.district)}</span></span></span>${ic('down')}</summary><div class="sb"><p class="note" lang="ja">${esc(p.ja)}</p><dl><dt>位置</dt><dd>${esc(p.addr).replace(/(\d)-(?=\d)/g, '$1\u2011')}</dd><dt>平常</dt><dd>${esc(p.hours)}</dd>${p.newyear ? `<dt>新年</dt><dd class="ny">${esc(p.newyear)}</dd>` : ''}<dt>提醒</dt><dd>${esc(p.tip)}</dd></dl>${tmp(p)}<details class="md"><summary>${ic('map')}<b>在這裡看地圖</b>${ic('down')}</summary><div class="mp" data-mq="${esc(p.ja + ' ' + p.district)}"></div></details><div class="act">${toPlan('shop', p.id)}<a class="btn s" href="${esc(p.map)}" target="_blank" rel="noopener">${ic('map')}看地圖</a></div><div class="lk">${p.src.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('')}</div><p class="note">查證日 ${md(p.checked)}</p></div></details>`;
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const src = x => { const PV = window.JPPV || {}, pv = x.src.filter(s => PV[s.url]).slice(0, 2), rest = x.src.filter(s => !pv.includes(s));
  return `<section class="src"><h2>來源</h2>${pv.map((s, i) => `<a class="pvc${i ? ' sm' : ''}" href="${esc(s.url)}" target="_blank" rel="noopener"><img src="${esc(PV[s.url])}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('.pvc').classList.add('noi');this.remove()"><span><small><i class="tg ${KC[s.kind] || 'md'}">${esc(s.kind)}</i>${esc(host(s.url))}</small><b>${esc(s.name)}</b></span></a>`).join('')}${rest.length ? `<ul>${rest.map(s => `<li><span class="tg ${KC[s.kind] || 'md'}">${esc(s.kind)}</span><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join('')}</ul>` : ''}<p class="note">${pv.length ? '圖片由來源網站提供，點圖到原頁。' : ''}查證日 ${x.checked.replace(/-/g, '/')}${official(x) ? '' : '。沒有官方來源，請自己再確認一次'}</p></section>`; };
const tmp = x => x.tmp && x.tmp.until >= today() ? `<p class="warn">${esc(x.tmp.text)}</p>` : '';
const stale = x => gap(x.checked, today()) > 7 ? '<p class="warn">這則超過一週沒重查，去之前請再確認。</p>' : '';
const hd = (t, h, l) => `<div class="hd"><h2>${T2(t)}</h2>${h ? `<a href="${h}">${l}</a>` : ''}</div>`;
const chip = (t, on, a) => `<button type="button" class="cp" aria-pressed="${on}" ${a}>${esc(t)}</button>`;
const faved = id => load('favs').includes(id);
const favBtn = id => `<button type="button" class="btn s" data-fav="${id}" aria-pressed="${faved(id)}">${ic('heart')}<span>${faved(id) ? '已收藏' : '收藏'}</span></button>`;
let tt, back = null; const toast = (t, fn) => { const e = $('#toast'), dg = $('dialog[open]'); (dg || document.body).append(e); e.textContent = t; back = fn || null; if (fn) e.insertAdjacentHTML('beforeend', '<button type="button" data-undo="1">復原</button>'); e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => { e.className = ''; back = null; }, fn ? 8000 : 2600); };
/* 打到一半的字先留在這支手機，送出後清掉 */
const DR = { all() { try { return JSON.parse(localStorage.jpinfo_draft) || {}; } catch { return {}; } }, get(k) { return this.all()[k] || ''; }, set(k, v) { const o = this.all(); if (v) o[k] = v; else delete o[k]; try { localStorage.jpinfo_draft = JSON.stringify(o); } catch {} } };
const byId = (l, id) => l.find(x => x.id === id);
const order = l => { const T = today(), w = x => !x.frm && !x.to ? 2 : x.frm > T ? 1 : x.to ? 0 : 2; return [...l].sort((a, b) => w(a) - w(b) || (w(a) === 1 ? (a.frm < b.frm ? -1 : 1) : w(a) === 0 ? (a.to < b.to ? -1 : 1) : 0)); };

/* ---- 誰在日本 ---- */
const KINDS = ['迪士尼', '吉伊卡哇', '寶可夢', '其他'], CITY = ['東京', '大阪', '京都', '橫濱', '名古屋', '福岡', '北海道', '沖繩', '其他'];
// 舊資料只有 city、will；補成新欄位再用，不改原本存的內容
const norm = t => ({ ...t, cities: t.cities?.length ? t.cities : [t.city || '其他'], chat: t.chat ?? (t.will === '只交流' ? true : null), buy: t.will === '願意' || t.will === '看情況', kinds: (t.kinds || []).filter(k => KINDS.includes(k)) });
const trips = () => (CF ? net.list || [] : load('trips')).map(norm).filter(t => t.end >= today() && !A.blocks.includes(t.uid)).sort((a, b) => a.start < b.start ? -1 : 1);
const uniq = l => new Set(l.map(t => t.nick)).size;
const stat = () => { const T = today(), all = trips(), here = all.filter(t => t.start <= T), soon = all.filter(t => t.start > T && t.start <= plus(T, 30)), act = [...here, ...soon]; return { all, act, here: uniq(here), soon: uniq(soon), chat: uniq(act.filter(t => t.chat)), buy: uniq(act.filter(t => t.buy)) }; };
const wait = () => CF && !net.list;
const nums = s => `<div class="nums">${[['現在在日本', s.here], ['30 天內會去', s.soon], ['可以聊', s.chat], ['願意幫買', s.buy]].map(a => `<div><b>${wait() ? '－' : a[1]}<small>人</small></b><span>${a[0]}</span></div>`).join('')}</div>`;
const empty = s => !s.here && !s.soon && !s.chat && !s.buy && (!wait() || net.bad);
const invite = () => `<div class="inv"><b>名單剛開始，來當前幾個</b><ul><li>${ic('plan')}<span>寫下哪幾天在日本</span></li><li>${ic('msg')}<span>${V2 ? '同一段時間在日本的人，可以直接傳訊息' : '站內聊天準備中，開放後就能互相傳訊息'}</span></li><li>${ic('goods')}<span>想幫人買東西，也可以先寫上去</span></li></ul></div>`;
const LOCAL = CF ? '名單是大家自己填的，本站沒有查證身分。見面、付款前請自己多確認。' : '試用版：登記只存在這支手機，別人和站長都還看不到。接上共用資料庫後才會彼此看到。';
const AV = ['#1f56b5', '#d8432a', '#17805a', '#7a4bb8', '#b0680a', '#0f7f8c'];
const person = t => {
  const here = t.start <= today(), n = [...t.nick].reduce((a, c) => a + c.charCodeAt(0), 0);
  return `<article class="pe"><span class="av" style="background:${AV[n % AV.length]}" aria-hidden="true">${esc([...t.nick][0])}</span><div><h3>${esc(t.nick)}${t.admin ? ' <span class="tg hot">站長</span>' : ''}${CF && own(t.id) ? ' <span class="tg soon">我的登記</span>' : ''}</h3><p class="wh">${esc(t.cities.join('、'))}${t.area ? `<span class="note">　${esc(t.area)}</span>` : ''}</p><p class="note">${t.stay ? '長住日本' : `${md(t.start)} 到 ${md(t.end)}`}</p>
<div class="tgs"><span class="tg ${here ? 'hot' : 'soon'}">${here ? '現在在日本' : '即將出發'}</span>${t.chat ? '<span class="tg of">可以聊</span>' : ''}${t.buy ? `<span class="tg on">${t.will === '看情況' ? '幫買看情況' : '願意幫買'}</span>` : ''}${A.chips?.(t.score, t.uid) || ''}</div>
${t.buy && t.kinds.length ? `<p class="note" style="margin-top:7px">可以幫買：${esc(t.kinds.join('、'))}</p>` : ''}
${!CF || own(t.id) ? `<div class="act"><button type="button" class="btn s" data-edit="${esc(t.id)}">修改</button><button type="button" class="btn s" data-del="${esc(t.id)}">刪除</button></div>` : V2 && t.chat && t.uid ? `<div class="act"><button type="button" class="btn s go" data-chat="${esc(t.uid)}">${ic('msg')}傳訊息</button></div>` : ''}</div></article>`;
};

/* ---- 畫面 ---- */
const st = { q: '', scope: '全部', sec: 'jp', city: '全部', form: null, n: {}, grp: 'on', f: { info: { topic: '全部', area: '全部' }, goods: { cat: '全部', brand: '全部', sort: '最近上架' }, shops: { cat: '全部', dist: '全部' } }, fav: { info: 0, goods: 0 } };
const MUST = ['taxfree', 'powerbank', 'twcustoms', 'twmeat'];
const V = {
  home() {
    pull();
    const T = today(), live = D.infos.filter(x => !ended(x) && !MUST.includes(x.id)), now = order(live.filter(x => x.to)), top = byId(live, 'hatsumode') || now[0] || live[0];
    const alert = live.filter(x => x.alert).sort((a, b) => a.checked < b.checked ? 1 : -1).slice(0, 3), fresh = live.filter(x => x.added && x.added >= plus(T, -3)).sort((a, b) => a.added < b.added ? 1 : -1);
    const rest = fresh.concat(['illumi', 'k-chiipoke', 'nyetrain', 'junji', 'tdrny', 'chiipop', 'gransta'].map(i => byId(live, i)).filter(Boolean)).concat(now).filter((x, i, a) => x !== top && !alert.includes(x) && a.indexOf(x) === i).slice(0, 2);
    const ev = {}; const add = (d, t, h) => { if (d > T && d <= plus(T, 45)) (ev[d] ??= []).push([t, h]); };
    D.infos.forEach(x => x.frm && !['hatsuuri', 'toyosu', 'takashimaya', 'nyetrain', 'tds25', 'shibuya', 'pikachu', 'k-snow', 'k-bigsight', 'k-akafuku', 'd-cosmetokyo'].includes(x.id) && add(x.frm, x.title.replace(/，?\s*1\/22 開賣$/, '').replace(/ 1\/4 起全館關閉.*/, ' 全館關閉'), '#info-' + x.id));
    add('2026-12-31', '跨年夜 JR 通宵', '#info-nyetrain'); add('2027-01-01', '原宿 @cosme TOKYO 10 點開', '#info-d-cosmetokyo'); add('2027-01-02', '伊勢丹、三越等百貨開賣', '#info-hatsuuri'); add('2027-01-05', '豐洲市場新年開市', '#info-toyosu'); add('2027-01-12', '迪士尼海洋 25 週年最後一波商品', '#info-tds25');
    const HT = [['new', '最新'], ['must', '行前必看'], ['goods', '新品'], ['talk', '在聊'], ['days', '日程']], hk = HT.some(b => b[0] === st.home) ? st.home : 'new';
    const days = Object.keys(ev).sort().slice(0, 5), s = stat(), g = ['i-cafepouch', 'i-sheep', 'i-tote', 'i-tdstumbler', 'i-candy', 'i-purse', 'i-tumbler7', 'i-keychain'].map(i => byId(D.items, i));
    return `<section class="hero"><img class="hi" src="img/hero.jpg" alt=""><div><h1>東京旅遊<br>購物情報</h1><p>${T2(V2 ? '看最新情報、排自己的行程，也能找同時在日本的人聊。' : '每天更新，每則都附來源。還能排自己的行程。')}</p><a class="hs" href="#find">${ic('find')}找活動、店家、商品</a></div><div class="go"><a class="btn" href="#plan">排我的行程</a><a class="btn w" href="#people">${V2 ? '找人交流' : '誰在日本'}</a></div></section>
<section class="quick" aria-label="分類入口">${[['info', 'info', '東京情報', D.infos.filter(x => !ended(x)).length + ' 則'], ['talk', 'talk', '大家在聊', TK.items.filter(x => !ended(x)).length + ' 則'], ['goods', 'goods', '商品', D.items.length + ' 樣'], ['shops', 'shop', '店家', D.places.length + ' 間'], ['plan', 'plan', '我的行程', A.planLine?.() || '排日程'], ['coupon', 'coupon', '優惠券', (A.couponN?.() || '') + ' 張']].map(q => `<a href="#${q[0]}">${ic(q[1])}<b>${q[2]}</b><small>${esc(q[3])}</small></a>`).join('')}</section>
${alert.length ? `<section class="band alert"><h2>出門前先注意</h2>${alert.map(x => `<a href="#info-${x.id}">${ic('warn')}<span><b>${T2(x.title)}</b><small>${md(x.checked)} 查證，會再變動</small></span></a>`).join('')}</section>` : ''}
<section class="band hm"><div class="seg s5 hsw">${HT.map(b => `<button type="button" data-home="${b[0]}" aria-pressed="${b[0] === hk}">${b[1]}</button>`).join('')}</div>${{
  new: () => `<div class="top2"><a class="lead" href="#info-${top.id}"><span class="pic">${Art.cover(top.art)}</span><div>${tags(top, 1)}<h3>${T2(top.title)}</h3><p>${esc(top.lead)}</p></div></a><div class="cards">${rest.map(card).join('')}</div></div><a class="btn w more" href="#info">看全部情報</a>`,
  must: () => `<div class="must">${MUST.map(i => byId(D.infos, i)).map(x => `<a href="#info-${x.id}"><span class="pic">${Art.cover(x.art)}</span><b>${T2({ taxfree: '退稅改成先付再退', powerbank: '行動電源上限變小', twcustoms: '回台免稅額 35,000 元', twmeat: '肉類不能帶回台灣' }[x.id])}</b></a>`).join('')}</div><a class="btn w more" href="#coupon">看優惠券</a>`,
  goods: () => `<div class="goods">${g.slice(0, 4).map(item).join('')}</div><p class="note" style="margin-top:14px">日圓含稅價。現場有沒有貨，目前都還不知道。${D.items.some(i => i.img) ? '' : '圖是示意插圖，不是商品照。'}</p><a class="btn w more" href="#goods">看全部商品</a>`,
  talk: () => `<div class="two">${[['jp', '日本人'], ['tw', '台灣人']].map(k => `<div class="tk ${k[0]}"><h2>${k[1]}</h2><div class="cards one">${hotTalk(k[0]).slice(0, 1).map(card).join('') || '<p class="note">新話題整理中</p>'}</div></div>`).join('')}</div><a class="btn w more" href="#talk">看全部話題</a>`,
  days: () => days.length ? `<ol class="days">${days.map(d => `<li><time datetime="${d}">${md(d)}<small>星期${wd(d)}</small></time><div>${ev[d].slice(0, 4).map(e => `<a href="${e[1]}">${T2(e[0])}</a>`).join('')}</div></li>`).join('')}</ol>` : '<p class="note">接下來 45 天還沒有整理到的日子。</p>',
}[hk]()}</section>
${empty(s) ? '' : `<section class="band ppl">${hd('誰在日本', '#people', '看名單')}${empty(s) ? invite() + '<div style="height:18px"></div>' : `${nums(s)}<p class="note">${LOCAL}</p>`}<a class="btn w" href="#join">登記我在日本的日子</a></section>`}`;
  },
  info() {
    const f = st.f.info, l = D.infos.filter(x => FL.info.topic.ok(x, f.topic) && FL.info.area.ok(x, f.area) && (!st.fav.info || faved(x.id))), T = today(), live = l.filter(x => !ended(x)), always = x => !x.to && !(x.frm > T);
    const G = [['on', '進行中', live.filter(x => x.to && !(x.frm > T))], ['soon', '快開始', live.filter(x => x.frm > T)], ['must', '行前必看', live.filter(always)]], off = l.filter(ended);
    const g = G.find(a => a[0] === st.grp && a[2].length) || G.find(a => a[2].length) || G[0];
    return `<div class="ph"><img class="cv" src="img/c_info.jpg" alt=""><h1>東京情報</h1><p>每則都有來源和查證日。最近更新 ${md(D.built)}。</p>${seg('info', [['info', '東京情報'], ['talk', '大家在聊']])}</div><div class="body">${fbar('info')}${live.length ? `<div class="grp">${G.map(a => `<button type="button" data-grp="${a[0]}" aria-pressed="${a === g}"${a[2].length ? '' : ' disabled'}><b>${a[2].length}</b>${a[1]}</button>`).join('')}</div>${pager('info-' + g[0], order(g[2]), 6, card, 'cards', '則')}` : `<div class="none"><b>${st.fav.info ? '收藏裡沒有符合的情報' : '這個條件沒有情報'}</b><p>${st.fav.info ? '打開情報，按「收藏」就會放在這裡。' : '換一個分類或地區再看看。'}</p><button type="button" class="btn s" data-clear="info">清掉條件</button></div>`}${off.length ? `<details class="old"><summary>已結束 ${off.length} 則</summary><div class="cards">${off.map(card).join('')}</div></details>` : ''}</div>`;
  },
  talk() {
    const l = secList(st.sec), on = l.filter(x => !ended(x)), off = l.filter(ended);
    return `<div class="ph"><img class="cv" src="img/c_talk.jpg" alt=""><h1>大家在聊</h1><p>日本人和台灣人最近在聊什麼。</p>${seg('talk', [['info', '東京情報'], ['talk', '大家在聊']])}</div><div class="body"><div class="fbar"><button type="button" class="fb on" data-sheet="talk.sec"><small>看哪一類</small><b>${SEC.find(s => s[0] === st.sec)[1]}</b>${ic('down')}</button></div>${st.sec === 'app' ? `<div class="two" style="margin-bottom:26px">${['jp', 'tw'].map(barBox).join('')}</div><p class="warn">兩份調查的問法不同：日本問「有沒有在用」，台灣問「最常用哪一個」，所以不能直接比大小。</p>` : ''}${st.sec === 'drug' ? '<p class="note" style="margin-bottom:16px">這裡只整理消息，不賣也不代買藥妝。</p>' : ''}${on.length ? pager('talk-' + st.sec, on, 6, card, 'cards', '則') : '<div class="none"><b>新話題整理中</b><p>舊的已經收起來，查到新的再放上來。</p></div>'}${off.length ? `<details class="old"><summary>之前聊過的 ${off.length} 則</summary><div class="cards">${off.map(card).join('')}</div></details>` : ''}<p class="note" style="margin-top:22px">更新日 ${esc(TK.updated.replace(/-/g, '/'))}。社群貼文本身多半讀不到，內容依新聞和整理站的報導。</p></div>`;
  },
  find() {
    const row = (t, l) => `<h2 class="area">${t}</h2><div class="dir">${l.map(a => `<button type="button" data-jump="${esc(a[0])}" data-v="${esc(a[1])}"><span>${esc(a[2] || a[1])}</span><small>${a[3]}</small></button>`).join('')}</div>`, cnt = (k, f) => FL[k][f].opts().filter(o => o[0] !== '全部').map(o => [`${k}.${f}`, o[0], '', o[1]]);
    return `<div class="ph"><h1>找東西</h1><label class="find">${ic('find')}<input type="text" id="q" placeholder="例：吉伊卡哇、退稅、新宿" aria-label="搜尋" autocomplete="off" enterkeyhint="search" value="${esc(st.q)}"></label></div><div class="body"><div id="res"></div><div id="dir"${st.q.trim() ? ' hidden' : ''}>${row('情報分類', cnt('info', 'topic'))}${row('商品分類', cnt('goods', 'cat'))}${row('店家分類', cnt('shops', 'cat'))}${row('店家在哪一區', cnt('shops', 'dist'))}${row('大家在聊', SEC.map(s => ['talk.sec', s[0], s[1], secList(s[0]).filter(x => !ended(x)).length]))}</div></div>`;
  },
  privacy() {
    const s = (t, l) => `<section class="doc"><h2>${t}</h2>${l.map(x => `<p>${x}</p>`).join('')}</section>`;
    return `<div class="ph"><h1>隱私說明</h1><p>我們收什麼、用在哪裡、怎麼刪。<span style="white-space:nowrap">更新日 2027/1/2。</span></p></div><div class="body">${V2 ? s('登入時', ['用 Google 登入，會收到你的帳號編號、顯示名稱和信箱。用 LINE 登入，會收到帳號編號和顯示名稱。我們拿不到你的密碼，也看不到你的聯絡人和對話。', '名稱和信箱只有站長看得到，用來處理糾紛。大家看到的是你自己取的暱稱。']) + s('姓名和手機', ['只有要幫買或請人買的人才需要填。', '只有站長看得到，只在處理跑單和糾紛時使用，不會給對方，也不會拿去行銷。']) + s('訊息和約定單', ['訊息只有你和對方看得到，保留 180 天。有人檢舉時，站長會看到那兩個人最近的 30 則對話。', '約定單、完成次數和評價會留著，讓大家知道對方可不可靠。']) + s('需求牆', ['你貼的東西、數量、預算、日期、怎麼拿和暱稱是公開的，任何人都看得到。', '過了日期或你自己收掉後就不再顯示。']) : ''}${s('登記在日本的日子', ['暱稱、城市、地區、日期、可不可以聊和願不願意幫買是公開的，任何人都看得到。', V2 ? '行程結束後就不再顯示。' : 'LINE ID 可以不填，填了只有站長看得到。行程結束後就不再顯示。'])}${s('聯絡站長和手機通知', ['你寫給站長的內容和聯絡方式只有站長看得到，保留 180 天。', ...(V2 ? ['開了手機通知，我們會存這支手機的通知代碼，經過 Google、Apple、Mozilla 或微軟送出。通知裡不寫訊息內容，關掉就刪除。'] : [])])}${s('我的行程', ['機票、住宿和開銷紀錄也一樣只存在你的手機。用連結分享行程時，這些不會帶出去。', '拍收據抓金額是在你的手機上辨識，照片不會傳給我們，也不會存起來。', V2 ? '沒登入時只存在你的手機。登入後會備份到你的帳號，換手機才看得到。別人看不到。' : '只存在你自己的手機，我們看不到。清掉瀏覽器資料就會不見。', '用連結分享行程時，內容就寫在那串連結裡，不會存到我們這邊。拿到連結的人都看得到，沒辦法收回。'])}${s('優惠券', ['按「用我現在的位置找」時，瀏覽器會問你要不要給位置。位置只在你的手機上拿來比對離哪一區最近，不會傳給我們，也不會存起來。', '按「打開優惠券」會連到發券的網站，之後的事由那個網站處理。']) + s('會經過別的公司', ['網站放在 GitHub，資料存在 Supabase，字型來自 Google，地圖來自 OpenStreetMap。打開網站或地圖時，這些公司會收到你的網路位址。', '按「用名稱找位置」時，地點名稱會送到 OpenStreetMap 查。', '為了擋洗版，送出資料時會把網路位址轉成認不出來的代碼，一天內刪掉。', '本站沒有放廣告，也不會記錄你是誰、逛了什麼。', '我們會數每天大約幾個人來、每一頁被看幾次、從哪個平台來，只有次數，分不出是哪個人。', '有些情報頁會顯示官方在 X 發的貼文。那一塊由 X 載入，X 會知道有人從這個網站看了那則貼文。', '店家點開會顯示 Google 地圖。那一塊由 Google 載入，Google 會知道有人從這個網站看了那間店的地圖。', '從推廣連結點進來時，會多記「這個推廣代號今天帶來幾個人」，一樣分不出是誰。'])}${s('查看、修改、刪除', [V2 ? '到「我的帳號」可以改暱稱、姓名和手機，也可以刪除帳號。刪除後，登記、訊息、行程備份、姓名和手機會一起刪掉。你寫過的評價會留著，名字改成「已刪除」。' : '到「誰在日本」找到自己的登記，按「刪除」就會刪掉。要用當初登記的那支手機。', ...(V2 ? ['站長確認過的跑單次數會保留，避免重新註冊就歸零。'] : []), '其他問題請到<a href="#contact">聯絡站長</a>。'])}</div>`;
  },
  contact() { return `<div class="ph"><h1>聯絡站長</h1><p>內容寫錯、想刪登記、遇到問題，都可以寫在這裡。</p></div><div class="body"><form id="cf" data-f="contact" style="max-width:620px"><div class="fd"><label for="nB">想說什麼</label><textarea id="nB" rows="6" maxlength="1000" placeholder="例：某間店的營業時間寫錯了">${esc(DR.get('nB'))}</textarea></div><div class="fd"><label for="nR">怎麼回覆你<small>可不填</small></label><input type="text" id="nR" maxlength="100" autocomplete="off" placeholder="信箱或 LINE ID" value="${esc(DR.get('nR'))}"></div><p class="note">只有站長看得到，180 天後自動刪掉。不要寫密碼、證件或卡號。被詐騙請先撥 165。</p><p class="msg" role="alert"></p><button class="btn" type="submit">送出</button></form></div>`; },
  rules() {
    const s = (t, l) => `<section class="doc"><h2>${t}</h2><ul class="pts">${l.map(x => `<li>${x}</li>`).join('')}</ul></section>`;
    return `<div class="ph"><h1>使用規則</h1><p>用這個網站前，請先看過。</p></div><div class="body">${s('這個網站做什麼', ['整理東京的旅遊和購物情報，讓同時在日本的人互相交流。', '本站不收款、不賣東西、不經手商品，也不保證交易會成功。', '名單和幫買意願都是本人自己填的，本站沒有查證身分。'])}${s('保護自己', ['先不要付款，也不要給別人證件、卡號、密碼、住址。', '見面約在白天、人多的公共場所。', '18 歲以下請先跟家長說，不要自己跟網友見面。', '東西的價格、數量和怎麼付款，買之前先講清楚。'])}${s('不可以做的事', ['詐騙、騷擾、罵人、假冒別人、洗廣告。', '請人代買或代帶藥品、菸酒、仿冒品，或其他違法、禁止帶進台灣的東西。', '幫陌生人帶密封、不知道裡面是什麼的包裹。', '在暱稱、地區或評價裡放電話、LINE 和網址。'])}${V2 ? s('約定單和跑單', ['雙方都按同意才算約好。', '交貨前三天內才取消，會記「臨時取消」。', '約好的日子過了，對方沒出現也沒說，隔天起可以回報跑單。站長會看約定單並聽雙方說法，確認後才公開次數。', '跑單兩次就不能再約。覺得判錯了，可以傳訊息給站長，判錯會改回來。']) + s('評價', ['約定單完成後 60 天內可以評，一張單評一次。', '罵人、放個資或跟交易無關的評價，站長會隱藏。', '站長改過的評價會標示「站長修改過」。']) : ''}${s('情報內容', ['依公開來源整理，有 AI 協助摘要，每則都附來源和查證日。', '日期、價格和貨量會變，出發前請點來源再確認。', '免稅、入境、能不能帶回台灣，以政府公告為準。', '藥妝只整理消息，不是醫療建議。'])}${s('違反的話', ['站長可以隱藏登記或停用帳號。遇到詐騙，請保留對話並撥 165 反詐騙專線。'])}</div>`;
  },
  stats() { return `<div class="ph"><h1>網站人數</h1><p>只有次數，不記是誰。打開過這頁的手機不會算進去。</p></div><div class="body"><div id="sts">${stHtml()}</div></div>`; },
  goods() { return shopPage('goods'); },
  shops() { return shopPage('shops'); },
  people() {
    pull();
    const s = stat(), cs = CITY.filter(c => s.all.some(t => t.cities.includes(c)));
    if (st.city !== '全部' && !cs.includes(st.city)) st.city = '全部';
    const cnt = cs.map(c => [c, uniq(s.act.filter(t => t.cities.includes(c)))]).filter(c => c[1]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...cnt.map(c => c[1]));
    return `<div class="ph lt"><img class="cv" src="img/c_people.jpg" alt=""><h1>誰在日本</h1><p>暱稱、城市和日期，由本人自己填。</p>${V2 ? seg('people', A.SEG3) : ''}<div style="margin-top:18px">${empty(s) ? invite() : nums(s) + '<p class="note" style="margin-top:12px">可以聊、願意幫買，只算現在在日本和 30 天內會去的人。願意幫買是本人自填，沒有驗證。</p>'}</div><p class="warn">${LOCAL}</p></div>
<div class="body">${cnt.length ? `<h2 class="area">各城市人數</h2><div class="bars">${cnt.map(c => `<div><span>${esc(c[0])}</span><i><u style="width:${c[1] / mx * 100}%"></u></i><span>${c[1]} 人</span></div>`).join('')}</div><p class="note" style="margin-top:8px">去兩個城市的人，兩邊都會算到。</p>` : ''}
${s.all.length ? `<div class="act" style="margin-top:26px"><a class="btn red" href="#join">登記行程</a></div><h2 class="area" style="margin-top:28px">名單</h2><div class="fbar" style="margin:0 0 16px"><button type="button" class="fb${st.city === '全部' ? '' : ' on'}" data-sheet="people.city"><small>城市</small><b>${esc(st.city)}</b>${ic('down')}</button></div>${pager('per-' + st.city, s.all.filter(t => st.city === '全部' || t.cities.includes(st.city)), 10, person, 'per', '人')}` : wait() ? `<div class="none"><b>${net.bad ? '現在讀不到名單' : '名單讀取中'}</b>${net.bad ? '<p>可能是網路不穩，等一下再試。</p><button type="button" class="btn" data-retry="1">再讀一次</button>' : ''}</div>` : `<div class="none"><b>還沒有人登記</b><p>填暱稱、城市和日期就可以。</p><a class="btn" href="#join">登記行程</a></div>`}</div>`;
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
${V2 ? '' : `<div class="step"><h2>怎麼聯絡你</h2><div class="fd"><label for="jLine">LINE ID<small>可不填</small></label><input type="text" id="jLine" maxlength="40" autocomplete="off" value="${esc(f.line)}"></div><p class="note">${CF ? '不會出現在名單上，只有站長看得到，需要聯絡你時才用。' : '不會出現在名單上，目前只存在這支手機。'}</p></div>`}
<div class="step"><h2>確認後送出</h2><p class="priv">${CF ? `名單是公開的，任何人都看得到你的暱稱、城市、地區、日期，和可不可以聊、願不願意幫買。${V2 ? '選「可以聊」的話，其他人可以在站內傳訊息給你。願意幫買要先留姓名和手機，只有站長看得到。' : 'LINE ID 不會公開。'}行程結束後就不再顯示。` : '名單會顯示你的暱稱、城市、地區、日期，和可不可以聊、願不願意幫買。' + LOCAL}</p><p class="note">送出代表你看過<a href="#rules">使用規則</a>和<a href="#privacy">隱私說明</a>。</p><label class="ck"><input type="checkbox" id="jOk"${f.ok ? ' checked' : ''}><span>我同意在這個網站${CF ? '公開' : ''}顯示以上資料，之後可以${V2 ? '登入後' : CF ? '用這支手機' : '自己'}修改或刪除。</span></label><p class="msg" id="jMsg" role="alert"></p><button class="btn red" type="submit" id="jSend">${f.id ? '儲存修改' : '送出登記'}</button></div></form></div>`;
  }
};
const SEC = [['jp', '日本人在聊'], ['tw', '台灣人在聊'], ['app', '用什麼軟體'], ['tokyo', '東京'], ['drug', '藥妝']];
const secList = s => ALL.filter(x => x.sec === s).sort((a, b) => (b.hot ? 1 : 0) - (a.hot ? 1 : 0));
const hotTalk = s => secList(s).filter(x => !ended(x));
const barBox = k => { const b = TK.bars[k]; return `<a class="tk ${k} bb" href="#info-${b.id}"><h2>${b.title}</h2><p class="note">${esc(b.note)}</p><div class="bars">${b.rows.map(r => `<div><span>${esc(r[0])}</span><i><u style="width:${r[1] / b.max * 100}%"></u></i><span>${Math.round(r[1] * 10) / 10}%</span></div>`).join('')}</div></a>`; };
/* ---- 篩選：一顆按鈕打開一張清單，分類再多也不會擠 ---- */
const spot = x => x.area.split('／').pop(), tally = (l, f) => { const m = new Map(); l.forEach(x => m.set(f(x), (m.get(f(x)) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1]); };
const SORT = ['最近上架', '價格低到高', '價格高到低'];
const FL = {
  info: { topic: { t: '分類', ok: (x, v) => v === '全部' || (v === '幫買也用得到' ? x.buyer : x.topic === v), opts: () => { const l = D.infos.filter(x => !ended(x) && FL.info.area.ok(x, st.f.info.area)); return [['全部', l.length], ...tally(l, x => x.topic), ['幫買也用得到', l.filter(x => x.buyer).length]]; } }, area: { t: '地區', ok: (x, v) => v === '全部' || spot(x) === v, opts: () => { const l = D.infos.filter(x => !ended(x) && FL.info.topic.ok(x, st.f.info.topic)); return [['全部', l.length], ...tally(l, spot)]; } } },
  goods: { cat: { t: '分類', ok: (x, v) => v === '全部' || x.cat === v, opts: () => { const l = D.items.filter(x => FL.goods.brand.ok(x, st.f.goods.brand)); return [['全部', l.length], ...tally(l, x => x.cat)]; } }, brand: { t: '品牌', ok: (x, v) => v === '全部' || x.brand === v, opts: () => { const l = D.items.filter(x => FL.goods.cat.ok(x, st.f.goods.cat)); return [['全部', l.length], ...tally(l, x => x.brand)]; } }, sort: { t: '排序', opts: () => SORT.map(v => [v, '']) } },
  shops: { cat: { t: '分類', ok: (x, v) => v === '全部' || x.cat === v, opts: () => { const l = D.places.filter(x => FL.shops.dist.ok(x, st.f.shops.dist)); return [['全部', l.length], ...tally(l, x => x.cat)]; } }, dist: { t: '地區', ok: (x, v) => v === '全部' || x.district === v, opts: () => { const l = D.places.filter(x => FL.shops.cat.ok(x, st.f.shops.cat)); return [['全部', l.length], ...tally(l, x => x.district)]; } } }
};
const fbar = k => `<div class="fbar">${Object.entries(FL[k]).map(([f, o]) => { const v = st.f[k][f], on = v !== '全部' && v !== SORT[0]; return `<button type="button" class="fb${on ? ' on' : ''}" data-sheet="${k}.${f}"><small>${o.t}</small><b>${esc(v)}</b>${ic('down')}</button>`; }).join('')}${k in st.fav ? `<button type="button" class="fb hv" data-onlyfav="${k}" aria-pressed="${!!st.fav[k]}"><small>只看</small><b>收藏</b>${ic('heart')}</button>` : ''}</div>`;
const seg = (cur, l) => `<div class="seg">${l.map(a => `<button type="button" data-go="${a[0]}" aria-pressed="${a[0] === cur}">${a[1]}${a[0] === 'msg' && A.unread ? `<i class="dot">${A.unread > 99 ? '99+' : A.unread}</i>` : ''}</button>`).join('')}</div>`;
/* 一次只放幾則，要看再展開，不用一直滑 */
const pager = (k, l, n, f, cls, u) => { const m = st.n[k] || n; return `<div class="${cls}">${l.slice(0, m).map(x => f(x)).join('')}</div>${l.length > m ? `<button type="button" class="btn w more" data-more="${esc(k)}" data-v="${m + n * 2}">再看下去，還有 ${l.length - m} ${u}</button>` : ''}`; };
function shopPage(mode) {
  const g = mode === 'goods', f = st.f[mode], tabs = seg(mode, [['goods', '商品'], ['shops', '店家'], ['coupon', '優惠券']]).replace('class="seg"', 'class="seg s3"');
  let list = g ? D.items.filter(i => FL.goods.cat.ok(i, f.cat) && FL.goods.brand.ok(i, f.brand) && (!st.fav.goods || faved(i.id))) : D.places.filter(p => FL.shops.cat.ok(p, f.cat) && FL.shops.dist.ok(p, f.dist));
  if (g) list = [...list].sort(f.sort === SORT[1] ? (a, b) => a.price - b.price : f.sort === SORT[2] ? (a, b) => b.price - a.price : (a, b) => (b.frm || '') < (a.frm || '') ? -1 : 1);
  const by = !g && [...new Set(list.map(p => f.dist === '全部' ? p.district : p.cat))];
  return `<div class="ph"><img class="cv" src="img/c_goods.jpg" alt=""><h1>${g ? '商品' : '店家'}</h1><p>${g ? '日本的含稅定價，庫存都還不知道，限定款可能已經賣完。' + (D.items.some(i => i.img) ? '' : '圖是示意插圖，不是商品照。') : '點店名看位置、平常和新年的營業時間。'}</p>${tabs}</div><div class="body">${fbar(mode)}${list.length ? g ? (f.cat === '全部' && f.brand === '全部' && !st.fav.goods ? (() => { const o = FL.goods.brand.opts().filter(x => x[0] !== '全部'), big = o.filter(x => x[1] >= 6), sm = o.filter(x => x[1] < 6), dir = l => `<div class="dir">${l.map(x => `<button type="button" data-jump="goods.brand" data-v="${esc(x[0])}"><span>${esc(x[0])}</span><small>${x[1]} 樣</small></button>`).join('')}</div>`; return `<h2 class="area">先選品牌<small>共 ${list.length} 樣</small></h2>${dir(big)}${sm.length ? `<details class="more"><summary>其他品牌（${sm.length} 個，${sm.reduce((s, x) => s + x[1], 0)} 樣）${ic('down')}</summary>${dir(sm)}</details>` : ''}`; })() : (() => { const pic = list.filter(i => !i.lite), lt = list.filter(i => i.lite); return `<p class="note cnt">${list.length} 樣</p>${pic.length ? pager('goods', pic, 8, item, 'goods', '樣') : ''}${lt.length ? pager('goodsl', lt, 20, item, 'gls', '樣') : ''}`; })()) : f.dist === '全部' ? (() => { const TOP = ['新宿', '澀谷', '原宿', '池袋', '銀座', '東京站', '上野', '秋葉原', '押上・淺草', '台場', '六本木', '吉祥寺', '中野', '羽田機場', '北千住'], o = FL.shops.dist.opts().filter(x => x[0] !== '全部'), a = TOP.map(n => o.find(x => x[0] === n)).filter(Boolean), b = o.filter(x => !TOP.includes(x[0])), dir = l => `<div class="dir">${l.map(x => `<button type="button" data-jump="shops.dist" data-v="${esc(x[0])}"><span>${esc(x[0])}</span><small>${x[1]} 間</small></button>`).join('')}</div>`; return `<h2 class="area">先選地區<small>共 ${list.length} 間</small></h2>${dir(a)}${b.length ? `<details class="more"><summary>其他地區（${b.length} 區，${b.reduce((s, x) => s + x[1], 0)} 間）${ic('down')}</summary>${dir(b)}</details>` : ''}`; })() : apic(f.dist) + by.map(a => { const l = list.filter(p => (f.dist === '全部' ? p.district : p.cat) === a); return `<h2 class="area">${esc(a)}<small>${l.length} 間</small></h2>${pager('sh-' + a, l, 8, p => shop(p), 'shops', '間')}`; }).join('') : `<div class="none"><b>${g && st.fav.goods ? '還沒有收藏符合的商品' : '這個條件沒有符合的'}</b><p>${g && st.fav.goods ? '打開商品，按「收藏」就會放在這裡。' : '換一個分類再看看。'}</p><button type="button" class="btn s" data-clear="${mode}">清掉條件</button></div>`}</div>`;
}
/* ---- 全站搜尋：可以打好幾個字，用空格隔開 ---- */
function results() {
  const box = $('#res'); if (!box) return;
  const ws = st.q.trim().toLowerCase().split(/\s+/).filter(Boolean), dir = $('#dir'); if (dir) dir.hidden = !!ws.length;
  if (!ws.length) { box.innerHTML = ''; return; }
  const txt = o => JSON.stringify({ ...o, src: 0, art: 0, map: 0, img: 0, places: 0, items: 0, also: 0 }).toLowerCase(), hit = o => { const t = txt(o); return ws.every(w => t.includes(w)); }, top = l => [...l].sort((a, b) => (ws.every(w => (b.title || b.name).toLowerCase().includes(w)) ? 1 : 0) - (ws.every(w => (a.title || a.name).toLowerCase().includes(w)) ? 1 : 0));
  const R = [['情報', top(order(D.infos.filter(x => !ended(x) && hit(x)))), card, 'cards', '則'], ['話題', top(TK.items.filter(x => !ended(x) && hit(x))), card, 'cards', '則'], ['商品', top(D.items.filter(hit)), item, 'goods', '樣'], ['店家', top(D.places.filter(hit)), p => shop(p), 'shops', '間']], all = R.reduce((n, r) => n + r[1].length, 0);
  const sc = R.some(r => r[0] === st.scope && r[1].length) ? st.scope : '全部', cp = window.JPCP?.(st.q) || '';
  box.innerHTML = all ? cp + `<div class="grp five">${[['全部', all], ...R.map(r => [r[0], r[1].length])].map(a => `<button type="button" data-scope="${a[0]}" aria-pressed="${a[0] === sc}"${a[1] ? '' : ' disabled'}><b>${a[1]}</b>${a[0]}</button>`).join('')}</div>${R.filter(r => r[1].length && (sc === '全部' || sc === r[0])).map(r => sc === '全部' ? `<h2 class="area">${r[0]}<small>${r[1].length} ${r[4]}</small></h2><div class="${r[3]}">${r[1].slice(0, r[3] === 'goods' ? 4 : 3).map(x => r[2](x)).join('')}</div>${r[1].length > (r[3] === 'goods' ? 4 : 3) ? `<button type="button" class="btn w more" data-scope="${r[0]}">看全部 ${r[1].length} ${r[4]}${r[0]}</button>` : ''}` : pager('find-' + r[0], r[1], 12, r[2], r[3], r[4])).join('')}` : cp ? cp : `<div class="none"><b>找不到「${esc(st.q.trim())}」</b><p>換短一點的字，或清掉搜尋從下面的分類找。</p><button type="button" class="btn s" data-clearq="1">清掉搜尋</button></div>`;
}
const xPosts = x => x.posts?.length ? `<details class="xd"><summary>${ic('down')}<span><b>看官方貼文和照片</b><small>日文原文，附中文大意。點開才載入</small></span></summary>${x.posts.map((p, i) => `${x.postzh?.[i] ? `<p class="xz"><b>貼文在說什麼</b>${esc(x.postzh[i])}</p>` : ''}<div class="xe" data-x="${esc(p.split('/').pop())}"><a class="btn s" href="${esc(p)}" target="_blank" rel="noopener">到 X 看官方貼文和照片</a></div>`).join('')}<p class="note">貼文和照片由 X 顯示，內容屬於發文的官方帳號。</p></details>` : '';
const xLoad = () => { const l = $$('.xe[data-x]:not(.ok)').filter(e => !e.closest('details:not([open])')); if (!l.length) return; const run = () => l.forEach(e => { if (e.classList.contains('ok') || !e.isConnected) return; e.classList.add('ok'); window.twttr.widgets.createTweet(e.dataset.x, e, { dnt: true, lang: 'zh-tw', conversation: 'none', align: 'center' }).then(t => { if (t) $('a.btn', e)?.remove(); }, () => {}); }); if (window.twttr?.widgets) return run(); xLoad.p ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://platform.twitter.com/widgets.js'; s.async = true; s.onload = () => window.twttr?.ready ? window.twttr.ready(ok) : no(); s.onerror = no; document.head.append(s); }); xLoad.p.then(run, () => {}); };
const infoOne = x => `<div class="art"><button type="button" class="back" data-back="${isTalk(x) ? 'talk' : 'info'}">${ic('back')}${isTalk(x) ? '大家在聊' : '東京情報'}</button><span class="pic">${Art.cover(x.art)}</span>${tags(x, 1)}<h1>${T2(x.title)}</h1><p class="ld">${esc(x.lead)}</p>${tmp(x)}${stale(x)}<ul class="pts">${x.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><dl class="kv"><div><dt>${x.sec && !x.to ? '日期' : '期間'}</dt><dd>${x.sec && !x.to ? x.when || md(x.frm) : span(x)}</dd></div><div><dt>地區</dt><dd>${esc(x.area)}</dd></div></dl><div class="act">${toPlan('info', x.id)}${favBtn(x.id)}<button type="button" class="btn s" data-copy="${x.id}">${ic('send')}分享</button></div>${xPosts(x)}${src(x)}${x.items?.length ? `<h2 class="rel">相關商品</h2><div class="goods">${x.items.map(i => item(byId(D.items, i))).join('')}</div>` : ''}${x.places?.length ? `<h2 class="rel">相關店家</h2><div class="shops">${x.places.map(i => shop(byId(D.places, i), true)).join('')}</div>` : ''}${x.also?.some(i => !ended(byId(ALL, i))) ? `<h2 class="rel">也可以看</h2><div class="cards">${x.also.map(i => byId(ALL, i)).filter(y => !ended(y)).map(card).join('')}</div>` : ''}</div>`;
const itemOne = i => `<div class="art"><button type="button" class="back" data-back="goods">${ic('back')}商品</button>${i.lite ? '' : gpic(i)}<p class="note">${esc(i.brand)}</p><h1 style="margin-top:2px">${T2(i.name)}</h1><p class="yen" style="font-size:32px">${i.price.toLocaleString('en-US')}<small style="font-size:17px"> 日圓含稅</small></p>${RT() ? `<p class="note">${twd(i.price)}。用 ${md(RT().at)} ${esc(RT().name)} ${RT().v} 算的，刷卡和換現金會有一點差。</p>` : ''}${stale(i)}<dl class="kv">${i.ja ? `<div><dt>日文名</dt><dd lang="ja">${esc(i.ja)}</dd></div>` : ''}<div><dt>哪裡買</dt><dd>${esc(i.where)}</dd></div><div><dt>庫存</dt><dd>未知</dd></div>${i.frm ? `<div><dt>開賣</dt><dd>${md(i.frm)}${i.frm > today() ? '，還沒開賣' : ' 起'}</dd></div>` : ''}<div><dt>用途</dt><dd>${esc(i.use)}</dd></div><div><dt>提醒</dt><dd>${esc(i.note)}</dd></div></dl><div class="act"><button type="button" class="btn s" data-tobuy="${esc(i.id)}">${ic('goods')}加到要買清單</button>${favBtn(i.id)}</div>${src(i)}<p class="note" style="margin-top:12px">${i.img ? '圖片來源：' + esc(i.credit) : i.lite ? '這一樣沒有放圖。實際樣子請看上面的官方頁面。' : '這是示意插圖，不是商品照。實際樣子請看上面的官方頁面。'}</p>${i.place ? `<h2 class="rel">賣這個的店</h2><div class="shops">${shop(byId(D.places, i.place), true)}</div>` : ''}</div>`;

/* ---- 登記表 ---- */
const blank = () => ({ id: '', nick: A.me?.nick || '', area: '', line: '', cities: [], start: today(), end: plus(today(), 5), stay: false, chat: '', will: '', kinds: [], ok: false });
const keep = () => { const f = st.form; if (!f || !$('#jf')) return; f.nick = $('#jNick').value; f.area = $('#jArea').value; f.line = $('#jLine')?.value || ''; f.ok = $('#jOk').checked; };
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
  if (V2 && !A.me) return A.need(() => { if (cur !== 'join') go('join'); submit(); });
  if (V2 && f.will !== '不幫買' && !A.info?.real) return A.needReal(() => submit());
  const l = load('trips'), old = l.find(t => t.id === f.id) || {};
  const rec = { ...old, id: f.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7), nick: f.nick.trim(), city: f.cities[0], cities: f.cities, area: f.area.trim(), start: f.start, end: f.stay ? '2099-12-31' : f.end, stay: f.stay, chat: f.chat === '1', will: f.will, kinds: f.will === '不幫買' ? [] : f.kinds, line: f.line.trim(), consentAt: Date.now(), at: old.at || Date.now() };
  if (CF) {
    const b = $('#jSend'), txt = b.textContent, me = own(f.id), p = { nick: rec.nick, cities: rec.cities, area: rec.area, start: rec.start, end: rec.end, stay: rec.stay, chat: rec.chat, will: rec.will, kinds: rec.kinds, line: rec.line, consent: true };
    sending = true; b.disabled = true; b.textContent = '送出中';
    try {
      if (V2) { await rpc('jpi_trip_save', { p_key: A.me.key, p_id: f.id || null, p }); A.me.nick = rec.nick; save('me', A.me); }
      else if (me) { await rpc('jpi_edit', { p_id: me.id, p_key: me.key, p }); save('mine', load('mine').map(m => m.id === me.id ? { ...m, line: rec.line } : m)); }
      else { const r = await rpc('jpi_join', { p }); save('mine', [...load('mine'), { id: r.id, key: r.key, line: rec.line }]); }
    } catch (e) { sending = false; b.disabled = false; b.textContent = txt; return bad(e.message); }
    sending = false; await pull(true); st.form = null; st.city = '全部'; go('people'); toast(me ? '改好了' : '登記好了'); return;
  }
  save('trips', f.id ? l.map(t => t.id === f.id ? rec : t) : [...l, rec]);
  const was = f.id; st.form = null; st.city = '全部'; go('people'); toast(was ? '改好了' : '登記好了');
}

/* ---- 換頁 ---- */
const NAV = [['home', '首頁'], ['info', '情報'], ['goods', '商品店家'], ['plan', '我的行程'], ['people', '交流']], TAB = { talk: 'info', shops: 'goods', join: 'people', msg: 'people', me: '', privacy: '', rules: '', wants: 'people', stats: '', contact: '', promo: '', coupon: 'goods', deals: '', find: '', admin: '' };
const pos = {}, hist = []; let cur = '', silent = 0;
const barH = () => $('#bar').offsetHeight, toList = () => { const b = $('.body', view); if (!b) return; const y = b.getBoundingClientRect().top + scrollY - barH(); if (scrollY > y) scrollTo(0, y); };
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
const paint = h => {
  let m;
  if ((m = h.match(/^info-(.+)$/)) && byId(ALL, m[1])) return [infoOne(byId(ALL, m[1])), 'info'];
  if ((m = h.match(/^item-(.+)$/)) && byId(D.items, 'i-' + m[1])) return [itemOne(byId(D.items, 'i-' + m[1])), 'goods'];
  if ((m = h.match(/^chat-([0-9a-f-]{36})$/)) && V.chat) return [V.chat(m[1]), 'people'];
  if ((m = h.match(/^trip-([zj])([\w-]{4,30000})$/)) && V.shared) return [V.shared(m[1], m[2]), 'plan'];
  if (h === 'chat' || !Object.hasOwn(V, h)) return null;
  return [V[h](), TAB[h] ?? h];
};
let sts = null;
const PN = { home: '首頁', info: '情報列表', talk: '大家在聊', goods: '商品列表', shops: '店家', plan: '我的行程', people: '誰在日本', wants: '需求牆', join: '登記行程', find: '找東西', coupon: '優惠券', trip: '朋友分享的行程', other: '其他頁' }, SN = { threads: '脆', line: 'LINE', fb: 'FB', ig: 'IG', google: 'Google 搜尋', web: '其他網站', direct: '直接打開或看不出來' };
const pname = p => { const [, k, i] = /^(info|item|shop)-(.+)$/.exec(p) || []; return PN[p] || (k === 'info' ? byId(ALL, i)?.title : k === 'item' ? byId(D.items, 'i-' + i)?.name : byId(D.places, i)?.name) || '已下架的內容'; };
const stHtml = () => { if (!sts || sts.bad) return `<div class="none"><b>${sts ? '現在讀不到，等一下再試' : '讀取中'}</b></div>`; const d = sts.days, t = d.at(-1), y = d.at(-2), w = d.slice(-7).reduce((s, x) => s + x.n, 0), mx = Math.max(1, ...d.map(x => x.n)), bar = (l, n, m, u) => `<div><span>${l}</span><i><u style="width:${n / m * 100}%"></u></i><span>${n} ${u}</span></div>`, sm = Math.max(1, ...sts.src.map(x => x.n));
  return `<div class="lt"><div class="nums">${[['今天', t.n], ['昨天', y.n], ['近 7 天加起來', w], ['登記行程', sts.trips]].map(n => `<div><b>${n[1]}<small>人</small></b><span>${n[0]}</span></div>`).join('')}</div></div><p class="note" style="margin-top:12px">同一支手機一天算一次，換瀏覽器會重算，所以是大約的人數。</p><h2 class="area">近 14 天</h2><div class="bars">${d.map(x => bar(md(x.d), x.n, mx, '人')).join('')}</div><h2 class="area">從哪裡來<small>近 7 天</small></h2>${sts.src.length ? `<div class="bars wide">${sts.src.map(x => bar(SN[x.s] || x.s, x.n, sm, '人')).join('')}</div>` : '<p class="note">還沒有資料。</p>'}<h2 class="area">推廣代號<small>誰帶來的</small></h2>${sts.ref?.length ? `<ol class="rank">${sts.ref.map((x, i) => `<li><span class="no">${i + 1}</span><b>${esc(x.s)}</b><small>近 7 天 ${x.n || 0} 人・累計 ${x.all} 人</small></li>`).join('')}</ol>` : '<p class="note">還沒有人從推廣連結進來。推廣的人到「幫忙推廣」設定代號，就會出現在這裡。</p>'}<h2 class="area">最多人看<small>近 7 天</small></h2>${sts.top.length ? `<ol class="rank">${sts.top.map((x, i) => `<li><span class="no">${i + 1}</span><b>${T2(pname(x.p))}</b><small>${x.v} 次</small></li>`).join('')}</ol>` : '<p class="note">還沒有資料。</p>'}`; };
const after = h => {
  xLoad(); window.JPMAP?.();
  if (h === 'stats') { try { localStorage.jpinfo_nocount = 1; } catch {} rpc('jpi_stats').then(r => { sts = r; }, () => { sts = { bad: 1 }; }).then(() => { const b = $('#sts'); if (b) b.innerHTML = stHtml(); }); }
  else window.JPHIT?.(/^(home|info|talk|goods|shops|plan|people|wants|join|find|coupon)$/.test(h) || /^(info|item|shop)-[a-z0-9-]+$/.test(h) ? h : h.startsWith('trip-') ? 'trip' : 'other'); if (h === 'find') results(); hook.show.forEach(f => f(h)); };
const hook = { click: [], change: [], input: [], submit: [], show: [], leave: [] };
function route() {
  if (cur) pos[cur] = scrollY;
  $('dialog[open]')?.close();
  let h = location.hash.slice(1) || 'home';
  if (cur && cur !== h) hook.leave.forEach(f => f(cur));
  const r = paint(h) || paint(h = 'home'), same = cur === h; cur = h; view.innerHTML = r[0];
  $$('#tabs a,#topnav a').forEach(a => a.dataset.t === r[1] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const bk = hist.length > 1 && hist[hist.length - 2] === h; if (bk) hist.pop(); else if (hist[hist.length - 1] !== h) hist.push(h);
  document.documentElement.style.setProperty('--barh', barH() + 'px');
  const bb = $('#back'); bb.hidden = NAV.some(n => n[0] === h) || ['talk', 'shops', 'wants', 'msg', 'coupon'].includes(h); bb.dataset.up = r[1] && r[1] !== h ? r[1] : 'home';
  after(h);
  scrollTo(0, same || silent || bk ? pos[h] || 0 : 0); silent = 0; upBtn();
}
const redraw = () => { const y = scrollY, op = $$('details[open][id]', view).map(e => e.id); keep(); const r = paint(cur); if (!r) return; view.innerHTML = r[0]; op.forEach(i => { const e = document.getElementById(i); if (e) e.open = true; }); after(cur); scrollTo(0, y); };
/* ---- 從下面滑出來的清單 ---- */
const sheet = (title, html, cls) => { const d = $('#sheet'); document.body.append($('#toast')); d.className = cls || ''; d.innerHTML = `<div class="sh"><h2 tabindex="-1" autofocus>${esc(title)}</h2><button type="button" class="x" data-close="1" aria-label="關閉">${ic('close')}</button></div><div class="sc">${html}</div>`; if (!d.open) d.showModal(); fit(); return d; };
const shut = () => $('#sheet').close();
const fit = () => { const d = $('#sheet'), v = window.visualViewport; if (!d.open) return; const h = v ? v.height : innerHeight; d.style.setProperty('--sheet-h', Math.round(h) + 'px'); d.style.setProperty('--sheet-b', Math.max(0, Math.round(innerHeight - h - (v?.offsetTop || 0))) + 'px'); };
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') shut(); });
const optSheet = k => {
  const [a, b] = k.split('.'), cur = k === 'talk.sec' ? st.sec : k === 'people.city' ? st.city : st.f[a][b];
  const l = k === 'talk.sec' ? SEC.map(s => [s[0], secList(s[0]).filter(x => !ended(x)).length, s[1]]) : k === 'people.city' ? [['全部', trips().length], ...CITY.map(c => [c, trips().filter(t => t.cities.includes(c)).length]).filter(c => c[1])] : FL[a][b].opts();
  sheet(k === 'talk.sec' ? '看哪一類' : k === 'people.city' ? '城市' : FL[a][b].t, `<div class="ops">${l.map(o => `<button type="button" data-set="${k}" data-v="${esc(o[0])}" aria-pressed="${o[0] === cur}"><span>${esc(o[2] || o[0])}</span>${o[1] === '' ? '' : `<small>${o[1]}</small>`}${o[0] === cur ? ic('check') : ''}</button>`).join('')}</div>`);
};
const setF = (k, v) => { const [a, b] = k.split('.'); if (k === 'talk.sec') st.sec = v; else if (k === 'people.city') st.city = v; else st.f[a][b] = v; st.n = {}; };
const link = (n, i) => `<a href="#${n[0]}" data-t="${n[0]}">${i ? ic(n[0]) : ''}<span>${n[1]}</span></a>`;
$('#bar .logo').insertAdjacentHTML('beforebegin', `<button type="button" id="back" data-goback="1" hidden aria-label="回上一頁">${ic('back')}</button>`); $('#tabs').insertAdjacentHTML('afterend', `<button type="button" id="up" data-totop="1" hidden aria-label="回最上面">${ic('up')}<span>回上面</span></button>`);
const upBtn = () => { $('#up').hidden = scrollY < 900; }; let upT = 0; addEventListener('scroll', () => { if (!upT) upT = requestAnimationFrame(() => { upT = 0; upBtn(); }); }, { passive: true });
$('#tabs').innerHTML = NAV.map(n => link(n, 1)).join(''); $('#topnav').innerHTML = NAV.map(n => link(n)).join('');
$('#tools').innerHTML = `<a href="#find" aria-label="搜尋">${ic('find')}</a>${V2 ? `<a href="#msg" aria-label="我的訊息">${ic('msg')}<i class="dot" id="mdot" hidden></i></a><a href="#me" aria-label="我的帳號">${ic('me')}<i class="dot" id="mtodo" hidden></i></a>` : ''}`;
$('#footnav').innerHTML = [['find', '找東西'], ...NAV.slice(1), ['coupon', '優惠券'], ['talk', '大家在聊'], ['join', '登記行程'], ...(V2 ? [['me', '我的帳號']] : []), ['info-emergency', '緊急電話'], ['contact', '聯絡站長'], ['promo', '幫忙推廣'], ['rules', '使用規則'], ['privacy', '隱私說明']].map(n => link(n)).join('') + '<a href="card/">刷哪張信用卡</a><a href="p/">全部情報目錄</a>' + '<button type="button" data-install="1">加到手機桌面</button>';

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (hook.click.some(f => f(d, b, e))) return;
  if (d.undo) { const f = back; back = null; $('#toast').className = ''; f?.(); return; }
  if (d.install) install();
  else if (d.close) shut();
  else if (d.sheet) optSheet(d.sheet);
  else if (d.set) { setF(d.set, d.v); shut(); redraw(); toList(); }
  else if (d.jump) { const [a, f] = d.jump.split('.'); if (st.f[a]) { for (const k in st.f[a]) if (k !== 'sort') st.f[a][k] = '全部'; if (a in st.fav) st.fav[a] = 0; } setF(d.jump, d.v); go(a); }
  else if (d.onlyfav) { st.fav[d.onlyfav] = st.fav[d.onlyfav] ? 0 : 1; st.n = {}; redraw(); }
  else if (d.clear) { for (const k in st.f[d.clear]) if (k !== 'sort') st.f[d.clear][k] = '全部'; if (d.clear in st.fav) st.fav[d.clear] = 0; redraw(); }
  else if (d.clearq) { st.q = ''; $('#q').value = ''; results(); }
  else if (d.grp) { st.grp = d.grp; redraw(); }
  else if (d.scope) { st.scope = d.scope; results(); if (b.classList.contains('more')) scrollTo(0, 0); }
  else if (d.more) { st.n[d.more] = +d.v; if (cur === 'find') results(); else redraw(); }
  else if (d.go) go(d.go);
  else if (d.back) { silent = 1; go(d.back); }
  else if (d.home) { st.home = d.home; redraw(); }
  else if (d.goback) { if (hist.length > 1) history.back(); else go(d.up || 'home'); }
  else if (d.totop) scrollTo({ top: 0, behavior: 'smooth' });
  else if (d.fav) { const f = load('favs'), on = f.includes(d.fav); save('favs', on ? f.filter(x => x !== d.fav) : [...f, d.fav]); b.setAttribute('aria-pressed', !on); $('span', b).textContent = on ? '收藏' : '已收藏'; toast(on ? '已取消收藏' : '收藏好了'); }
  else if (d.copy) { const x = byId(ALL, d.copy); share(x.title, `${x.title}\n${x.lead}`, 'https://kevin87265-pixel.github.io/japan-info/p/info-' + x.id + '.html'); }
  else if (d.pick) { const f = st.form, v = d.v; keep(); if (d.m) f[d.pick] = f[d.pick].includes(v) ? f[d.pick].filter(x => x !== v) : [...f[d.pick], v]; else f[d.pick] = v; redraw(); $(`[data-pick="${d.pick}"][data-v="${CSS.escape(v)}"]`)?.focus({ preventScroll: true }); snap(); }
  else if (d.edit) { const t = trips().find(x => x.id === d.edit); st.form = { ...blank(), ...t, line: (CF ? own(t.id)?.line : t.line) || '', area: t.area || '', stay: !!t.stay, end: t.stay ? plus(today(), 5) : t.end, chat: t.chat == null ? '' : t.chat ? '1' : '0', will: t.will === '只交流' ? '不幫買' : t.will, ok: false }; go('join'); }
  else if (d.del) { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '再按一次刪除'; setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.textContent = '刪除'; } }, 4000); } else if (CF) { const me = own(d.del); b.disabled = true; b.textContent = '刪除中'; (V2 ? rpc('jpi_trip_del', { p_key: A.me?.key, p_id: d.del }) : rpc('jpi_leave', { p_id: me?.id, p_key: me?.key })).then(() => 1, e => e.code === 'owner' ? 1 : (toast(e.message), 0)).then(async done => { if (done) { if (!V2) save('mine', load('mine').filter(x => x.id !== d.del)); await pull(true); toast('刪掉了'); } if (cur === 'people') redraw(); }); }
  else { save('trips', load('trips').filter(x => x.id !== d.del)); redraw(); toast('刪掉了'); } }
  else if (d.retry) { net.bad = false; pull(true); redraw(); }
});
document.addEventListener('change', e => {
  const t = e.target; if (hook.change.some(f => f(t, e))) return; if (t.dataset.date) { const i = t.id.slice(0, 2), y = +$('#' + i + 'Y').value, m = +$('#' + i + 'M').value, d = Math.min(+$('#' + i + 'D').value, new Date(y, m, 0).getDate()); keep(); st.form[t.dataset.date] = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`; const f = st.form, next = s => (+s.slice(0, 4) + 1) + s.slice(4);
    // 十二月選「1 月」，指的是明年
    if (!t.id.endsWith('Y')) { if (t.dataset.date === 'start' && !f.stay && gap(f.start, today()) > 180) f.start = next(f.start); if (t.dataset.date === 'end' && f.end < f.start && gap(f.start, next(f.end)) < 200) f.end = next(f.end); }
    if (t.dataset.date === 'start' && st.form.end < st.form.start) st.form.end = plus(st.form.start, 5);
    // 只改選單裡的值，不重畫整頁。重畫會把手機上開著的日期選單關掉，變成要選兩次
    for (const k of ['start', 'end']) { const [Y, M, D] = st.form[k].split('-').map(Number), ss = $$(`select[data-date="${k}"]`), n = new Date(Y, M, 0).getDate(); if (ss.length !== 3) continue; const [sy, sm, sd] = ss; if (sd !== t && sd.options.length !== n) sd.innerHTML = Array.from({ length: n }, (_, j) => `<option value="${j + 1}">${j + 1} 日</option>`).join(''); if (![...sy.options].some(o => +o.value === Y)) sy.insertAdjacentHTML('beforeend', `<option value="${Y}">${Y} 年</option>`); if (+sy.value !== Y) sy.value = Y; if (+sm.value !== M) sm.value = M; if (+sd.value !== D) sd.value = D; }
    snap(); }
  else if (t.id === 'jStay') { keep(); st.form.stay = t.checked; redraw(); $('#jStay').focus({ preventScroll: true }); snap(); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { st.q = e.target.value; st.scope = '全部'; results(); } else hook.input.forEach(f => f(e.target, e)); snap(); });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'jf') submit(); else hook.submit.some(f => f(e.target)); });
// 點到輸入格：把標題和格子一起捲到鍵盤上方看得到的地方
const isField = t => /^(INPUT|SELECT|TEXTAREA)$/.test(t?.tagName) && t.type !== 'checkbox';
const center = () => { const t = document.activeElement; if (!isField(t) || t.closest('.chat')) return; if (t.closest('dialog')) { fit(); (t.closest('.fd') || t).scrollIntoView({ block: 'center' }); return; } const f = t.closest('.fd') || t.closest('.find') || t, vv = window.visualViewport, h = vv ? vv.height : innerHeight, q = f.getBoundingClientRect(); scrollBy({ top: q.top + q.height / 2 - (vv?.offsetTop || 0) - h / 2, behavior: 'auto' }); };
document.addEventListener('focusin', e => { if (!isField(e.target)) return; if (/INPUT|TEXTAREA/.test(e.target.tagName)) document.body.classList.add('typing'); if (e.target.id !== 'q') setTimeout(center, 320); });
document.addEventListener('focusout', () => setTimeout(() => { if (!/INPUT|TEXTAREA/.test(document.activeElement?.tagName) || document.activeElement.type === 'checkbox') document.body.classList.remove('typing'); }, 60));
window.visualViewport?.addEventListener('resize', () => { fit(); if (document.activeElement?.id !== 'q') center(); });
/* ---- 分享：手機用內建的分享選單，沒有就複製 ---- */
const share = (title, text, url) => { const cp = () => Promise.resolve(navigator.clipboard?.writeText(text + '\n' + url) ?? Promise.reject()).then(() => toast('複製好了，可以貼給朋友'), () => sheet('長按選取，複製給朋友', `<pre class="cpy">${esc(text + '\n' + url)}</pre>`)); if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title, text, url }).catch(e => e.name === 'AbortError' || cp()); else cp(); };
/* ---- 加到手機桌面 ---- */
let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
const install = () => {
  if (matchMedia('(display-mode:standalone)').matches || navigator.standalone) return toast('已經在桌面上了');
  if (ask) { ask.prompt(); ask = null; return; }
  const u = navigator.userAgent, ios = /iPhone|iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1), app = /\bLine\/|FBAN|FBAV|Instagram|Barcelona|Threads/i.test(u);
  const l = app ? ['先點右上角的選單', `選「用${ios ? ' Safari' : '瀏覽器'}開啟」`, '打開後再按一次「加到手機桌面」'] : ios ? ['點畫面下方或右上角的「分享」圖示', '往下找「加入主畫面」', '點右上角的「加入」'] : ['點瀏覽器右上角的選單', '選「加到主畫面」或「安裝應用程式」', '點「新增」'];
  sheet('加到手機桌面', `<ol class="how">${l.map((x, i) => `<li><span class="no">${i + 1}</span>${x}</li>`).join('')}</ol>${ios && !app ? `<p class="note">iPhone 桌面版和 Safari 的資料是分開的。${V2 ? '在桌面版登入同一個帳號，行程就會回來。' : '之前在 Safari 排的行程不會帶過去，建議先加到桌面再開始排。'}</p>` : ''}`);
};
function snap() {}
hook.input.push(t => { if (/^(nB|nR)$/.test(t.id)) DR.set(t.id, t.value); });
hook.submit.push(f => { if (f.dataset.f !== 'contact') return; const m = $('.msg', f), b = $('button[type=submit]', f); if ($('#nB').value.trim().length < 5) { m.textContent = '請多寫幾個字，至少 5 個字。'; return true; } b.disabled = true; m.textContent = '';
  rpc('jpi_contact', { p_body: $('#nB').value, p_reply: $('#nR').value, p_key: A.me?.key || '' }).then(() => { DR.set('nB'); DR.set('nR'); f.outerHTML = '<div class="none"><b>收到了，謝謝</b><p>有留聯絡方式的話，站長會視情況回覆你。</p><a class="btn" href="#home">回首頁</a></div>'; scrollTo(0, 0); }, e => { m.textContent = e.message; b.disabled = false; }); return true; });
/* 句尾只剩兩三個字掉到下一行時，把那一段的字稍微壓緊或縮小一點，收回上一行 */
const tidy = () => { const sel = 'main p,main li,main dd,main figcaption,dialog p,dialog li';
  const ln = e => { const r = document.createRange(); r.selectNodeContents(e); const l = []; for (const c of [...r.getClientRects()].filter(c => c.width > 1).sort((a, b) => a.top - b.top)) { const o = l[l.length - 1]; if (o && c.top - o.t < 9) { o.a = Math.min(o.a, c.left); o.b = Math.max(o.b, c.right); } else l.push({ t: c.top, a: c.left, b: c.right }); } return l; };
  for (const e of document.querySelectorAll(sel)) { if (e.dataset.td || !e.offsetParent || e.children.length > 4 || e.querySelector('p,li,div,img,button,input,select,details')) continue; e.dataset.td = 1;
    const l = ln(e); if (l.length < 2 || l.length > 6) continue; const fs = parseFloat(getComputedStyle(e).fontSize), last = l[l.length - 1]; if (last.b - last.a > fs * 3.6) continue;
    let ok = false; for (const [k, s] of [[1, -.02], [1, -.04], [.96, -.03], [.93, -.04], [.9, -.045]]) { e.style.letterSpacing = s + 'em'; e.style.fontSize = k === 1 ? '' : (fs * k).toFixed(2) + 'px'; if (ln(e).length < l.length) { ok = true; break; } }
    if (!ok) { e.style.letterSpacing = ''; e.style.fontSize = ''; } } };
let tdT = 0; const tidyS = () => { clearTimeout(tdT); tdT = setTimeout(tidy, 60); };
new MutationObserver(m => { if (m.some(x => x.type === 'childList' || x.attributeName === 'open')) tidyS(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
document.fonts?.ready.then(() => { document.querySelectorAll('[data-td]').forEach(e => { delete e.dataset.td; e.style.letterSpacing = e.style.fontSize = ''; }); tidy(); });
let tdW = innerWidth; addEventListener('resize', () => { if (innerWidth === tdW) return; tdW = innerWidth; document.querySelectorAll('[data-td]').forEach(e => { delete e.dataset.td; e.style.letterSpacing = e.style.fontSize = ''; }); tidyS(); });
/* 地區照片：只放明講開放使用的（維基共享資源），每張都標作者和授權 */
const apic = n => { const k = ({ '押上・淺草': '淺草' })[n] || n, a = window.JPAP?.[k]; return a ? `<figure class="apic"><img src="img/area/${a[0]}.jpg" alt="${esc(k)}" loading="lazy" width="800" height="400"><figcaption><b>${esc(k)}</b><a href="${esc(a[3])}" target="_blank" rel="noopener">照片：${esc(a[1])}・${esc(a[2])}</a></figcaption></figure>` : ''; };
/* 店家點開才載入地圖，沒點開的不載 */
const mapFill = r => (r || document).querySelectorAll('details.md[open] .mp[data-mq]:empty').forEach(e => { e.innerHTML = `<iframe title="地圖" loading="lazy" referrerpolicy="no-referrer" src="https://www.google.com/maps?q=${encodeURIComponent(e.dataset.mq)}&z=16&hl=zh-TW&output=embed"></iframe>`; });
document.addEventListener('toggle', e => { if (e.target.matches?.('details.md')) mapFill(e.target); if (e.target.matches?.('details.xd[open]')) xLoad(); }, true);
window.JPMAP = mapFill; setTimeout(mapFill, 0);
Object.assign(A, { apic, IC, toList, DR, install, ERR, $, $$, D, TK, ALL, V, V2, K, st, esc, ic, md, wd, gap, plus, today, ended, state, span, T2, load, loadO, save, rpc, pull, net, trips, toast, share, twd, RT, byId, go, redraw, sheet, shut, fit, seg, pager, hook, chip, order, faved, blank, person, cur: () => cur, boot() { route(); addEventListener('hashchange', route); } });
})();
