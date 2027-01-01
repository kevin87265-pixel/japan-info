/* 我的行程：每天行程、地圖、行事曆、清單、記事、出發前檢查。先存手機，有帳號就備份 */
(() => {
'use strict';
const A = window.JPA, GEO = window.JPGEO || {}, SPOTS = window.JPSPOTS || [];
const { $, $$, D, esc, ic, md, wd, gap, plus, today, toast, V, go, redraw, sheet, shut, hook, byId, T2 } = A;
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6), now = () => Date.now();
const GR = [['證件和錢', ['護照（效期看一下）', '機票或登機證', '住宿訂單', '信用卡兩張', '日幣現金', '交通卡', '旅遊保險資料']], ['電子用品', ['手機充電器', '行動電源（放隨身行李）', '網卡或漫遊', '耳機']], ['衣服', ['外套', '保暖內層', '好走的鞋', '摺疊傘', '換洗衣物']], ['藥品盥洗', ['常用藥', '牙刷牙膏', '保養品', 'OK 繃']], ['出發前要辦', ['填好入境資料', '買旅遊保險', '餐廳和門票先訂', '回台免稅額和禁帶物看一下', '緊急電話存手機']], ['要買的', []]], BUY = '要買的';
const DOW = ['日', '一', '二', '三', '四', '五', '六'], MAX = 60;
let P = A.loadO('plan'), S = A.loadO('planst') || {}, E = null, rest = false, sync = '', undo = null, geoL = [], tb = '行程', dy = null;
if (!P || !Array.isArray(P.trips)) P = { v: 1, trips: [], del: {} }; P.del ??= {};
const TB = [['行程', 'route'], ['地圖', 'map'], ['訂位', 'coupon'], ['記帳', 'yen'], ['清單', 'check'], ['記事', 'join']];
const trip = () => byId(P.trips, S.cur) || sorted()[0] || null;
const sorted = () => { const T = today(); return [...P.trips].sort((a, b) => (a.end < T) - (b.end < T) || (a.start < b.start ? -1 : 1)); };
const days = t => Array.from({ length: Math.min(MAX, gap(t.start, t.end) + 1) }, (_, i) => plus(t.start, i));
const at = (t, d) => t.stops.filter(s => s.d === d);
const put = t => { if (t) t.u = now(); A.save('plan', P); queue(); };
const setS = o => { Object.assign(S, o); A.save('planst', S); };
const day = t => { const l = days(t); return dy === '' || l.includes(dy) ? dy : (dy = l.includes(today()) ? today() : l[0]); };
const loc = s => s.lat != null && s.lng != null && isFinite(s.lat) && isFinite(s.lng);
const refOf = r => { if (!r) return null; const [k, i] = r.split(':'); return k === 'shop' ? byId(D.places, i) : k === 'info' ? byId(A.ALL, i) : null; };

/* ---- 備份到帳號 ---- */
const merge = (a, b) => { const del = { ...a.del, ...b.del }; for (const k in a.del) del[k] = Math.max(a.del[k], del[k] || 0); const m = new Map(); for (const t of [...a.trips, ...b.trips]) { const o = m.get(t.id); if (!o || (t.u || 0) > (o.u || 0)) m.set(t.id, t); } return { v: 1, trips: [...m.values()].filter(t => !(del[t.id] >= (t.u || 0))), del }; };
const same = (a, b) => JSON.stringify([...a.trips].sort((x, y) => x.id < y.id ? -1 : 1).map(t => [t.id, t.u])) === JSON.stringify([...b.trips].sort((x, y) => x.id < y.id ? -1 : 1).map(t => [t.id, t.u]));
let qt = 0, run = null; const on = () => A.V2 && A.me;
const queue = () => { if (!on()) return; sync = '備份中'; stat(); clearTimeout(qt); qt = setTimeout(push, 1500); };
const stat = () => { const e = $('#pst'); if (e) e.innerHTML = line(); };
const line = () => on() ? esc(sync || '已備份到你的帳號') : A.V2 ? '只存在這支手機。<button type="button" class="lnk" data-c="sign">登入備份</button>' : '行程存在這支手機。清掉瀏覽器資料或換手機就會不見。';
const push = async () => {
  if (!on()) return true; clearTimeout(qt); if (run) { await run; } const k = A.me.key;
  run = (async () => {
    try {
      for (let i = 0; i < 4; i++) { const sent = JSON.stringify(P), r = await A.rpc('jpi_plan_put', { p_key: k, p_data: JSON.parse(sent), p_rev: S.rev || 0 }); if (A.me?.key !== k) return false; setS({ rev: r.rev }); if (!r.conflict) { if (JSON.stringify(P) !== sent) continue; sync = ''; return true; } const was = JSON.stringify(P); P = merge(P, r.data); A.save('plan', P); if (was !== JSON.stringify(P) && A.cur() === 'plan' && !$('dialog[open]')) redraw(); }
      return false;
    } catch (e) { sync = e.code === 'plan' ? e.message : '還沒備份，連上網路會再試'; return false; } finally { stat(); }
  })(); const ok = await run; run = null; return ok;
};
A.syncPlan = async fresh => {
  if (!on()) return; if (fresh) setS({ rev: 0 }); const k = A.me.key;
  try { const r = await A.rpc('jpi_plan_get', { p_key: k }); if (A.me?.key !== k) return; if (r) { const n = merge(P, r.data), ch = !same(n, P), up = !same(n, r.data) || Object.keys(n.del).length !== Object.keys(r.data.del || {}).length; P = n; A.save('plan', P); setS({ rev: r.rev }); sync = ''; if (ch && /^(plan|home)$/.test(A.cur()) && !$('dialog[open]')) redraw(); if (up) await push(); } else if (P.trips.length) await push(); stat(); }
  catch { sync = '還沒備份，連上網路會再試'; stat(); }
};
A.flushPlan = () => P.trips.length || Object.keys(P.del).length ? push() : Promise.resolve(true);
A.wipePlan = () => { P = { v: 1, trips: [], del: {} }; S = {}; dy = null; A.save('plan', P); A.save('planst', S); };
addEventListener('online', () => push()); document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('dialog[open]')) A.syncPlan(); });
A.planLine = () => { const t = sorted().find(x => x.end >= today()); if (!t) return ''; const n = gap(today(), t.start); return n > 0 ? `還有 ${n} 天` : '旅行中'; };

