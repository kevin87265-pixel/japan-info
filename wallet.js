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
const BK = { f: '機票', s: '住宿', o: '其他訂位' }, LEG = ['去程', '回程', '轉機'];
const row = (l, v, c = 1) => v ? `<div class="bkr"><small>${l}</small><span>${esc(v)}</span>${c ? `<button type="button" class="btn s" data-cpy="${esc(v)}">${ic('copy')}複製</button>` : ''}</div>` : '';
const nights = b => b.d && b.e && b.e > b.d ? `，${gap(b.d, b.e)} 晚` : '';
const bkText = b => (b.k === 'f' ? [`${b.leg} ${b.no}`, `${dw(b.d)} ${b.dep || ''}${b.arr ? ' → ' + b.arr : ''}`.trim(), [b.from, b.to].filter(Boolean).join(' → '), b.code && '訂位代號 ' + b.code, b.note]
  : b.k === 's' ? [b.name, b.addr, b.tel && '電話 ' + b.tel, `入住 ${dw(b.d)}${b.e ? '，退房 ' + dw(b.e) : ''}`, b.code && '訂房代號 ' + b.code, b.note]
  : [b.name, `${dw(b.d)} ${b.tm || ''}`.trim(), b.addr, b.code && '訂位代號 ' + b.code, b.note]).filter(Boolean).join('\n');
const bkCard = b => { const ed = `<button type="button" class="x" data-bk="${b.id}" aria-label="修改">${ic('join')}</button>`, all = `<button type="button" class="btn s" data-bkall="${b.id}">${ic('copy')}複製整筆</button>`;
  if (b.k === 'f') return `<article class="bk"><header><div><span class="tg of">${esc(b.leg)}</span><h3>${esc(b.no)}</h3></div>${ed}</header><p class="bkt">${dw(b.d)}${b.dep ? ` <b>${b.dep}</b>` : ''}${b.arr ? ` → <b>${b.arr}</b>` : ''}</p>${b.from || b.to ? `<p class="bkp">${esc([b.from, b.to].filter(Boolean).join(' → '))}</p>` : ''}${row('訂位代號', b.code)}${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}<div class="act">${all}</div></article>`;
  if (b.k === 's') return `<article class="bk"><header><div><span class="tg of">住宿</span><h3>${esc(b.name)}</h3></div>${ed}</header><p class="bkt">入住 ${dw(b.d)}${b.e ? `，退房 ${dw(b.e)}` : ''}${nights(b)}</p>${row('名稱', b.name)}${row('地址', b.addr)}${row('電話', b.tel)}${row('訂房代號', b.code)}${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}<div class="act">${b.addr || b.name ? `<a class="btn s" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.addr || b.name)}" target="_blank" rel="noopener">${ic('map')}開地圖</a><button type="button" class="btn s" data-bkbig="${b.id}">放大給司機看</button>` : ''}${all}</div></article>`;
  return `<article class="bk"><header><div><span class="tg of">訂位</span><h3>${esc(b.name)}</h3></div>${ed}</header><p class="bkt">${dw(b.d)}${b.tm ? ` <b>${b.tm}</b>` : ''}</p>${row('地址', b.addr)}${row('訂位代號', b.code)}${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}<div class="act">${b.addr ? `<a class="btn s" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.addr)}" target="_blank" rel="noopener">${ic('map')}開地圖</a>` : ''}${all}</div></article>`; };
VT['訂位'] = t => { const B = [...(t.book || [])].sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : (a.dep || a.tm || '') < (b.dep || b.tm || '') ? -1 : 1);
  return `<div class="act" style="margin-top:0"><button type="button" class="btn" data-bkadd="1">${ic('plus')}加一筆</button></div>${B.length ? ['f', 's', 'o'].map(k => { const l = B.filter(b => b.k === k); return l.length ? `<h2 class="area">${BK[k]}<small>${l.length} 筆</small></h2><div class="bks">${l.map(bkCard).join('')}</div>` : ''; }).join('') : `<div class="none"><b>把機票和住宿記在這裡</b><p>班機時間、飯店名稱和地址打一次，之後按一下就能複製，不用再翻信箱找。入境卡要填的住宿地址也從這裡複製。</p></div>`}`; };
