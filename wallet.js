/* 我的行程裡的「訂位」和「記帳」：機票、住宿可以一鍵複製；開銷分類統計。
   資料放在那一趟行程裡（t.book、t.cost），只存在使用者的手機；用連結分享行程時不會帶出去。 */
(() => {
'use strict';
const A = window.JPA, PL = A.PL;
const { $, esc, ic, md, wd, gap, today, toast, redraw, sheet, shut, hook, byId } = A;
const { trip, put, VT, rid, dsel, rd, days } = PL;
const half = v => String(v ?? '').replace(/[０-９：]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).trim();
const yenOf = v => { const s = half(v).replace(/[,，\s¥￥円日圓元]/g, ''); return /^\d{1,8}$/.test(s) ? +s : NaN; };
const timeOf = v => { const s = half(v).replace(/[.．點時]/g, ':').replace(/分/g, ''); if (!s) return ''; const m = /^(\d{1,2}):?(\d{2})$/.exec(s); return m && +m[1] < 24 && +m[2] < 60 ? m[1].padStart(2, '0') + ':' + m[2] : null; };
const Y = n => '¥' + Math.round(n).toLocaleString('en-US');
const NT = n => { const r = A.RT(); return r ? '約台幣 ' + Math.round(n * r.v).toLocaleString('en-US') + ' 元' : ''; };
const copy = (t, m) => Promise.resolve(navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => toast(m || '複製好了'), () => sheet('長按選取來複製', `<pre class="cpy">${esc(t)}</pre>`));
const dw = d => `${md(d)}（${wd(d)}）`;
const fd = (id, label, html) => `<div class="fd"><label for="${id}">${label}</label>${html}</div>`;
const inp = (id, v, ph, max = 60) => `<input type="text" id="${id}" maxlength="${max}" autocomplete="off" value="${esc(v || '')}" placeholder="${esc(ph || '')}">`;
const sel = (id, l, v) => `<select id="${id}">${l.map(o => { const [a, b] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(b)}</option>`; }).join('')}</select>`;
const val = id => $('#' + id)?.value.trim() || '';

/* ================= 訂位 ================= */
const BK = { f: '機票', s: '住宿', t: '交通', o: '其他' }, LEG = ['去程', '回程', '轉機']; let bs = '';
const flightNo = s => { const m = /([A-Za-z][A-Za-z0-9]|[0-9][A-Za-z])\s?-?(\d{1,4})(?!\d)/.exec(s || ''); return m ? (m[1] + m[2]).toUpperCase() : ''; };
const AP = [['成田', '成田機場官網', 'https://www.narita-airport.jp/zh-tc/'], ['羽田', '羽田機場官網', 'https://tokyo-haneda.com/zh-CHT/flight/index.html'], ['桃園', '桃園機場官網', 'https://www.taoyuan-airport.com/']];
const sp = s => { const m = /^(\S+)\s+(.+)$/.exec(s || ''); return m ? [m[1], m[2]] : [s || '', '']; };
const row = (l, v, c = 1, i) => v ? `<div class="bkr"><small>${i ? ic(i) : ''}${l}</small><span>${esc(v)}</span>${c ? `<button type="button" class="btn s" data-cpy="${esc(v)}">${ic('copy')}複製</button>` : ''}</div>` : '';
const nights = b => b.d && b.e && b.e > b.d ? `，${gap(b.d, b.e)} 晚` : '';
const bkText = (b, sec = true) => (b.k === 'f' ? [`${b.leg} ${b.no}`, `${dw(b.d)} ${b.dep || ''}${b.arr ? ' → ' + b.arr : ''}`.trim(), [b.from, b.to].filter(Boolean).join(' → '), b.code && '訂位代號 ' + b.code, b.note]
  : b.k === 's' ? [b.name, b.addr, b.tel && '電話 ' + b.tel, `入住 ${dw(b.d)}${b.e ? '，退房 ' + dw(b.e) : ''}`, b.code && '訂房代號 ' + b.code, sec && b.key && '門鎖密碼或入住碼 ' + b.key, sec && b.wifi && 'Wi-Fi ' + b.wifi, sec && b.how && '怎麼入住：' + b.how, b.note]
  : b.k === 't' ? [b.name, `${dw(b.d)} ${b.tm || ''}`.trim(), [b.from, b.to].filter(Boolean).join(' → '), b.code && '訂位或兌換代號 ' + b.code, b.note]
  : [b.name, `${dw(b.d)} ${b.tm || ''}`.trim(), b.addr, b.code && '訂位代號 ' + b.code, b.note]).filter(Boolean).join('\n');
const bkCard = b => { const ed = `<button type="button" class="x" data-bk="${b.id}" aria-label="修改">${ic('join')}</button>`, all = `<button type="button" class="btn s" data-bkall="${b.id}">${ic('copy')}複製整筆</button>`;
  if (b.k === 'f') { const [f1, f2] = sp(b.from), [t1, t2] = sp(b.to); return `<article class="bk tk"><header class="tkh"><span>${esc(b.leg)}</span><b>${esc(b.no)}</b><time>${dw(b.d)}</time>${ed}</header><div class="tkm"><div><small>出發</small><b>${esc(f1 || '還沒填')}</b><small>${esc(f2)}</small><strong>${b.dep || '--:--'}</strong></div><i>${ic('plane')}</i><div class="r"><small>抵達</small><b>${esc(t1 || '還沒填')}</b><small>${esc(t2)}</small><strong>${b.arr || '--:--'}</strong></div></div><div class="tks"></div><div class="tkb">${row('訂位代號', b.code, 1, 'coupon')}${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}<div class="act">${flightNo(b.no) ? `<a class="btn s go" href="https://www.google.com/search?q=${encodeURIComponent(flightNo(b.no) + ' 航班狀態')}" target="_blank" rel="noopener">${ic('plane')}查登機門和有沒有延誤</a>` : ''}${AP.filter(a => (b.from + b.to).includes(a[0])).map(a => `<a class="btn s" href="${a[2]}" target="_blank" rel="noopener">${a[1]}</a>`).join('')}${all}</div></div></article>`; }
  if (b.k === 's') return `<article class="bk"><header><div class="bkh"><span class="bki">${ic('bed')}</span><div><h3>${esc(b.name)}</h3><p class="bkt">${dw(b.d)}${b.e ? ` 到 ${dw(b.e)}` : ''}${nights(b)}</p></div></div>${ed}</header>${row('地址', b.addr, 1, 'people')}${row('電話', b.tel, 1, 'phone')}${row('訂房代號', b.code, 1, 'coupon')}${row('門鎖密碼或入住碼', b.key, 1, 'key')}${row('Wi-Fi', b.wifi, 1, 'wifi')}${b.how ? `<div class="bkr"><small>${ic('door')}怎麼入住</small><span class="pre">${esc(b.how)}</span><button type="button" class="btn s" data-cpy="${esc(b.how)}">${ic('copy')}複製</button></div>` : ''}${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}<div class="act">${b.addr || b.name ? `<a class="btn s" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.addr || b.name)}" target="_blank" rel="noopener">${ic('map')}開地圖</a><button type="button" class="btn s" data-bkbig="${b.id}">放大給司機看</button>` : ''}<button type="button" class="btn s" data-cpy="${esc(b.name)}">${ic('copy')}複製名稱</button>${all}</div></article>`;
  if (b.k === 't') return `<article class="bk"><header><div class="bkh"><span class="bki t">${ic('route')}</span><div><h3>${esc(b.name)}</h3><p class="bkt">${dw(b.d)}${b.tm ? ` <b>${b.tm}</b>` : ''}</p></div></div>${ed}</header>${b.from || b.to ? `<p class="bkp">${esc([b.from, b.to].filter(Boolean).join(' → '))}</p>` : ''}${row('訂位或兌換代號', b.code, 1, 'coupon')}${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}<div class="act">${all}</div></article>`;
  return `<article class="bk"><header><div class="bkh"><span class="bki o">${ic('plan')}</span><div><h3>${esc(b.name)}</h3><p class="bkt">${dw(b.d)}${b.tm ? ` <b>${b.tm}</b>` : ''}</p></div></div>${ed}</header>${row('地址', b.addr, 1, 'people')}${row('訂位代號', b.code, 1, 'coupon')}${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}<div class="act">${b.addr ? `<a class="btn s" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.addr)}" target="_blank" rel="noopener">${ic('map')}開地圖</a>` : ''}${all}</div></article>`; };
const EMP = { f: ['把機票記在這裡', '班次和時間打一次，之後一眼就看到幾點飛、訂位代號也能直接複製。'], s: ['把住宿記在這裡', '名稱和地址打一次，入境卡要填、給司機看、傳給朋友，都按一下就好。門鎖密碼和 Wi-Fi 也能記。'], t: ['把交通票記在這裡', '機場快線、新幹線、機場巴士、租車，幾點、從哪到哪、兌換代號。'], o: ['其他訂位記在這裡', '餐廳、門票、體驗活動，時間和訂位代號。'] };
VT['訂位'] = t => { const B = [...(t.book || [])].sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.dep || a.tm || '') < (b.dep || b.tm || '') ? -1 : 1), n = k => B.filter(b => b.k === k).length;
  if (!BK[bs]) bs = Object.keys(BK).find(n) || 'f'; const l = B.filter(b => b.k === bs);
  return `<div class="sw2 s4">${Object.entries(BK).map(([k, v]) => `<button type="button" data-bs="${k}" aria-pressed="${k === bs}">${v}${n(k) ? `<small>${n(k)}</small>` : ''}</button>`).join('')}</div><div class="act" style="margin-top:0"><button type="button" class="btn" data-bkadd="1">${ic('plus')}加${BK[bs] === '其他' ? '一筆' : BK[bs]}</button>${B.length ? `<button type="button" class="btn w" data-bkshare="1">傳給同行的人</button>` : ''}</div>${l.length ? `<div class="bks">${l.map(bkCard).join('')}</div>` : `<div class="none"><b>${EMP[bs][0]}</b><p>${EMP[bs][1]}</p></div>`}`; };
const bkForm = (k, b) => { const t = trip(), d0 = b?.d || (k === 'f' && (t.book || []).some(x => x.k === 'f' && x.leg === '去程') ? t.end : t.start), del = b ? `<button type="button" class="lnk red" data-bkrm="${b.id}">刪掉這筆</button>` : '';
  const body = k === 'f' ? fd('bL', '去程還是回程', sel('bL', LEG, b?.leg || ((t.book || []).some(x => x.k === 'f' && x.leg === '去程') ? '回程' : '去程'))) + fd('bN', '航空公司和班次', inp('bN', b?.no, '例：長榮 BR198', 30)) + `<div class="fd"><label>哪一天</label>${dsel('bd', d0)}</div>` + `<div class="tw2">${fd('bT', '起飛', inp('bT', b?.dep, '例 08:50', 6))}${fd('bA', '抵達', inp('bA', b?.arr, '例 13:15', 6))}</div>` + fd('bF', '從哪裡飛', inp('bF', b?.from, '例：桃園 第2航廈', 30)) + fd('bO', '飛到哪裡', inp('bO', b?.to, '例：成田 第1航廈', 30)) + fd('bC', '訂位代號（可不填）', inp('bC', b?.code, '', 20)) + fd('bM', '備註（可不填）', inp('bM', b?.note, '例：行李 23 公斤、座位 32A', 80))
    : k === 's' ? fd('bN', '住宿名稱', inp('bN', b?.name, '照訂房信上的寫法貼上', 60)) + fd('bR', '地址', `<textarea id="bR" rows="3" maxlength="160" placeholder="日文或英文地址，貼上就好">${esc(b?.addr || '')}</textarea>`) + fd('bP', '電話（可不填）', inp('bP', b?.tel, '', 24)) + `<div class="fd"><label>入住</label>${dsel('bd', d0)}</div><div class="fd"><label>退房</label>${dsel('be', b?.e || t.end)}</div>` + fd('bC', '訂房代號（可不填）', inp('bC', b?.code, '', 24)) + fd('bK', '門鎖密碼或入住碼（可不填）', inp('bK', b?.key, '例：大門 1234#、房門 5678', 60)) + fd('bW', 'Wi-Fi 名稱和密碼（可不填）', inp('bW', b?.wifi, '例：Hotel_Guest / abcd1234', 80)) + fd('bH', '怎麼入住（可不填）', `<textarea id="bH" rows="3" maxlength="300" placeholder="例：鑰匙在一樓信箱、自助機掃訂房信的條碼">${esc(b?.how || '')}</textarea>`) + fd('bM', '備註（可不填）', inp('bM', b?.note, '例：15:00 後入住、含早餐', 80)) + '<p class="note">密碼只存在你的手機。傳給同行的人時，可以選要不要包含。</p>'
    : k === 't' ? fd('bN', '搭什麼', inp('bN', b?.name, '例：Skyliner、新幹線、機場巴士', 40)) + `<div class="fd"><label>哪一天</label>${dsel('bd', d0)}</div>` + fd('bT', '時間（可不填）', inp('bT', b?.tm, '例 14:20', 6)) + fd('bF', '從哪裡', inp('bF', b?.from, '例：成田機場 第1航廈', 30)) + fd('bO', '到哪裡', inp('bO', b?.to, '例：京成上野', 30)) + fd('bC', '訂位或兌換代號（可不填）', inp('bC', b?.code, '', 30)) + fd('bM', '備註（可不填）', inp('bM', b?.note, '例：6 號車 12A、要先換實體票', 80))
    : fd('bN', '訂了什麼', inp('bN', b?.name, '例：燒肉店晚餐、teamLab 門票', 40)) + `<div class="fd"><label>哪一天</label>${dsel('bd', d0)}</div>` + fd('bT', '時間（可不填）', inp('bT', b?.tm, '例 18:30', 6)) + fd('bR', '地址（可不填）', `<textarea id="bR" rows="2" maxlength="160">${esc(b?.addr || '')}</textarea>`) + fd('bC', '訂位代號（可不填）', inp('bC', b?.code, '', 24)) + fd('bM', '備註（可不填）', inp('bM', b?.note, '', 80));
  sheet((b ? '改' : '加') + (k === 'o' ? '其他訂位' : BK[k]), `<form data-f="book" data-k="${k}" data-id="${b?.id || ''}">${body}<p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>${del}`, 'tall'); };

/* ---- 做成一張圖，傳給同行的人 ---- */
const FH = '"Chiron GoRound TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', NS = '，。、；：！？）」』…,.!?)';
const wrapC = (c, s, w) => { const out = []; for (const para of String(s).split('\n')) { let cur = ''; for (const ch of [...para]) { if (c.measureText(cur + ch).width <= w || !cur || NS.includes(ch)) cur += ch; else { out.push(cur); cur = ch; } } out.push(cur); } return out; };
const sortB = t => [...(t.book || [])].sort((a, b) => ('fsto'.indexOf(a.k) - 'fsto'.indexOf(b.k)) || (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
let shot = null;
const bkImg = async (t, sec) => {
  const W = 1080, P = 48, X = P + 36, TW = W - X * 2, cv = document.createElement('canvas'), c = cv.getContext('2d'), ops = [], cards = []; let y = 0;
  await Promise.race([Promise.all([document.fonts.load('900 56px ' + FH, t.name), document.fonts.load('700 40px ' + FH, '住宿'), document.fonts.load('500 30px ' + FH, '住宿')]), new Promise(r => setTimeout(r, 4000))]).catch(() => {});
  const tx = (s, size, wt, col, after = 0) => { c.font = `${wt} ${size}px ${FH}`; for (const l of wrapC(c, s, TW)) { ops.push([l, size, wt, col, y + size]); y += Math.round(size * 1.42); } y += after; };
  const icons = [], bands = [], dash = [], free = [];
  const kv = (l, v, i) => { if (!v) return; if (i) icons.push([i, X, y + 2, 30, '#1f56b5']); c.font = `500 28px ${FH}`; ops.push([l, 28, 500, '#51607a', y + 28, i ? X + 40 : X]); y += 42; tx(v, 40, 700, '#14213d', 16); };
  const card = (fill, f) => { const y0 = y; y += 40; f(y0); y += 26; cards.push([y0, y, fill]); y += 24; };
  const put = (s, size, wt, col, yy, x, al) => free.push([s, size, wt, col, yy, x, al]);
  y = P; card('#1f56b5', () => { tx(t.name, 58, 900, '#fff', 6); tx(`${dw(t.start)} 到 ${dw(t.end)}　機票、住宿和訂位`, 32, 700, '#dbe7fb'); });
  for (const b of sortB(t)) card('#fff', y0 => {
    if (b.k === 'f') { const [f1, f2] = sp(b.from), [t1, t2] = sp(b.to), R = W - X;
      bands.push([y0, 96]); put(b.leg + '　' + b.no, 40, 900, '#fff', y0 + 62, X); put(dw(b.d), 34, 700, '#fff', y0 + 60, R, 'right'); y = y0 + 96 + 34;
      put('出發', 28, 500, '#51607a', y + 28, X); put('抵達', 28, 500, '#51607a', y + 28, R, 'right'); y += 44;
      put(f1 || '—', 58, 900, '#14213d', y + 56, X); put(t1 || '—', 58, 900, '#14213d', y + 56, R, 'right'); icons.push(['plane', W / 2 - 30, y + 2, 60, '#1f56b5', 90]); y += 76;
      if (f2 || t2) { put(f2, 30, 500, '#51607a', y + 30, X); put(t2, 30, 500, '#51607a', y + 30, R, 'right'); y += 46; }
      put(b.dep || '--:--', 66, 900, '#1f56b5', y + 64, X); put(b.arr || '--:--', 66, 900, '#1f56b5', y + 64, R, 'right'); y += 92;
      if (b.code || b.note) { dash.push(y); y += 30; kv('訂位代號', b.code, 'coupon'); if (b.note) tx(b.note, 32, 500, '#51607a'); } }
    else if (b.k === 's') { icons.push(['bed', X, y + 2, 34, '#1f56b5']); ops.push(['住宿', 30, 700, '#1f56b5', y + 30, X + 46]); y += 48; tx(b.name, 50, 900, '#14213d', 8); tx(`${dw(b.d)}${b.e ? ' 到 ' + dw(b.e) : ''}${nights(b)}`, 36, 700, '#14213d', 18); kv('地址', b.addr, 'people'); kv('電話', b.tel, 'phone'); kv('訂房代號', b.code, 'coupon'); if (sec) { kv('門鎖密碼或入住碼', b.key, 'key'); kv('Wi-Fi', b.wifi, 'wifi'); kv('怎麼入住', b.how, 'door'); } if (b.note) tx(b.note, 32, 500, '#51607a'); }
    else if (b.k === 't') { icons.push(['route', X, y + 2, 34, '#1f56b5']); ops.push(['交通', 30, 700, '#1f56b5', y + 30, X + 46]); y += 48; tx(b.name, 50, 900, '#14213d', 8); tx(`${dw(b.d)}　${b.tm || ''}`.trim(), 42, 700, '#14213d', 8); if (b.from || b.to) tx([b.from, b.to].filter(Boolean).join(' → '), 36, 500, '#14213d', 14); kv('訂位或兌換代號', b.code, 'coupon'); if (b.note) tx(b.note, 32, 500, '#51607a'); }
    else { icons.push(['plan', X, y + 2, 34, '#1f56b5']); ops.push(['訂位', 30, 700, '#1f56b5', y + 30, X + 46]); y += 48; tx(b.name, 50, 900, '#14213d', 8); tx(`${dw(b.d)}　${b.tm || ''}`.trim(), 42, 700, '#14213d', 14); kv('地址', b.addr, 'people'); kv('訂位代號', b.code, 'coupon'); if (b.note) tx(b.note, 32, 500, '#51607a'); } });
  tx(sec ? '裡面有密碼，只傳給同行的人。' : '用「日本資訊站」整理', 28, 500, '#51607a'); y += P;
  cv.width = W; cv.height = y; c.fillStyle = '#e8f0fa'; c.fillRect(0, 0, W, y);
  for (const [a, b, f] of cards) { c.fillStyle = f; c.beginPath(); c.roundRect(P, a, W - P * 2, b - a, 36); c.fill(); }
  for (const [a, h] of bands) { c.fillStyle = '#1f56b5'; c.beginPath(); c.roundRect(P, a, W - P * 2, h, [36, 36, 0, 0]); c.fill(); }
  for (const a of dash) { c.strokeStyle = '#c9d6e8'; c.lineWidth = 4; c.setLineDash([14, 12]); c.beginPath(); c.moveTo(P + 30, a); c.lineTo(W - P - 30, a); c.stroke(); c.setLineDash([]); c.fillStyle = '#e8f0fa'; for (const x of [P, W - P]) { c.beginPath(); c.arc(x, a, 22, 0, 7); c.fill(); } }
  c.textBaseline = 'alphabetic'; for (const [s, size, wt, col, yy, x] of ops) { c.font = `${wt} ${size}px ${FH}`; c.fillStyle = col; c.textAlign = 'left'; c.fillText(s, x ?? X, yy); }
  for (const [s, size, wt, col, yy, x, al] of free) { if (!s) continue; c.font = `${wt} ${size}px ${FH}`; c.fillStyle = col; c.textAlign = al || 'left'; let z = size; while (z > 28 && c.measureText(s).width > (W - X * 2) / 2 - 50 && al !== undefined || (al === undefined && z > 28 && c.measureText(s).width > (W - X * 2) * .62)) { z -= 2; c.font = `${wt} ${z}px ${FH}`; } c.fillText(s, x, yy); }
  c.textAlign = 'left'; for (const [k, x, yy, sz, col, rot] of icons) { const d = A.IC[k]; if (!d) continue; c.save(); c.translate(x, yy); if (rot) { c.translate(sz / 2, sz / 2); c.rotate(rot * Math.PI / 180); c.translate(-sz / 2, -sz / 2); } c.scale(sz / 24, sz / 24); c.strokeStyle = col; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); c.restore(); }
  return new Promise(r => cv.toBlob(r, 'image/jpeg', .92));
};
const sendImg = async t => { if (!shot) return; const f = new File([shot], `${t.name}_機票住宿.jpg`, { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(shot), download: f.name }); document.body.append(a); a.click(); a.remove(); toast('存好了。沒看到的話，長按圖片也能存'); };
const shareSheet = (t, sec) => { sheet('傳給同行的人', '<p class="note">圖片製作中</p>', 'tall'); bkImg(t, sec).then(bl => { if (!bl) throw 0; shot = bl; const d = $('#sheet .sc'); if (d) d.innerHTML = `<div class="act" style="margin-top:0"><button type="button" class="btn" data-bksend="1">傳這張圖</button><button type="button" class="btn w" data-bktxt="${sec ? 1 : 0}">${ic('copy')}改成複製文字</button></div><img class="cdp" src="${URL.createObjectURL(bl)}" alt="機票和住宿的整理圖"><p class="note" style="margin-top:10px">${sec ? '這張圖有門鎖密碼和 Wi-Fi，只傳給同行的人。' : '這張圖沒有放門鎖密碼和 Wi-Fi。'}也可以長按圖片存起來。</p>`; }).catch(() => { toast('圖片沒有做成功，請再試一次'); shut(); }); };

/* ================= 記帳 ================= */
const CAT = ['吃的', '藥妝', '伴手禮零食', '衣服雜貨', '電器', '交通', '住宿', '門票玩樂', '其他'], PAY = ['現金', '信用卡', '交通卡', '手機支付'];
let wv = 'list', last = { cat: '吃的', pay: '信用卡', by: '我' };
const ME = '我', pals = t => [ME, ...(t.pals || [])];
const settle = t => { const P = pals(t), C = t.cost || [], paid = Object.fromEntries(P.map(p => [p, 0])), owe = { ...paid }; for (const c of C) { const by = P.includes(c.by) ? c.by : ME; paid[by] += c.y; if (c.sh === false) owe[by] += c.y; else P.forEach(p => { owe[p] += c.y / P.length; }); }
  const bal = P.map(p => [p, Math.round(paid[p] - owe[p])]), give = bal.filter(x => x[1] < 0).map(x => [x[0], -x[1]]), get = bal.filter(x => x[1] > 0).map(x => [...x]), tr = []; for (const g of give) for (const r of get) { const m = Math.min(g[1], r[1]); if (m > 0) { tr.push([g[0], r[0], m]); g[1] -= m; r[1] -= m; } } return { P, paid, owe, tr }; };
const splitText = t => { const s = settle(t); return `${t.name} 分帳（${s.P.length} 人）\n` + s.P.map(p => `${p}：付了 ${Y(s.paid[p])}，該出 ${Y(s.owe[p])}`).join('\n') + '\n\n' + (s.tr.length ? s.tr.map(x => `${x[0]} 給 ${x[1]} ${Y(x[2])}`).join('\n') : '剛好打平，不用補錢'); };
const cps = () => window.JPCPL?.() || [];
const sum = l => l.reduce((n, c) => n + c.y, 0);
const bars = (l, cls = 'wide') => { const m = Math.max(1, ...l.map(x => x[1])); return `<div class="bars ${cls}">${l.map(x => `<div><span>${esc(x[0])}</span><i><u style="width:${x[1] / m * 100}%"></u></i><span>${Y(x[1])}</span></div>`).join('')}</div>`; };
const by = (l, f) => { const m = new Map(); l.forEach(c => { const k = f(c); if (k) m.set(k, (m.get(k) || 0) + c.y); }); return [...m]; };
const costRow = c => `<button type="button" class="wr" data-w="${c.id}"><span><b>${esc(c.note || c.cat)}</b><small>${[c.note ? c.cat : '', c.by && c.by !== ME ? c.by + '付' : '', c.sh === false ? '不分帳' : '', c.pay, c.cpn ? c.cpn + '券' + (c.off ? ' 省 ' + Y(c.off) : '') : '', c.tax ? '有退稅' : ''].filter(Boolean).map(esc).join('・')}</small></span><b class="wy">${Y(c.y)}</b></button>`;
const costText = t => { const C = [...(t.cost || [])].sort((a, b) => a.d < b.d ? -1 : 1), r = A.RT(); return `${t.name} 開銷（${C.length} 筆）\n合計 ${Y(sum(C))}${r ? '，' + NT(sum(C)) : ''}\n` + [...new Set(C.map(c => c.d))].map(d => `\n${dw(d)} ${Y(sum(C.filter(c => c.d === d)))}\n` + C.filter(c => c.d === d).map(c => `・${c.note || c.cat} ${Y(c.y)}（${c.pay}${c.cpn ? '，' + c.cpn + '券' : ''}）`).join('\n')).join('\n'); };
VT['記帳'] = t => { const C = t.cost || [], tot = sum(C), off = C.reduce((n, c) => n + (c.off || 0), 0), ds = [...new Set(C.map(c => c.d))].sort().reverse();
  const head = `<div class="wsum"><small>這趟花了</small><b>${Y(tot)}</b><span>${[NT(tot), C.length + ' 筆'].filter(Boolean).join('・')}</span>${off ? `<span class="sv">優惠券省了 ${Y(off)}</span>` : ''}${t.budget ? `<div class="wbg"><i><u style="width:${Math.min(100, tot / t.budget * 100)}%"${tot > t.budget ? ' class="over"' : ''}></u></i><span>預算 ${Y(t.budget)}，${tot > t.budget ? '超過 ' + Y(tot - t.budget) : '還剩 ' + Y(t.budget - tot)}</span></div>` : ''}<button type="button" class="wbb" data-wbud="1">${t.budget ? '改預算' : '設預算'}</button></div><div class="act" style="margin:14px 0"><button type="button" class="btn" data-wadd="1">${ic('plus')}記一筆</button><a class="btn s" href="#coupon">${ic('coupon')}找優惠券</a></div>`;
  if (!C.length) return head + `<div class="none"><b>買完就記一筆</b><p>打金額、選類別就好。用了哪張優惠券、省多少也能記，回來一看就知道這趟花在哪裡。</p></div>`;
  const sw = `<div class="sw2 s3"><button type="button" data-wv="list" aria-pressed="${wv === 'list'}">明細</button><button type="button" data-wv="sum" aria-pressed="${wv === 'sum'}">統計</button><button type="button" data-wv="split" aria-pressed="${wv === 'split'}">分帳</button></div>`;
  if (wv === 'split') { if (!(t.pals || []).length) return head + sw + `<div class="none"><b>跟朋友一起出錢的話</b><p>先設定同行的人，記帳時選誰付的，這裡就會算出誰該給誰多少。</p><button type="button" class="btn s" data-wpal="1">設定同行的人</button></div>`;
    const s = settle(t); return head + sw + `<h2 class="area">誰該給誰</h2>${s.tr.length ? `<ul class="wtr">${s.tr.map(x => `<li><b>${esc(x[0])}</b><span>給</span><b>${esc(x[1])}</b><strong>${Y(x[2])}</strong></li>`).join('')}</ul>` : '<p class="note">剛好打平，不用補錢。</p>'}<h2 class="area">每個人<small>${s.P.length} 人</small></h2><ul class="wl">${s.P.map(p => `<li><b>${esc(p)}</b><small>付了 ${Y(s.paid[p])}，該出 ${Y(s.owe[p])}</small></li>`).join('')}</ul><p class="note" style="margin-top:12px">沒有標「不分帳」的都算大家平分。</p><div class="act"><button type="button" class="btn s" data-wsplit="1">${ic('copy')}複製分帳結果</button><button type="button" class="btn s" data-wpal="1">改同行的人</button></div>`; }
  if (wv === 'list') return head + sw + A.pager('wd', ds, 3, d => `<section class="wday"><h3>${dw(d)}<small>${Y(sum(C.filter(c => c.d === d)))}</small></h3>${C.filter(c => c.d === d).sort((a, b) => b.u - a.u).map(costRow).join('')}</section>`, 'wds', '天');
  const cu = by(C.filter(c => c.cpn), c => c.cpn).map(([n]) => [n, C.filter(c => c.cpn === n)]), tx = C.filter(c => c.tax);
  return head + sw + `<h2 class="area">花在哪裡</h2>${bars(by(C, c => c.cat).sort((a, b) => b[1] - a[1]))}<h2 class="area">每天花多少</h2>${bars(by(C, c => c.d).sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => [dw(x[0]), x[1]]))}<h2 class="area">怎麼付的</h2>${bars(by(C, c => c.pay).sort((a, b) => b[1] - a[1]))}