/* ---- 漏了什麼 ---- */
const check = t => {
  const o = [], ds = days(t), T = today(), un = g => t.list.filter(i => i.g === g && !i.ok).length;
  const add = (x, tab, d, note) => o.push({ x, tab, d, note });
  if (T <= t.start) { for (const g of ['證件和錢', '出發前要辦']) if (un(g)) add(`${g}還有 ${un(g)} 項沒打勾`, '清單'); const r = t.list.filter(i => !i.ok && ![BUY, '證件和錢', '出發前要辦'].includes(i.g)).length; if (r) add(`行李還有 ${r} 項沒打勾`, '清單'); }
  const air = d => at(t, d).some(s => /機場|班機|航班|飛機|搭機/.test(s.name + s.note));
  if (!air(ds[0])) add('第一天還沒寫到達的班機或機場', '行程', ds[0]); if (ds.length > 1 && !air(ds.at(-1))) add('最後一天還沒寫回程的班機或機場', '行程', ds.at(-1));
  if (!t.stops.some(s => /飯店|酒店|旅館|住宿|民宿|hotel|check/i.test(s.name + s.note))) add('還沒寫住宿', '行程', ds[0]);
  const blank = ds.filter(d => !at(t, d).length); if (blank.length) add(`${blank.length === ds.length ? '每一天都' : blank.slice(0, 5).map(md).join('、') + (blank.length > 5 ? ` 等 ${blank.length} 天` : '')}還沒排行程`, '行程', blank[0]);
  const lose = t.stops.filter(s => !ds.includes(s.d)).length; if (lose) add(`有 ${lose} 個地方還沒決定哪一天`, '行程', '');
  for (const d of ds) { const l = at(t, d).filter(s => s.t); for (let i = 1; i < l.length; i++) if (mins(l[i].t) <= mins(l[i - 1].t)) { add(`${md(d)} 的時間${l[i].t === l[i - 1].t ? '撞在一起' : '順序怪怪的'}`, '行程', d, `${l[i - 1].t} ${l[i - 1].name}，下一個是 ${l[i].t} ${l[i].name}`); break; } }
  for (const s of t.stops) { const r = refOf(s.ref); if (!r || !ds.includes(s.d)) continue; if (s.ref.startsWith('info:') && ((r.to && s.d > r.to) || (r.frm && s.d < r.frm))) add(`${md(s.d)} 去的時候「${s.name}」${r.frm && s.d < r.frm ? '還沒開始' : '已經結束'}`, '行程', s.d, `活動期間 ${A.span(r)}`); if (s.ref.startsWith('shop:') && /-(12-3[01]|01-0[1-3])$/.test(s.d)) add(`${s.name}新年時間不一樣`, '行程', s.d, r.newyear); }
  for (const i of t.list) { const x = i.ref && byId(D.items, i.ref); if (x?.frm && x.frm > t.end) add(`「${x.name}」${md(x.frm)} 才開賣`, '清單', null, '這趟回來前還買不到'); }
  return o;
};
const mins = t => { const [h, m] = t.split(':').map(Number); return (h < 5 ? h + 24 : h) * 60 + m; };

/* ---- 畫面 ---- */
const dsel = (k, v) => { const [y, m, d] = v.split('-').map(Number), n = new Date(y, m, 0).getDate(), yr = +today().slice(0, 4), op = (a, c, x, u) => Array.from({ length: c }, (_, i) => a + i).map(q => `<option value="${q}"${q === x ? ' selected' : ''}>${q} ${u}</option>`).join(''); return `<div class="dt" data-k="${k}"><select data-pd="y" aria-label="年">${op(Math.min(yr, y), 4, y, '年')}</select><select data-pd="m" aria-label="月">${op(1, 12, m, '月')}</select><select data-pd="d" aria-label="日">${op(1, n, d, '日')}</select></div>`; };
const rd = k => { const s = $$(`.dt[data-k="${k}"] select`); const [y, m, d] = s.map(x => +x.value); return `${y}-${String(m).padStart(2, '0')}-${String(Math.min(d, new Date(y, m, 0).getDate())).padStart(2, '0')}`; };
const tform = t => `<form data-f="trip" data-id="${esc(t?.id || '')}"><div class="fd"><label for="tN">這趟叫什麼</label><input type="text" id="tN" maxlength="30" autocomplete="off" placeholder="例：新年東京行" value="${esc(t?.name || '')}"></div><div class="fd"><b>出發</b>${dsel('s', t?.start || plus(today(), 7))}</div><div class="fd"><b>回來</b>${dsel('e', t?.end || plus(today(), 11))}</div><p class="msg" role="alert"></p><button class="btn" type="submit">${t ? '儲存' : '開始排行程'}</button></form>`;
const strip = t => { const c = day(t), l = days(t), lost = t.stops.filter(s => !l.includes(s.d)).length; return `<div class="dg">${l.map(d => `<button type="button" data-day="${d}" aria-pressed="${d === c}"${at(t, d).length ? ' class="has"' : ''}><small>${wd(d)}</small><b>${md(d)}</b></button>`).join('')}</div>${lost ? `<button type="button" class="cp lost" data-day="" aria-pressed="${c === ''}">還沒決定哪一天 ${lost}</button>` : ''}`; };
const inDay = t => { const d = day(t), l = days(t); return d === '' ? t.stops.filter(s => !l.includes(s.d)) : at(t, d); };
const gmap = (a, b) => { const q = s => encodeURIComponent(loc(s) ? s.lat + ',' + s.lng : s.name); return `https://www.google.com/maps/dir/?api=1&origin=${q(a)}&destination=${q(b)}&travelmode=transit`; };
const gone = s => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc(s) ? s.lat + ',' + s.lng : s.name)}`;
const VT = {
  行程(t) {
    const l = inDay(t), d = day(t);
    return `${strip(t)}<h2 class="area">${d === '' ? '還沒決定哪一天' : `${md(d)} 星期${wd(d)}`}<small>${l.length ? l.length + ' 個' : ''}</small></h2>${l.length ? `<ol class="stp">${l.map((s, i) => `<li><span class="no">${i + 1}</span><button type="button" class="sn" data-stop="${s.id}"><b>${s.t ? `<time>${s.t}</time>` : ''}${esc(s.name)}</b>${s.note ? `<small>${esc(s.note)}</small>` : ''}</button><span class="ud"><button type="button" data-mv="-1" data-v="${s.id}" aria-label="往前移"${i ? '' : ' disabled'}>${ic('up')}</button><button type="button" data-mv="1" data-v="${s.id}" aria-label="往後移"${i < l.length - 1 ? '' : ' disabled'}>${ic('down')}</button></span>${i < l.length - 1 && d !== '' ? `<a class="leg" href="${gmap(s, l[i + 1])}" target="_blank" rel="noopener">怎麼去下一個</a>` : ''}</li>`).join('')}</ol>` : `<div class="none"><b>${d === '' ? '都排好了' : '這天還是空的'}</b><p>可以從熱門地點、店家、活動裡挑，或自己打字。</p></div>`}<div class="act"><button type="button" class="btn" data-p="add">${ic('plus')}加地點</button></div>`;
  },
  地圖(t) {
    const l = inDay(t), n = l.filter(loc).length;
    return `${strip(t)}<div id="map" class="map"><p class="note mid">${n ? '地圖讀取中' : '這天還沒有標出位置的地點'}</p></div>${l.length ? `<ol class="stp sm">${l.map((s, i) => `<li><span class="no${loc(s) ? '' : ' off'}">${i + 1}</span><button type="button" class="sn" data-stop="${s.id}"><b>${esc(s.name)}</b>${loc(s) ? '' : '<small>沒有位置，點進去可以找</small>'}</button><a class="leg" href="${gone(s)}" target="_blank" rel="noopener">開地圖</a></li>`).join('')}</ol>` : ''}<div class="act">${n > 2 ? `<button type="button" class="btn s" data-p="near">${undo && undo.d === day(t) ? '復原順序' : '照距離排順序'}</button>` : ''}<button type="button" class="btn s" data-p="add">${ic('plus')}加地點</button></div>${n > 2 ? '<p class="note">照直線距離排，有寫時間的不會動。實際車程請看「怎麼去下一個」。</p>' : ''}`;
  },
  行事曆(t) {
    // 只畫這趟碰到的那幾週，不用滑過整個月
    const l = days(t), c = day(t) || l[0], ev = evs(c), mine = at(t, c), a = plus(t.start, -new Date(t.start + 'T00:00:00Z').getUTCDay()), n = Math.ceil((gap(a, t.end) + 1) / 7) * 7;
    return `<div class="cal">${DOW.map(x => `<span>${x}</span>`).join('')}${Array.from({ length: n }, (_, i) => { const d = plus(a, i), k = at(t, d).length, x = i === 0 || d.endsWith('-01') ? md(d) : +d.slice(8); return l.includes(d) ? `<button type="button" data-day="${d}" aria-pressed="${d === c}" aria-label="${md(d)}，${k} 個行程"><b>${x}</b><small>${k ? k + ' 個' : ''}</small></button>` : `<em>${x}</em>`; }).join('')}</div>