const bkForm = (k, b) => { const t = trip(), d0 = b?.d || (k === 'f' && (t.book || []).some(x => x.k === 'f' && x.leg === '去程') ? t.end : t.start), del = b ? `<button type="button" class="lnk red" data-bkrm="${b.id}">刪掉這筆</button>` : '';
  const body = k === 'f' ? fd('bL', '去程還是回程', sel('bL', LEG, b?.leg || ((t.book || []).some(x => x.k === 'f' && x.leg === '去程') ? '回程' : '去程'))) + fd('bN', '航空公司和班次', inp('bN', b?.no, '例：長榮 BR198', 30)) + `<div class="fd"><label>哪一天</label>${dsel('bd', d0)}</div>` + `<div class="tw2">${fd('bT', '起飛', inp('bT', b?.dep, '例 08:50', 6))}${fd('bA', '抵達', inp('bA', b?.arr, '例 13:15', 6))}</div>` + fd('bF', '從哪裡飛', inp('bF', b?.from, '例：桃園 第2航廈', 30)) + fd('bO', '飛到哪裡', inp('bO', b?.to, '例：成田 第1航廈', 30)) + fd('bC', '訂位代號（可不填）', inp('bC', b?.code, '', 20)) + fd('bM', '備註（可不填）', inp('bM', b?.note, '例：行李 23 公斤、座位 32A', 80))
    : k === 's' ? fd('bN', '住宿名稱', inp('bN', b?.name, '照訂房信上的寫法貼上', 60)) + fd('bR', '地址', `<textarea id="bR" rows="3" maxlength="160" placeholder="日文或英文地址，貼上就好">${esc(b?.addr || '')}</textarea>`) + fd('bP', '電話（可不填）', inp('bP', b?.tel, '', 24)) + `<div class="fd"><label>入住</label>${dsel('bd', d0)}</div><div class="fd"><label>退房</label>${dsel('be', b?.e || t.end)}</div>` + fd('bC', '訂房代號（可不填）', inp('bC', b?.code, '', 24)) + fd('bM', '備註（可不填）', inp('bM', b?.note, '例：15:00 後入住、含早餐', 80))
    : fd('bN', '訂了什麼', inp('bN', b?.name, '例：燒肉店晚餐、teamLab 門票', 40)) + `<div class="fd"><label>哪一天</label>${dsel('bd', d0)}</div>` + fd('bT', '時間（可不填）', inp('bT', b?.tm, '例 18:30', 6)) + fd('bR', '地址（可不填）', `<textarea id="bR" rows="2" maxlength="160">${esc(b?.addr || '')}</textarea>`) + fd('bC', '訂位代號（可不填）', inp('bC', b?.code, '', 24)) + fd('bM', '備註（可不填）', inp('bM', b?.note, '', 80));
  sheet(b ? '改' + BK[k] : '加' + BK[k], `<form data-f="book" data-k="${k}" data-id="${b?.id || ''}">${body}<p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>${del}`, 'tall'); };