${cu.length ? `<h2 class="area">用過的優惠券</h2><ul class="wl">${cu.map(([n, l]) => `<li><b>${esc(n)}</b><small>用 ${l.length} 次，買了 ${Y(sum(l))}${l.some(c => c.off) ? '，省 ' + Y(l.reduce((s, c) => s + (c.off || 0), 0)) : ''}</small></li>`).join('')}</ul>` : ''}
${tx.length ? `<h2 class="area">有辦退稅的</h2><p class="warn">${tx.length} 筆，合計 ${Y(sum(tx))}。出境前要給海關確認才退得到，東西要帶在身上。<a href="#info-taxfree">退稅新制</a></p>` : ''}
<div class="act"><button type="button" class="btn s" data-wcopy="1">${ic('copy')}複製全部明細</button></div>`; };
/* ---- 拍收據：在手機上自己辨識，照片不會傳出去。抓到的金額要使用者自己對過再存 ---- */
let ocrW = null;
const ocrLoad = on => ocrW ??= new Promise((ok, no) => { if (window.Tesseract) return ok(); const s = document.createElement('script'); s.src = 'lib/ocr/tesseract.min.js?v=7'; s.onload = ok; s.onerror = no; document.head.append(s); })
  .then(() => { const u = p => new URL('lib/ocr/' + p, location.href).href; return window.Tesseract.createWorker('jpn', 1, { workerPath: u('worker.min.js'), corePath: u(''), langPath: u(''), workerBlobURL: false, logger: m => on?.(m) }); })
  .catch(e => { ocrW = null; throw e; });
const shrink = async f => { const bm = await createImageBitmap(f, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(f)), k = Math.min(1, 1900 / Math.max(bm.width, bm.height)), cv = document.createElement('canvas'); cv.width = Math.round(bm.width * k); cv.height = Math.round(bm.height * k); const c = cv.getContext('2d'); c.filter = 'grayscale(1) contrast(1.25)'; c.drawImage(bm, 0, 0, cv.width, cv.height); return cv; };
const receipt = txt => { const L = txt.split('\n').map(s => half(s).replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).trim()).filter(Boolean), K = L.map(s => s.replace(/\s/g, ''));
  const nums = s => [...s.replace(/(\d)[,，.'\s](?=\d{3}(?!\d))/g, '$1').matchAll(/\d{2,7}/g)].map(m => +m[0]).filter(n => n >= 10 && n < 3000000);
  const skip = /小計|お預|預り|お釣|釣銭|つり|点数|対象|内税|消費税|ポイント|登録|TEL|電話/, pick = re => { for (let i = 0; i < K.length; i++) { if (!re.test(K[i]) || skip.test(K[i].replace(re, ''))) continue; const a = nums(L[i].replace(/\(.*?\)/g, '')); if (a.length) return Math.max(...a); const b = L[i + 1] && !skip.test(K[i + 1]) ? nums(L[i + 1]) : []; if (b.length) return Math.max(...b); } return 0; };
  const y = pick(/合計|合言十|合 計/) || pick(/お買上|総額|税込|TOTAL|Total/i);
  const dm = /(20\d\d)[年\/\-.](\d{1,2})[月\/\-.](\d{1,2})/.exec(K.join(' ')), d = dm ? `${dm[1]}-${dm[2].padStart(2, '0')}-${dm[3].padStart(2, '0')}` : '';
  const shop = (L.find(s => /[\u3040-\u30ff\u4e00-\u9fff]{2,}/.test(s) && !/\d{3,}/.test(s) && s.length <= 26) || '').replace(/\s+/g, ' ');
  return { y, d, shop }; };
const scan = async f => { const m = $('#wRm'), b = $('#wRb'); if (!f || !m) return; b.classList.add('busy'); m.textContent = '辨識中，第一次要先下載約 6MB，請等一下';
  try { const wk = await ocrLoad(x => { if ($('#wRm') && x.status && x.progress != null) $('#wRm').textContent = (/recogni/.test(x.status) ? '辨識中 ' : '準備中 ') + Math.round(x.progress * 100) + '%'; }); const { data } = await wk.recognize(await shrink(f)); const r = receipt(data.text || '');
    if (!$('#wY')) return; if (r.y) { $('#wY').value = String(r.y); if (r.d && [...$('#wD').options].some(o => o.value === r.d)) $('#wD').value = r.d; $('#wRm').innerHTML = `抓到 <b>${Y(r.y)}</b>。機器讀的不一定對，請對一下收據上的合計再存。`; }
    else $('#wRm').textContent = '沒有讀到合計金額，請自己打。拍的時候讓收據佔滿畫面、不要反光，會比較準。'; }
  catch { if ($('#wRm')) $('#wRm').textContent = '這支手機沒辦法辨識，請自己打金額。'; }
  finally { $('#wRb')?.classList.remove('busy'); const i = $('#wR'); if (i) i.value = ''; } };
document.addEventListener('change', e => { if (e.target.id === 'wR') scan(e.target.files[0]); });
const costForm = c => { const t = trip(), l = days(t), T = today(), d0 = c?.d || (l.includes(T) ? T : T < t.start ? l[0] : l[l.length - 1]), dl = l.includes(d0) ? l : [d0, ...l];
  sheet(c ? '改這筆' : '記一筆', `<form data-f="cost" data-id="${c?.id || ''}">${c ? '' : `<label class="btn w wrb" id="wRb">${ic('plus')}拍收據抓金額<input type="file" id="wR" accept="image/*" capture="environment" hidden></label><p class="note" id="wRm" role="status">照片只在你的手機上辨識，不會傳出去。</p>`}${fd('wY', '花了多少日圓', inp('wY', c ? String(c.y) : '', '例：3980', 12))}${fd('wC', '類別', sel('wC', CAT, c?.cat || last.cat))}${fd('wN', '買什麼或店名（可不填）', inp('wN', c?.note, '例：松本清 新宿', 40))}${fd('wD', '哪一天', sel('wD', dl.map(d => [d, dw(d)]), d0))}${fd('wP', '怎麼付的', sel('wP', PAY, c?.pay || last.pay))}${(t.pals || []).length ? fd('wB', '誰付的', sel('wB', pals(t), c?.by || last.by)) + `<label class="wck"><input type="checkbox" id="wS"${c?.sh === false ? '' : ' checked'}><span>這筆大家平分</span></label>` : ''}${fd('wK', '有用優惠券嗎', sel('wK', [['', '沒有用'], ...cps(), ...(c?.cp && !cps().some(x => x[0] === c.cp) ? [[c.cp, c.cpn]] : [])], c?.cp || ''))}${fd('wO', '優惠券折了多少日圓（可不填）', inp('wO', c?.off ? String(c.off) : '', '例：199', 10))}<label class="wck"><input type="checkbox" id="wT"${c?.tax ? ' checked' : ''}><span>這筆有辦退稅</span></label><p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>${c ? `<button type="button" class="lnk red" data-wrm="${c.id}">刪掉這筆</button>` : ''}`, 'tall'); setTimeout(() => { if (!c) $('#wY')?.focus(); }, 60); };

hook.click.push((d, b) => {
  const t = trip();
  if (d.cpy) { copy(d.cpy); return true; }
  if (!t) return;
  if (d.bkadd) { bkForm(bs || 'f'); return true; }
  if (d.bs) { bs = d.bs; redraw(); return true; }
  if (d.bknew) { bkForm(d.bknew); return true; }
  if (d.bk) { const x = byId(t.book || [], d.bk); if (x) bkForm(x.k, x); return true; }
  if (d.bkshare) { const hasSec = (t.book || []).some(x => x.key || x.wifi || x.how); if (!hasSec) { shareSheet(t, false); return true; }
    sheet('傳給同行的人', `<p class="note" style="margin-bottom:6px">你有記門鎖密碼、Wi-Fi 或入住方式。要一起放進去嗎？</p><div class="ops"><button type="button" data-bkimg="1"><span>放進去</span><small>同住的人用得到</small></button><button type="button" data-bkimg="0"><span>不要放</span><small>只有班機、住宿名稱和地址</small></button></div>`); return true; }
  if (d.bkimg) { shareSheet(t, d.bkimg === '1'); return true; }
  if (d.bksend) { sendImg(t); return true; }
  if (d.bktxt) { copy(sortB(t).map(x => bkText(x, d.bktxt === '1')).join('\n\n'), '複製好了，可以貼給朋友'); return true; }
  if (d.bkall) { const x = byId(t.book || [], d.bkall); if (x) copy(bkText(x)); return true; }
  if (d.bkbig) { const x = byId(t.book || [], d.bkbig); if (x) sheet('給司機或櫃台看', `<div class="big"><b>${esc(x.name)}</b><p>${esc(x.addr || '')}</p>${x.tel ? `<p class="tel">${esc(x.tel)}</p>` : ''}</div>`, 'tall'); return true; }
  if (d.bkrm) { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '再按一次就刪掉'; return true; } t.book = (t.book || []).filter(x => x.id !== d.bkrm); put(t); shut(); redraw(); toast('刪掉了'); return true; }
  if (d.wadd) { if ((t.cost || []).length >= 800) { toast('這趟已經記了 800 筆，先刪掉一些'); return true; } costForm(); return true; }
  if (d.w) { const c = byId(t.cost || [], d.w); if (c) costForm(c); return true; }
  if (d.wv) { wv = d.wv; A.st.n = {}; redraw(); return true; }
  if (d.wbud) { sheet('這趟的預算', `<form data-f="wbud">${fd('wG', '預算多少日圓', inp('wG', t.budget ? String(t.budget) : '', '例：100000，不要預算就留空', 12))}<p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>`); return true; }
  if (d.wpal) { sheet('同行的人', `<form data-f="wpal">${fd('wL', '名字，用逗號或空格分開', inp('wL', (t.pals || []).join('、'), '例：小明、阿華', 80))}<p class="note">你自己不用寫，最多 7 個人。</p><p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>`); return true; }
  if (d.wsplit) { copy(splitText(t), '複製好了，可以貼給朋友'); return true; }
  if (d.wcopy) { copy(costText(t)); return true; }
  if (d.wrm) { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '再按一次就刪掉'; return true; } t.cost = (t.cost || []).filter(x => x.id !== d.wrm); put(t); shut(); redraw(); toast('刪掉了'); return true; }
});
hook.submit.push(f => {
  const k = f.dataset.f, er = x => { $('.msg', f).textContent = x; };
  if (!['book', 'cost', 'wbud', 'wpal'].includes(k)) return;
  const t = trip(); if (!t) return true;
  if (k === 'wbud') { const v = val('wG'), y = v ? yenOf(v) : 0; if (isNaN(y)) { er('請打數字，例如 100000。'); return true; } t.budget = y; put(t); shut(); redraw(); return true; }
  if (k === 'wpal') { const l = [...new Set(val('wL').split(/[,，、\s]+/).map(x => x.trim().slice(0, 10)).filter(x => x && x !== ME))]; if (l.length > 7) { er('最多 7 個人。'); return true; } t.pals = l; (t.cost || []).forEach(c => { if (c.by && c.by !== ME && !l.includes(c.by)) c.by = ME; }); put(t); shut(); wv = 'split'; redraw(); return true; }
  if (k === 'book') { const kind = f.dataset.k, o = byId(t.book || [], f.dataset.id), n = val('bN'); if (!n) { er(kind === 'f' ? '請寫航空公司和班次。' : kind === 's' ? '請寫住宿名稱。' : kind === 't' ? '請寫搭什麼。' : '請寫訂了什麼。'); return true; }
    let x; if (kind === 'f') { const dep = timeOf(val('bT')), arr = timeOf(val('bA')); if (dep === null || arr === null) { er('時間請寫成 08:50 這樣。'); return true; } x = { k: 'f', leg: val('bL'), no: n, d: rd('bd'), dep, arr, from: val('bF'), to: val('bO'), code: val('bC'), note: val('bM') }; }
    else if (kind === 's') { const d = rd('bd'), e = rd('be'); if (e < d) { er('退房比入住早，請再看一次。'); return true; } x = { k: 's', name: n, addr: val('bR'), tel: val('bP'), d, e, code: val('bC'), key: val('bK'), wifi: val('bW'), how: val('bH'), note: val('bM') }; }
    else if (kind === 't') { const tm = timeOf(val('bT')); if (tm === null) { er('時間請寫成 14:20 這樣。'); return true; } x = { k: 't', name: n, d: rd('bd'), tm, from: val('bF'), to: val('bO'), code: val('bC'), note: val('bM') }; }
    else { const tm = timeOf(val('bT')); if (tm === null) { er('時間請寫成 18:30 這樣。'); return true; } x = { k: 'o', name: n, d: rd('bd'), tm, addr: val('bR'), code: val('bC'), note: val('bM') }; }
    t.book ??= []; if (o) Object.assign(o, x); else { if (t.book.length >= 40) { er('最多 40 筆，先刪掉舊的。'); return true; } t.book.push({ id: rid(), ...x }); }
    bs = kind; put(t); shut(); redraw(); toast('存好了'); return true; }
  const y = yenOf(val('wY')), offS = val('wO'), off = offS ? yenOf(offS) : 0; if (!(y > 0)) { er('金額請打數字，例如 3980。'); return true; } if (isNaN(off) || off > y * 2) { er('折了多少請打數字，不確定就留空。'); return true; }
  const cp = val('wK'), o = byId(t.cost || [], f.dataset.id), x = { d: val('wD'), y, cat: val('wC'), note: val('wN'), pay: val('wP'), cp, cpn: cp ? (cps().find(c => c[0] === cp)?.[1] || o?.cpn || '') : '', off: cp ? off : 0, tax: $('#wT').checked, u: Date.now() }; if ($('#wB')) { x.by = val('wB') || ME; x.sh = $('#wS').checked; }
  last = { cat: x.cat, pay: x.pay, by: x.by || ME }; t.cost ??= []; if (o) Object.assign(o, x); else t.cost.push({ id: rid(), ...x });
  put(t); shut(); redraw(); toast(o ? '改好了' : '記好了'); return true;
});
})();