<h2 class="area">${md(c)} 星期${wd(c)}</h2>${mine.length ? `<ul class="ev">${mine.map(s => `<li><button type="button" class="sn" data-stop="${s.id}"><b>${s.t ? `<time>${s.t}</time>` : ''}${esc(s.name)}</b></button></li>`).join('')}</ul>` : '<p class="note">這天還沒排。</p>'}
${ev.length ? `<h2 class="area">這天東京有的活動<small>${ev.length} 個</small></h2>${A.pager('ev-' + c, ev, 5, x => `<li><a href="#info-${x.id}">${T2(x.title)}<small>${A.span(x)}</small></a><button type="button" class="btn s" data-toplan="info" data-v="${x.id}">排進去</button></li>`, 'ev', '個')}` : ''}
<h2 class="area">放進手機的行事曆</h2><p class="note">下載後打開，就會把整趟行程加進手機內建的行事曆。之後改行程要再下載一次。</p><div class="act"><button type="button" class="btn s" data-p="ics">下載行事曆檔</button></div>`;
  },
  清單(t) {
    const ok = t.list.filter(i => i.ok).length, yen = t.list.filter(i => i.g === BUY).reduce((n, i) => n + (byId(D.items, i.ref)?.price || 0), 0);
    return `<div class="prg"><p><b>${ok}</b> / ${t.list.length} 準備好了</p><i><u style="width:${t.list.length ? ok / t.list.length * 100 : 0}%"></u></i><button type="button" class="cp" data-p="rest" aria-pressed="${rest}">只看還沒好的</button></div>${GR.map(([g], gi) => { const a = t.list.filter(i => i.g === g), l = rest ? a.filter(i => !i.ok) : a, x = a.filter(i => i.ok).length; return `<details class="gp2" id="g-${gi}"${S['o' + gi] ?? gi === 0 ? ' open' : ''}><summary><b>${g}</b><small>${a.length ? x === a.length ? '好了' : `${x} / ${a.length}` : '空的'}</small>${ic('down')}</summary><ul>${l.map(i => { const r = byId(D.items, i.ref); return `<li><label class="ck"><input type="checkbox" data-ok="${i.id}"${i.ok ? ' checked' : ''}><span>${esc(i.t)}${r ? `<small>${r.price.toLocaleString('en-US')} 日圓${A.RT() ? '，' + A.twd(r.price) : ''}</small>` : ''}</span></label><button type="button" class="x" data-rm="${i.id}" aria-label="拿掉 ${esc(i.t)}">${ic('close')}</button></li>`; }).join('')}</ul>${g === BUY && yen ? `<p class="note">有標價的合計 ${yen.toLocaleString('en-US')} 日圓${A.RT() ? '，' + A.twd(yen) : ''}</p>` : ''}<form data-f="item" data-g="${gi}"><input type="text" maxlength="60" autocomplete="off" placeholder="加一項" aria-label="${g}加一項"><button class="btn s" type="submit">加</button></form></details>`; }).join('')}`;
  },
  記事(t) {
    const l = [...t.memo].sort((a, b) => b.u - a.u);
    return `<div class="act" style="margin-top:0"><button type="button" class="btn" data-memo="">${ic('plus')}寫一則</button></div>${l.length ? A.pager('memo', l, 10, m => { const [a, ...b] = m.body.split('\n').filter(x => x.trim()); return `<button type="button" class="mem" data-memo="${m.id}"><b>${esc(a || '空白')}</b><small>${esc(b.join(' ').slice(0, 60))}</small></button>`; }, 'mems', '則') : '<div class="none"><b>還沒有記事</b><p>航班號碼、餐廳訂位、朋友要帶的東西，都可以寫在這裡。</p></div>'}<p class="note" style="margin-top:16px">不要寫密碼和完整卡號。</p>`;
  }
};
const evs = d => D.infos.filter(x => x.to && x.frm <= d && x.to >= d).sort((a, b) => (b.frm === d) - (a.frm === d) || (a.to < b.to ? -1 : 1));
V.plan = () => {
  const t = trip();
  if (!t) return `<div class="ph"><h1>我的行程</h1><p>排每天去哪、看地圖、記要帶和要買的東西。</p></div><div class="body"><div class="step">${`<h2>先開一趟</h2>${tform()}`}</div><p class="note" id="pst" style="margin-top:16px">${line()}</p></div>`;
  const n = gap(today(), t.start), c = check(t), len = gap(t.start, t.end) + 1;
  return `<div class="ph pl"><div class="pt"><div><h1>${esc(t.name)}</h1><p>${md(t.start)} 到 ${md(t.end)}，${len} 天${n > 0 ? `，還有 ${n} 天出發` : t.end >= today() ? '，旅行中' : ''}</p></div><button type="button" class="x" data-p="menu" aria-label="這趟的設定">${ic('more')}</button></div>