/* ================= 記帳 ================= */
const CAT = ['吃的', '藥妝', '伴手禮零食', '衣服雜貨', '電器', '交通', '住宿', '門票玩樂', '其他'], PAY = ['現金', '信用卡', '交通卡', '手機支付'];
let wv = 'list', last = { cat: '吃的', pay: '信用卡' };
const cps = () => window.JPCPL?.() || [];
const sum = l => l.reduce((n, c) => n + c.y, 0);
const bars = (l, cls = 'wide') => { const m = Math.max(1, ...l.map(x => x[1])); return `<div class="bars ${cls}">${l.map(x => `<div><span>${esc(x[0])}</span><i><u style="width:${x[1] / m * 100}%"></u></i><span>${Y(x[1])}</span></div>`).join('')}</div>`; };
const by = (l, f) => { const m = new Map(); l.forEach(c => { const k = f(c); if (k) m.set(k, (m.get(k) || 0) + c.y); }); return [...m]; };
const costRow = c => `<button type="button" class="wr" data-w="${c.id}"><span><b>${esc(c.note || c.cat)}</b><small>${[c.note ? c.cat : '', c.pay, c.cpn ? c.cpn + '券' + (c.off ? ' 省 ' + Y(c.off) : '') : '', c.tax ? '有退稅' : ''].filter(Boolean).map(esc).join('・')}</small></span><b class="wy">${Y(c.y)}</b></button>`;
const costText = t => { const C = [...(t.cost || [])].sort((a, b) => a.d < b.d ? -1 : 1), r = A.RT(); return `${t.name} 開銷（${C.length} 筆）\n合計 ${Y(sum(C))}${r ? '，' + NT(sum(C)) : ''}\n` + [...new Set(C.map(c => c.d))].map(d => `\n${dw(d)} ${Y(sum(C.filter(c => c.d === d)))}\n` + C.filter(c => c.d === d).map(c => `・${c.note || c.cat} ${Y(c.y)}（${c.pay}${c.cpn ? '，' + c.cpn + '券' : ''}）`).join('\n')).join('\n'); };
VT['記帳'] = t => { const C = t.cost || [], tot = sum(C), off = C.reduce((n, c) => n + (c.off || 0), 0), ds = [...new Set(C.map(c => c.d))].sort().reverse();
  const head = `<div class="wsum"><small>這趟花了</small><b>${Y(tot)}</b><span>${[NT(tot), C.length + ' 筆'].filter(Boolean).join('・')}</span>${off ? `<span class="sv">優惠券省了 ${Y(off)}</span>` : ''}</div><div class="act" style="margin:14px 0"><button type="button" class="btn" data-wadd="1">${ic('plus')}記一筆</button></div>`;
  if (!C.length) return head + `<div class="none"><b>買完就記一筆</b><p>打金額、選類別就好。用了哪張優惠券、省多少也能記，回來一看就知道這趟花在哪裡。</p></div>`;
  const sw = `<div class="sw2"><button type="button" data-wv="list" aria-pressed="${wv === 'list'}">明細</button><button type="button" data-wv="sum" aria-pressed="${wv === 'sum'}">統計</button></div>`;
  if (wv === 'list') return head + sw + A.pager('wd', ds, 3, d => `<section class="wday"><h3>${dw(d)}<small>${Y(sum(C.filter(c => c.d === d)))}</small></h3>${C.filter(c => c.d === d).sort((a, b) => b.u - a.u).map(costRow).join('')}</section>`, 'wds', '天');
  const cu = by(C.filter(c => c.cpn), c => c.cpn).map(([n]) => [n, C.filter(c => c.cpn === n)]), tx = C.filter(c => c.tax);
  return head + sw + `<h2 class="area">花在哪裡</h2>${bars(by(C, c => c.cat).sort((a, b) => b[1] - a[1]))}<h2 class="area">每天花多少</h2>${bars(by(C, c => c.d).sort((a, b) => a[0] < b[0] ? -1 : 1).map(x => [dw(x[0]), x[1]]))}<h2 class="area">怎麼付的</h2>${bars(by(C, c => c.pay).sort((a, b) => b[1] - a[1]))}
${cu.length ? `<h2 class="area">用過的優惠券</h2><ul class="wl">${cu.map(([n, l]) => `<li><b>${esc(n)}</b><small>用 ${l.length} 次，買了 ${Y(sum(l))}${l.some(c => c.off) ? '，省 ' + Y(l.reduce((s, c) => s + (c.off || 0), 0)) : ''}</small></li>`).join('')}</ul>` : ''}
${tx.length ? `<h2 class="area">有辦退稅的</h2><p class="warn">${tx.length} 筆，合計 ${Y(sum(tx))}。出境前要給海關確認才退得到，東西要帶在身上。<a href="#info-taxfree">退稅新制</a></p>` : ''}
<div class="act"><button type="button" class="btn s" data-wcopy="1">${ic('copy')}複製全部明細</button></div>`; };
const costForm = c => { const t = trip(), l = days(t), T = today(), d0 = c?.d || (l.includes(T) ? T : T < t.start ? l[0] : l[l.length - 1]), dl = l.includes(d0) ? l : [d0, ...l];
  sheet(c ? '改這筆' : '記一筆', `<form data-f="cost" data-id="${c?.id || ''}">${fd('wY', '花了多少日圓', inp('wY', c ? String(c.y) : '', '例：3980', 12))}${fd('wC', '類別', sel('wC', CAT, c?.cat || last.cat))}${fd('wN', '買什麼或店名（可不填）', inp('wN', c?.note, '例：松本清 新宿', 40))}${fd('wD', '哪一天', sel('wD', dl.map(d => [d, dw(d)]), d0))}${fd('wP', '怎麼付的', sel('wP', PAY, c?.pay || last.pay))}${fd('wK', '有用優惠券嗎', sel('wK', [['', '沒有用'], ...cps(), ...(c?.cp && !cps().some(x => x[0] === c.cp) ? [[c.cp, c.cpn]] : [])], c?.cp || ''))}${fd('wO', '優惠券折了多少日圓（可不填）', inp('wO', c?.off ? String(c.off) : '', '例：199', 10))}<label class="wck"><input type="checkbox" id="wT"${c?.tax ? ' checked' : ''}><span>這筆有辦退稅</span></label><p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>${c ? `<button type="button" class="lnk red" data-wrm="${c.id}">刪掉這筆</button>` : ''}`, 'tall'); setTimeout(() => { if (!c) $('#wY')?.focus(); }, 60); };