<button type="button" class="chk${c.length ? '' : ' good'}" data-p="check">${ic(c.length ? 'warn' : 'check')}<span>${c.length ? `有 ${c.length} 件事要看一下` : '檢查過，沒有漏掉的'}</span>${ic('down')}</button><div class="seg s5 s6t">${TB.map(b => `<button type="button" data-tab="${b[0]}" aria-pressed="${b[0] === tb || (tb === '行事曆' && b[0] === '行程')}">${ic(b[1])}${b[0]}</button>`).join('')}</div></div><div class="body">${tb === '行程' || tb === '行事曆' ? `<div class="sw2"><button type="button" data-tab="行程" aria-pressed="${tb === '行程'}">每天行程</button><button type="button" data-tab="行事曆" aria-pressed="${tb === '行事曆'}">月曆</button></div>` : ''}${(VT[tb] || VT['行程'])(t)}<p class="note" id="pst" style="margin-top:22px">${line()}</p></div>`;
};

/* ---- 地圖 ---- */
let lf = null, mp = null;
const lib = () => lf ??= new Promise((ok, no) => { const c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'lib/leaflet.css'; const s = document.createElement('script'); s.src = 'lib/leaflet.js'; s.onload = () => ok(window.L); s.onerror = () => { lf = null; no(); }; c.onload = c.onerror = () => document.head.append(s); document.head.append(c); });
const drawMap = async () => {
  const t = trip(), l = inDay(t), pts = l.map((s, i) => [s, i + 1]).filter(p => loc(p[0])); if (mp) { mp.remove(); mp = null; } if (!pts.length) return;
  let L; try { L = await lib(); } catch { const e = $('#map p'); if (e) e.textContent = '地圖讀不到，請確認網路'; return; }
  const e = $('#map'); if (!e || e._leaflet_id) return; e.innerHTML = ''; mp = L.map(e, { scrollWheelZoom: false });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(mp); mp.attributionControl.setPrefix('');
  const ll = pts.map(p => [p[0].lat, p[0].lng]); L.polyline(ll, { color: '#1f56b5', weight: 4, opacity: .55, dashArray: '2 9' }).addTo(mp);
  pts.forEach(([s, n]) => L.marker([s.lat, s.lng], { icon: L.divIcon({ className: 'pin', html: `<b>${n}</b>`, iconSize: [36, 36], iconAnchor: [18, 18] }), title: s.name }).addTo(mp).bindPopup(`<b>${n}. ${esc(s.name)}</b>${s.t ? '<br>' + esc(s.t) : ''}`));
  ll.length > 1 ? mp.fitBounds(ll, { padding: [38, 38], maxZoom: 16 }) : mp.setView(ll[0], 15);
};
const km = (a, b) => { const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371; };
const near = t => {
  const d = day(t), l = inDay(t); if (undo && undo.d === d) { const m = new Map(undo.ids.map((x, i) => [x, i])); order(t, l, [...l].sort((a, b) => (m.get(a.id) ?? 99) - (m.get(b.id) ?? 99))); undo = null; return toast('順序復原了'); }
  const free = l.filter((s, i) => i && loc(s) && !s.t); if (free.length < 2) return toast('有寫時間的不會動，沒有可以重排的'); const pool = [...free], out = []; let c = null;
  for (const s of l) { if (free.includes(s)) { pool.sort((a, b) => c ? km(c, a) - km(c, b) : 0); const n = pool.shift(); out.push(n); c = n; } else { out.push(s); if (loc(s)) c = s; } }
  undo = { d, ids: l.map(s => s.id) }; order(t, l, out); toast('照距離排好了');
};
const order = (t, l, out) => { let i = 0; t.stops = t.stops.map(s => l.includes(s) ? out[i++] : s); put(t); redraw(); };
const place = (t, s) => { t.stops = t.stops.filter(x => x.id !== s.id); const l = at(t, s.d); if (s.t) { const n = l.find(x => x.t && mins(x.t) > mins(s.t)); if (n) { t.stops.splice(t.stops.indexOf(n), 0, s); return; } } t.stops.push(s); };

/* ---- 加地點、改地點 ---- */
const cand = () => [...SPOTS.map(s => ({ k: s[1], name: s[0], lat: s[2], lng: s[3], x: '' })), ...D.places.map(p => ({ k: '店家', name: p.name, lat: GEO[p.id]?.[0], lng: GEO[p.id]?.[1], ref: 'shop:' + p.id, x: p.district + p.cat + p.ja })), ...D.infos.filter(x => x.to && !A.ended(x)).map(x => ({ k: '活動', name: x.title, ...infoGeo(x), ref: 'info:' + x.id, x: x.area + x.topic }))];
const infoGeo = x => { const p = (x.places || []).find(i => GEO[i]); return p ? { lat: GEO[p][0], lng: GEO[p][1] } : {}; };
let CL = [];
const pickRow = (c, k) => `<button type="button" data-cand="${CL.indexOf(c)}"><span>${esc(c.name)}</span>${k ? `<small>${c.k}</small>` : ''}</button>`;
const pickHtml = q => { const s = q.trim().toLowerCase(); if (!s) return [...new Set(CL.map(c => c.k))].map((k, i) => { const l = CL.filter(c => c.k === k); return `<details class="gp2"${i ? '' : ' open'}><summary><b>${k}</b><small>${l.length} 個</small>${ic('down')}</summary><div class="ops${k === '活動' ? '' : ' two2'}">${l.map(c => pickRow(c)).join('')}</div></details>`; }).join(''); const l = CL.filter(c => (c.name + c.x).toLowerCase().includes(s)); return `<div class="ops"><button type="button" data-own="1"><span>用「${esc(q.trim())}」新增</span><small>自己寫</small></button>${l.slice(0, 12).map(c => pickRow(c, 1)).join('')}</div>`; };
const addSheet = () => { CL = cand(); sheet('加地點', `<div class="fd"><input type="text" id="pQ" maxlength="60" autocomplete="off" placeholder="打名稱，或從下面挑" aria-label="地點名稱"></div><div id="pR">${pickHtml('')}</div>`, 'tall'); };
const TM = Array.from({ length: 48 }, (_, i) => { const n = (i + 10) % 48; return String(n >> 1).padStart(2, '0') + ':' + (n % 2 ? '30' : '00'); });
const stopSheet = s => {
  E = { ...s }; const t = byId(P.trips, s.tid) || trip(), l = days(t), old = !!byId(t.stops, s.id); E.tid = t.id; E.old = old; const r = refOf(s.ref), tm = s.t && !TM.includes(s.t) ? [s.t, ...TM] : TM;
  sheet(old ? '修改' : '加進行程', `<form data-f="stop"><div class="fd"><label for="eN">地點或要做的事</label><input type="text" id="eN" maxlength="60" autocomplete="off" value="${esc(s.name)}"></div>${!old && P.trips.length > 1 ? `<div class="fd"><label for="eT">哪一趟</label><select id="eT">${sorted().map(x => `<option value="${x.id}"${x.id === t.id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>` : ''}<div class="hf"><div class="fd"><label for="eD">哪一天</label><select id="eD">${dayOp(l, s.d)}</select></div><div class="fd"><label for="eM">幾點</label><select id="eM"><option value="">不定</option>${tm.map(x => `<option${x === s.t ? ' selected' : ''}>${x}</option>`).join('')}</select></div></div>${r ? `<p class="note">${s.ref.startsWith('shop:') ? `平常 ${esc(r.hours)}。新年 ${esc(r.newyear)}` : `活動期間 ${esc(A.span(r))}`}</p>` : ''}<div class="fd"><label for="eO">備註</label><textarea id="eO" rows="2" maxlength="500" placeholder="訂位號碼、要買什麼">${esc(s.note)}</textarea></div><div id="eL">${locHtml()}</div><p class="msg" role="alert"></p><button class="btn" type="submit">${old ? '儲存' : '排進去'}</button></form>${old ? `<button type="button" class="lnk red" data-p="rmstop">刪掉這個地點</button>` : ''}`, 'tall');
};
const dayOp = (l, d) => `<option value="">還沒決定</option>${l.map(x => `<option value="${x}"${x === d ? ' selected' : ''}>${md(x)} 星期${wd(x)}</option>`).join('')}`;
const locHtml = () => `<div class="loc"><span>${ic('map')}${loc(E) ? '地圖上有標位置' : '還沒有位置'}</span><button type="button" class="btn s" data-p="geo">${loc(E) ? '重新找' : '用名稱找位置'}</button>${loc(E) ? '<button type="button" class="lnk" data-p="noloc">拿掉</button>' : ''}</div>`;
const geoFind = async b => {
  const q = $('#eN').value.trim(); if (!q) return toast('先寫地點名稱'); b.disabled = true; b.textContent = '找位置中';
  try { const r = await fetch('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q, format: 'jsonv2', limit: 5, countrycodes: 'jp', 'accept-language': 'zh-TW,ja' })); if (!r.ok) throw 0; geoL = await r.json(); $('#eL').innerHTML = geoL.length ? `<p class="note">選對的那一個（資料 © OpenStreetMap）</p><div class="ops">${geoL.map((g, i) => `<button type="button" data-geo="${i}"><span>${esc(g.name || g.display_name.split(',')[0])}</span><small>${esc(g.display_name.split(/[,、]\s*/).slice(1, 5).map(x => x.split('/').pop()).join(' '))}</small></button>`).join('')}</div>` : `<p class="note">找不到「${esc(q)}」。換日文店名或附近車站再試，沒有位置也可以存。</p>${locHtml()}`; }
  catch { $('#eL').innerHTML = `<p class="note">現在連不到地圖，等一下再試。沒有位置也可以存。</p>${locHtml()}`; }
};
const fresh = (t, o) => stopSheet({ id: rid(), tid: t.id, d: day(t), t: '', name: '', note: '', ...o });
let nxt = null; const needTrip = f => { const t = trip(); if (t) return f(t); nxt = f; sheet('先開一趟行程', tform()); };
const mk = m => 'm:' + (m?.id || trip()?.id || '');
const memoSheet = m => sheet(m ? '記事' : '寫一則', `<form data-f="memo" data-id="${m?.id || ''}"><div class="fd"><textarea id="mB" rows="8" maxlength="3000" aria-label="內容" placeholder="第一行會當標題">${esc(A.DR.get(mk(m)) || m?.body || '')}</textarea></div><button class="btn" type="submit">儲存</button></form>${m ? `<button type="button" class="lnk red" data-rmmemo="${m.id}">刪掉這則</button>` : ''}`, 'tall');

/* ---- 匯出 ---- */
const ics = t => {
  const e = s => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1'), z = d => d.replace(/-/g, ''), st = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const fold = s => { const o = []; let l = '', n = 0; for (const c of s) { const b = new TextEncoder().encode(c).length; if (n + b > 73) { o.push(l); l = ' '; n = 1; } l += c; n += b; } o.push(l); return o.join('\r\n'); };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//japan-info//plan//ZH', 'CALSCALE:GREGORIAN', 'BEGIN:VTIMEZONE', 'TZID:Asia/Tokyo', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0900', 'TZOFFSETTO:+0900', 'TZNAME:JST', 'END:STANDARD', 'END:VTIMEZONE'];
  const ev = (id, a, b, s, n, g) => L.push('BEGIN:VEVENT', `UID:${id}@japan-info`, `DTSTAMP:${st}`, a, b, `SUMMARY:${e(s)}`, ...(n ? [`DESCRIPTION:${e(n)}`] : []), ...(g ? [`LOCATION:${e(s)}`, `GEO:${g}`] : []), 'END:VEVENT');
  ev(t.id, `DTSTART;VALUE=DATE:${z(t.start)}`, `DTEND;VALUE=DATE:${z(plus(t.end, 1))}`, t.name);
  const ds = days(t); for (const s of t.stops) if (ds.includes(s.d)) { const g = loc(s) ? `${s.lat};${s.lng}` : ''; if (s.t) { const [h, m] = s.t.split(':').map(Number), q = h * 60 + m + 60, f = n => String(n).padStart(2, '0'); ev(s.id, `DTSTART;TZID=Asia/Tokyo:${z(s.d)}T${f(h)}${f(m)}00`, `DTEND;TZID=Asia/Tokyo:${z(plus(s.d, q >= 1440 ? 1 : 0))}T${f(Math.floor(q / 60) % 24)}${f(q % 60)}00`, s.name, s.note, g); } else ev(s.id, `DTSTART;VALUE=DATE:${z(s.d)}`, `DTEND;VALUE=DATE:${z(plus(s.d, 1))}`, s.name, s.note, g); }
  L.push('END:VCALENDAR'); return L.map(fold).join('\r\n') + '\r\n';
};
const text = t => `${t.name}（${md(t.start)} 到 ${md(t.end)}）\n` + days(t).map(d => `\n${md(d)} 星期${wd(d)}\n` + (at(t, d).map(s => `・${s.t ? s.t + ' ' : ''}${s.name}`).join('\n') || '・還沒排')).join('\n');

/* ---- 用連結分享：整趟行程壓進網址裡，不經過伺服器 ---- */
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const pack = async (t, notes) => { const ds = days(t), raw = new TextEncoder().encode(JSON.stringify([1, t.name, t.start, t.end, t.stops.map(s => [ds.indexOf(s.d), s.t || 0, s.name, notes && s.note || 0, s.ref || 0, loc(s) ? [s.lat, s.lng] : 0])])); if (!window.CompressionStream) return 'j' + b64(raw); return 'z' + b64(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())); };
const unpack = async (k, s) => {
  let raw = un64(s); if (k === 'z') { const r = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), o = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; if ((n += value.length) > 200000) { r.cancel(); throw 0; } o.push(value); } raw = new Uint8Array(await new Blob(o).arrayBuffer()); }
  const j = JSON.parse(new TextDecoder().decode(raw)), D8 = /^\d{4}-\d\d-\d\d$/, tx = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', num = (x, m) => typeof x === 'number' && Math.abs(x) <= m; if (j[0] !== 1 || !D8.test(j[2]) || !D8.test(j[3]) || !(gap(j[2], j[3]) >= 0) || gap(j[2], j[3]) >= MAX || !Array.isArray(j[4])) throw 0;
  const t = { name: tx(j[1], 30) || '日本行', start: j[2], end: j[3] }, ds = days(t); t.stops = j[4].slice(0, 300).filter(Array.isArray).map((x, i) => ({ id: 's' + i, d: ds[x[0]] || '', t: /^\d\d:\d\d$/.test(x[1]) ? x[1] : '', name: tx(x[2], 60) || '地點', note: tx(x[3], 500), ref: /^(shop|info):[a-z0-9-]{1,40}$/.test(x[4]) ? x[4] : '', ...(Array.isArray(x[5]) && num(x[5][0], 90) && num(x[5][1], 180) ? { lat: x[5][0], lng: x[5][1] } : {}) })); return t;
};
let SH = { key: '', trip: null, bad: 0 };
V.shared = (k, s) => {
  if (SH.key !== k + s) { SH = { key: k + s, trip: null, bad: 0 }; const me = SH; unpack(k, s).then(t => { me.trip = t; }).catch(() => { me.bad = 1; }).then(() => { if (SH === me && A.cur().startsWith('trip-')) redraw(); }); }
  const t = SH.trip; if (!t) return `<div class="ph"><h1>${SH.bad ? '這個連結打不開' : '行程讀取中'}</h1>${SH.bad ? '<p>連結可能沒有貼完整，請對方再傳一次。</p>' : ''}</div><div class="body">${SH.bad ? '<div class="act"><a class="btn" href="#plan">排我的行程</a></div>' : ''}</div>`;
  const li = l => `<ol class="stp">${l.map((s, i) => `<li><span class="no">${i + 1}</span><div class="sn"><b>${s.t ? `<time>${s.t}</time>` : ''}${esc(s.name)}</b>${s.note ? `<small>${esc(s.note)}</small>` : ''}</div><a class="leg" style="grid-column:3" href="${gone(s)}" target="_blank" rel="noopener">開地圖</a></li>`).join('')}</ol>`, un = t.stops.filter(s => !s.d), ds = days(t).filter(d => at(t, d).length);
  return `<div class="ph"><p class="note">朋友分享的行程</p><h1>${esc(t.name)}</h1><p>${md(t.start)} 到 ${md(t.end)}，${gap(t.start, t.end) + 1} 天，${t.stops.length} 個地點</p><div class="act" style="margin-bottom:0"><button type="button" class="btn" data-p="keep">${ic('plan')}存成我的行程</button></div></div><div class="body">${ds.map((d, i) => `<details class="gp2" id="sd-${i}"${i < 2 ? ' open' : ''}><summary><b>${md(d)} 星期${wd(d)}</b><small>${at(t, d).length} 個</small>${ic('down')}</summary>${li(at(t, d))}</details>`).join('')}${un.length ? `<h2 class="area">還沒決定哪一天</h2>${li(un)}` : ''}<p class="note" style="margin-top:18px">內容是分享的人自己排的，本站沒有查證。</p></div>`;
};

/* ---- 動作 ---- */
const sure = (b, x) => { if (b.classList.contains('sure')) return true; b.classList.add('sure'); b.textContent = x; };
hook.click.push((d, b) => {
  const t = trip();
  if (d.tab) { tb = d.tab; A.st.n = {}; redraw(); if (scrollY > 260) scrollTo(0, 0); return true; }
  if ('day' in d) { dy = d.day; redraw(); return true; }
  if (d.stop) { stopSheet({ ...byId(t.stops, d.stop), tid: t.id }); return true; }
  if (d.mv) { const l = inDay(t), i = l.findIndex(s => s.id === d.v), o = [...l]; [o[i], o[i + +d.mv]] = [o[i + +d.mv], o[i]]; undo = null; order(t, l, o); ($(`[data-mv="${d.mv}"][data-v="${d.v}"]:not(:disabled)`) || $(`[data-mv][data-v="${d.v}"]:not(:disabled)`))?.focus({ preventScroll: true }); return true; }
  if (d.cand) { const c = CL[+d.cand], r = refOf(c.ref); fresh(t, { name: c.name.slice(0, 60), lat: c.lat, lng: c.lng, ref: c.ref, ...(c.ref?.startsWith('info:') ? { d: fitDay(t, r) } : {}) }); return true; }
  if (d.own) { fresh(t, { name: $('#pQ').value.trim() }); return true; }
  if (d.geo) { const g = geoL[+d.geo]; E.lat = +(+g.lat).toFixed(5); E.lng = +(+g.lon).toFixed(5); $('#eL').innerHTML = locHtml(); return true; }
  if (d.toplan) { needTrip(t => { const k = d.toplan, x = k === 'shop' ? byId(D.places, d.v) : byId(A.ALL, d.v); const day0 = A.cur() === 'plan' ? day(t) : k === 'info' ? fitDay(t, x) : ''; fresh(t, { name: (x.name || x.title).slice(0, 60), ref: k + ':' + d.v, d: day0, ...(k === 'shop' ? GEO[d.v] ? { lat: GEO[d.v][0], lng: GEO[d.v][1] } : {} : infoGeo(x)) }); }); return true; }
  if (d.tobuy) { needTrip(t => { if (t.list.some(i => i.ref === d.tobuy)) return toast('已經在要買清單裡了'); t.list.push({ id: rid(), g: BUY, t: byId(D.items, d.tobuy).name, ok: 0, ref: d.tobuy }); put(t); toast(`加到「${t.name}」的要買清單`); }); return true; }
  if (d.rm) { t.list = t.list.filter(i => i.id !== d.rm); put(t); redraw(); return true; }
  if ('memo' in d) { memoSheet(byId(t.memo, d.memo)); return true; }
  if (d.rmmemo) { if (sure(b, '再按一次刪掉')) { const i = t.memo.findIndex(m => m.id === d.rmmemo), o = t.memo[i]; t.memo = t.memo.filter(m => m !== o); A.DR.set('m:' + d.rmmemo); put(t); shut(); redraw(); toast('刪掉了', () => { const n = P.trips.find(x => x.id === t.id); if (!n) return; n.memo.splice(i, 0, o); put(n); redraw(); toast('拿回來了'); }); } return true; }
  if (d.trip) { setS({ cur: d.trip }); dy = null; undo = null; shut(); redraw(); return true; }
  if (d.see) { const c = check(t)[+d.see - 1]; tb = c.tab; if (c.d != null) dy = c.d; shut(); redraw(); return true; }
  switch (d.p) {
    case 'add': addSheet(); break;
    case 'near': near(t); break;
    case 'rest': rest = !rest; redraw(); break;
    case 'geo': geoFind(b); break;
    case 'noloc': E.lat = E.lng = null; $('#eL').innerHTML = locHtml(); break;
    case 'rmstop': if (sure(b, '再按一次刪掉')) { const i = t.stops.findIndex(s => s.id === E.id), o = t.stops[i]; t.stops = t.stops.filter(s => s !== o); put(t); shut(); redraw(); toast('刪掉了', () => { const n = P.trips.find(x => x.id === t.id); if (!n) return; n.stops.splice(i, 0, o); put(n); redraw(); toast('拿回來了'); }); } break;
    case 'check': { const c = check(t); sheet('有沒有漏掉', c.length ? `<div class="ops">${c.map((x, i) => `<button type="button" data-see="${i + 1}"><span>${esc(x.x)}</span>${x.note ? `<small>${esc(x.note)}</small>` : ''}</button>`).join('')}</div>` : '<p>班機、住宿、每天行程和要帶的東西都有了。出發前一天再看一次。</p>'); break; }
    case 'menu': sheet(t.name, `<div class="ops"><button type="button" data-p="edit"><span>改名稱和日期</span></button><button type="button" data-p="link"><span>用連結分享這趟</span><small>對方打開就能看，也能存成自己的</small></button><button type="button" data-p="share"><span>複製整趟行程文字</span><small>貼到 LINE 直接看</small></button><button type="button" data-p="reg"><span>登記到「誰在日本」</span><small>日期會先幫你填好</small></button>${P.trips.length > 1 ? sorted().filter(x => x !== t).map(x => `<button type="button" data-trip="${x.id}"><span>換到：${esc(x.name)}</span><small>${md(x.start)} 到 ${md(x.end)}</small></button>`).join('') : ''}<button type="button" data-p="new"><span>再開一趟</span></button><button type="button" data-p="rmtrip" class="red">刪掉這趟</button></div>`); break;
    case 'edit': sheet('改名稱和日期', tform(t)); break;
    case 'new': if (P.trips.length >= 20) toast('最多 20 趟，先刪掉舊的'); else sheet('再開一趟', tform()); break;
    case 'reg': A.st.form = { ...A.blank(), start: t.start, end: t.end }; shut(); go('join'); break;
    case 'link': sheet('用連結分享這趟', `<p>會分享每天的地點和時間。清單、記事不會給。</p><label class="ck"><input type="checkbox" id="lkN"><span>連備註一起給</span></label><p class="note">拿到連結的人都看得到，備註裡有訂位號碼或住址就不要勾。之後改了行程，要再分享一次新的連結。</p><button type="button" class="btn" data-p="mklink">${ic('send')}做連結</button>`); break;
    case 'mklink': b.disabled = true; pack(t, $('#lkN').checked).then(s => { const u = location.origin + location.pathname + '#trip-' + s; shut(); if (u.length > 4000) toast('地點很多，連結會很長，有些 App 可能貼不完整'); A.share(t.name, `${t.name}（${md(t.start)} 到 ${md(t.end)}）`, u); }, () => { b.disabled = false; toast('這支手機做不出連結，請改用複製文字'); }); break;
    case 'keep': { if (P.trips.length >= 20) { toast('最多 20 趟，先刪掉舊的'); break; } const s = SH.trip, n = { id: rid(), name: s.name, start: s.start, end: s.end, stops: s.stops.map(x => ({ ...x, id: rid() })), list: GR.flatMap(([g, l]) => l.map(x => ({ id: rid(), g, t: x, ok: 0 }))), memo: [] }; P.trips.push(n); setS({ cur: n.id }); tb = '行程'; dy = null; put(n); toast('存成你的行程了'); go('plan'); break; }
    case 'share': Promise.resolve(navigator.clipboard?.writeText(text(t)) ?? Promise.reject()).then(() => { shut(); toast('複製好了'); }, () => sheet('長按文字選取', `<pre class="cpy">${esc(text(t))}</pre>`)); break;
    case 'rmtrip': if (sure(b, '再按一次，整趟刪掉')) { P.del[t.id] = now(); P.trips = P.trips.filter(x => x !== t); setS({ cur: '' }); dy = null; put(); shut(); redraw(); toast('整趟刪掉了', () => { delete P.del[t.id]; P.trips.push(t); setS({ cur: t.id }); dy = null; put(t); redraw(); toast('拿回來了'); }); } break;
    case 'ics': { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics(t)], { type: 'text/calendar;charset=utf-8' })); a.download = 'japan-trip.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('下載好後點開就能加入'); break; }
    default: return false;
  }
  return true;
});
const fitDay = (t, x) => { const l = days(t), c = l.includes(dy) ? dy : ''; const ok = d => (!x.frm || d >= x.frm) && (!x.to || d <= x.to); return c && ok(c) ? c : l.find(ok) || ''; };
hook.change.push(e => {
  if (e.dataset.pd) { const k = e.closest('.dt').dataset.k, v = rd(k), f = e.closest('form'), next = x => (+x.slice(0, 4) + 1) + x.slice(4), was = e.dataset.pd; let n = v; if (was !== 'y' && k === 's' && gap(v, today()) > 180) n = next(v); if (was !== 'y' && k === 'e' && v < rd('s') && gap(rd('s'), next(v)) < 200) n = next(v); const w = (q, x) => { const box = $(`.dt[data-k="${q}"]`, f), tmp = document.createElement('div'); tmp.innerHTML = dsel(q, x); box.querySelectorAll('select').forEach((s, i) => { const nw = tmp.querySelectorAll('select')[i]; if (s !== e && s.innerHTML !== nw.innerHTML) s.innerHTML = nw.innerHTML; if (s.value !== nw.value) s.value = nw.value; }); }; w(k, n); if (k === 's' && rd('e') < n) w('e', plus(n, 4)); return true; }
  if (e.dataset.ok) { const t = trip(), i = byId(t.list, e.dataset.ok); i.ok = e.checked ? 1 : 0; put(t); setTimeout(redraw, rest ? 350 : 0); return true; }
  if (e.id === 'eT') { const t = byId(P.trips, e.value); E.tid = t.id; $('#eD').innerHTML = dayOp(days(t), refOf(E.ref) && E.ref.startsWith('info:') ? fitDay(t, refOf(E.ref)) : ''); return true; }
});
hook.input.push(e => { if (e.id === 'mB') A.DR.set(mk(byId(trip().memo, e.form.dataset.id)), e.value); if (e.id === 'pQ') $('#pR').innerHTML = pickHtml(e.value); });
hook.submit.push(f => {
  const k = f.dataset.f, er = x => { $('.msg', f).textContent = x; };
  if (k === 'trip') {
    const start = rd('s'), end = rd('e'); if (end < start) { er('回來的日子比出發早，請再看一次。'); return true; } if (gap(start, end) >= MAX) { er(`一趟最長 ${MAX} 天，請分成兩趟。`); return true; }
    const name = $('#tN').value.trim() || `${md(start)} 日本行`, o = byId(P.trips, f.dataset.id); let t = o;
    if (o) Object.assign(o, { name, start, end }); else { t = { id: rid(), name, start, end, stops: [], list: GR.flatMap(([g, l]) => l.map(x => ({ id: rid(), g, t: x, ok: 0 }))), memo: [] }; P.trips.push(t); setS({ cur: t.id }); tb = '行程'; }
    dy = null; put(t); const g = nxt; nxt = null; shut(); if (g && !o) g(t); else { redraw(); if (!o) scrollTo(0, 0); } return true;
  }
  if (k === 'stop') {
    const name = $('#eN').value.trim(); if (!name) { er('請寫地點名稱。'); return true; } const t = byId(P.trips, E.tid); if (!E.old && t.stops.length >= 300) { er('一趟最多 300 個地點。'); return true; }
    const s = { id: E.id, d: $('#eD').value, t: $('#eM').value, name, note: $('#eO').value.trim(), ref: E.ref || '', ...(loc(E) ? { lat: E.lat, lng: E.lng } : {}) }, o = byId(t.stops, s.id);
    if (o && o.d === s.d && o.t === s.t) t.stops[t.stops.indexOf(o)] = s; else place(t, s); undo = null; put(t); shut();
    if (A.cur() === 'plan') { dy = s.d; redraw(); } toast(E.old ? '改好了' : `排進「${t.name}」${s.d ? md(s.d) : ''}`); return true;
  }
  if (k === 'item') { const i = $('input', f), t = trip(), v = i.value.trim(); if (v) { t.list.push({ id: rid(), g: GR[+f.dataset.g][0], t: v, ok: 0 }); put(t); const g = f.dataset.g; redraw(); $(`form[data-g="${g}"] input`)?.focus({ preventScroll: true }); } return true; }
  if (k === 'memo') { const t = trip(), v = $('#mB').value.trim(), m = byId(t.memo, f.dataset.id); A.DR.set(mk(m)); if (v) { if (m) Object.assign(m, { body: v, u: now() }); else t.memo.push({ id: rid(), body: v, u: now() }); put(t); } shut(); redraw(); return true; }
});
$('#view').addEventListener('toggle', e => { const m = /^g-(\d)$/.exec(e.target.id || ''); if (m) setS({ ['o' + m[1]]: e.target.open }); }, true);
hook.show.push(h => { if (h === 'plan' && tb === '地圖' && trip()) drawMap(); });
A.PL = { trip, put, VT, rid, dsel, rd, days, tab: () => tb };
$('#sheet').addEventListener('close', () => { nxt = null; });
if (on()) A.syncPlan();
Object.assign(A, { planTest: { pack, unpack, check, ics, merge, get: () => P } });
})();