hook.click.push((d, b) => {
  const t = trip();
  if (d.cpy) { copy(d.cpy); return true; }
  if (!t) return;
  if (d.bkadd) { sheet('加哪一種', `<div class="ops">${Object.entries(BK).map(([k, n]) => `<button type="button" data-bknew="${k}"><span>${n}</span><small>${{ f: '班次、時間、訂位代號', s: '名稱、地址、入住退房', o: '餐廳、門票、接送' }[k]}</small></button>`).join('')}</div>`); return true; }
  if (d.bknew) { bkForm(d.bknew); return true; }
  if (d.bk) { const x = byId(t.book || [], d.bk); if (x) bkForm(x.k, x); return true; }
  if (d.bkall) { const x = byId(t.book || [], d.bkall); if (x) copy(bkText(x)); return true; }
  if (d.bkbig) { const x = byId(t.book || [], d.bkbig); if (x) sheet('給司機或櫃台看', `<div class="big"><b>${esc(x.name)}</b><p>${esc(x.addr || '')}</p>${x.tel ? `<p class="tel">${esc(x.tel)}</p>` : ''}</div>`, 'tall'); return true; }
  if (d.bkrm) { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '再按一次就刪掉'; return true; } t.book = (t.book || []).filter(x => x.id !== d.bkrm); put(t); shut(); redraw(); toast('刪掉了'); return true; }
  if (d.wadd) { if ((t.cost || []).length >= 800) { toast('這趟已經記了 800 筆，先刪掉一些'); return true; } costForm(); return true; }
  if (d.w) { const c = byId(t.cost || [], d.w); if (c) costForm(c); return true; }
  if (d.wv) { wv = d.wv; A.st.n = {}; redraw(); return true; }
  if (d.wcopy) { copy(costText(t)); return true; }
  if (d.wrm) { if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = '再按一次就刪掉'; return true; } t.cost = (t.cost || []).filter(x => x.id !== d.wrm); put(t); shut(); redraw(); toast('刪掉了'); return true; }
});
hook.submit.push(f => {
  const k = f.dataset.f, er = x => { $('.msg', f).textContent = x; };
  if (k !== 'book' && k !== 'cost') return;
  const t = trip(); if (!t) return true;
  if (k === 'book') { const kind = f.dataset.k, o = byId(t.book || [], f.dataset.id), n = val('bN'); if (!n) { er(kind === 'f' ? '請寫航空公司和班次。' : kind === 's' ? '請寫住宿名稱。' : '請寫訂了什麼。'); return true; }
    let x; if (kind === 'f') { const dep = timeOf(val('bT')), arr = timeOf(val('bA')); if (dep === null || arr === null) { er('時間請寫成 08:50 這樣。'); return true; } x = { k: 'f', leg: val('bL'), no: n, d: rd('bd'), dep, arr, from: val('bF'), to: val('bO'), code: val('bC'), note: val('bM') }; }
    else if (kind === 's') { const d = rd('bd'), e = rd('be'); if (e < d) { er('退房比入住早，請再看一次。'); return true; } x = { k: 's', name: n, addr: val('bR'), tel: val('bP'), d, e, code: val('bC'), note: val('bM') }; }
    else { const tm = timeOf(val('bT')); if (tm === null) { er('時間請寫成 18:30 這樣。'); return true; } x = { k: 'o', name: n, d: rd('bd'), tm, addr: val('bR'), code: val('bC'), note: val('bM') }; }
    t.book ??= []; if (o) Object.assign(o, x); else { if (t.book.length >= 40) { er('最多 40 筆，先刪掉舊的。'); return true; } t.book.push({ id: rid(), ...x }); }
    put(t); shut(); redraw(); toast('存好了'); return true; }
  const y = yenOf(val('wY')), offS = val('wO'), off = offS ? yenOf(offS) : 0; if (!(y > 0)) { er('金額請打數字，例如 3980。'); return true; } if (isNaN(off) || off > y * 2) { er('折了多少請打數字，不確定就留空。'); return true; }
  const cp = val('wK'), o = byId(t.cost || [], f.dataset.id), x = { d: val('wD'), y, cat: val('wC'), note: val('wN'), pay: val('wP'), cp, cpn: cp ? (cps().find(c => c[0] === cp)?.[1] || o?.cpn || '') : '', off: cp ? off : 0, tax: $('#wT').checked, u: Date.now() };
  last = { cat: x.cat, pay: x.pay }; t.cost ??= []; if (o) Object.assign(o, x); else t.cost.push({ id: rid(), ...x });
  put(t); shut(); redraw(); toast(o ? '改好了' : '記好了'); return true;
});
})();
