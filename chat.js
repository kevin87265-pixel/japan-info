/* 帳號、站內聊天、站長頁。需要資料庫；config.js 的 v2 沒開就整個不載入 */
(() => {
'use strict';
const A = window.JPA; if (!A.V2) return;
const { $, esc, ic, md, rpc, toast, V, go, redraw, sheet, shut, hook, save, seg } = A;
const K = () => A.me?.key;
let threads = null, bad = '', adm = null, C = null, tm = 0, last = Date.now();
const day = d => new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const hm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
const when = s => { const d = new Date(s); return day(d) === day(new Date()) ? hm(d) : md(day(d)); };
const ava = n => { const c = ['#1f56b5', '#d8432a', '#17805a', '#7a4bb8', '#b0680a', '#0f7f8c']; return `<span class="av" style="background:${c[[...n].reduce((a, x) => a + x.charCodeAt(0), 0) % c.length]}" aria-hidden="true">${esc([...n][0])}</span>`; };
const boss = a => a ? ' <span class="tg hot">站長</span>' : '';

/* ---- 帳號 ---- */
const badge = () => { const e = $('#mdot'); if (e) { e.hidden = !A.unread; e.textContent = A.unread > 99 ? '99+' : A.unread; } const t = $('#tabs a[data-t="people"]'); if (t) { let i = $('.dot', t); if (!A.unread) i?.remove(); else { if (!i) { i = document.createElement('i'); i.className = 'dot'; t.append(i); } i.textContent = A.unread > 99 ? '99+' : A.unread; } } };
A.setMe = m => { A.me = m ? { id: m.id, key: m.key, nick: m.nick, admin: !!m.admin } : null; if (A.me) save('me', A.me); else try { localStorage.removeItem(A.K.me); } catch {} A.unread = 0; A.blocks = []; threads = null; badge(); if (A.me) A.syncPlan?.(true); };
const tick = async () => {
  if (!K() || document.hidden) return; const was = A.unread, k = K();
  try { const m = await rpc('jpi_me', { p_key: k }); if (K() !== k) return; Object.assign(A.me, { nick: m.nick, admin: !!m.admin }); save('me', A.me); A.unread = +m.unread || 0; A.blocks = m.blocks || []; A.reports = +m.reports || 0; badge(); if (A.cur() === 'msg' && A.unread !== was) list(); }
  catch (e) { if (e.code === 'key' && K() === k) { A.setMe(null); toast('這支手機上的帳號已經不存在'); if (/^(me|msg|chat-)/.test(A.cur())) redraw(); } }
};
let nx = null;
/* 需要帳號才能做的事：沒有就先跳出來填暱稱，建好直接接著做 */
A.need = f => { if (A.me) return f(); nx = f; sheet('先取一個暱稱', `<form data-f="sign"><p>不用信箱、不用密碼。帳號會記在這支手機上。</p><div class="fd"><label for="sN">暱稱</label><input type="text" id="sN" maxlength="20" autocomplete="off"></div><p class="note">別人會看到你的暱稱。18 歲以下請先跟家長說。訊息保留 180 天，站長平常看不到你們的對話，有人檢舉才會看到那段內容。</p><p class="msg" role="alert"></p><button class="btn" type="submit">建立帳號</button></form><button type="button" class="lnk" data-c="old">我有帳號代碼</button>`); };
const oldForm = () => sheet('用代碼找回帳號', `<form data-f="old"><p>在原本手機的「我的帳號」可以看到這組代碼。</p><div class="fd"><label for="sK">帳號代碼</label><input type="text" id="sK" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false"></div><p class="msg" role="alert"></p><button class="btn" type="submit">找回帳號</button></form>`);
const four = k => k.replace(/(.{4})(?=.)/g, '$1-');
const copy = (t, ok) => Promise.resolve(navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => toast(ok), () => toast('這裡不能複製，請長按文字選取'));

V.me = () => {
  if (!A.me) return `<div class="ph"><h1>我的帳號</h1><p>有帳號才能傳訊息，換手機也看得到行程。</p></div><div class="body"><div class="none"><b>還沒有帳號</b><p>只要取一個暱稱，不用信箱和密碼。</p><button type="button" class="btn" data-c="sign">建立帳號</button><button type="button" class="lnk" data-c="old">我有帳號代碼</button></div></div>`;
  const mine = A.trips().filter(t => t.uid === A.me.id); A.pull();
  return `<div class="ph"><h1>我的帳號</h1></div><div class="body"><div class="mec">${ava(A.me.nick)}<div><h2>${esc(A.me.nick)}${boss(A.me.admin)}</h2><button type="button" class="lnk" data-c="nick">改暱稱</button></div></div>
${A.me.admin ? `<a class="btn" href="#admin">站長頁${A.reports ? `<i class="dot">${A.reports}</i>` : ''}</a>` : ''}
<h2 class="area">換手機用的代碼</h2><div class="code"><p id="kv">${'••••-'.repeat(3)}••••</p><div class="act"><button type="button" class="btn s" data-c="showk">顯示代碼</button><button type="button" class="btn s" data-c="copyk">${ic('copy')}複製</button></div><p class="note">換手機或清掉瀏覽器資料時，用這組代碼找回帳號、訊息和行程。拿到代碼的人就能用你的帳號，不要給別人。站長也查不到，弄丟就找不回來。</p></div>
<h2 class="area">我登記在日本的日子</h2>${mine.length ? `<div class="per">${mine.map(A.person).join('')}</div>` : '<p class="note">還沒有登記。</p>'}<div class="act"><a class="btn s" href="#join">${ic('plus')}登記一趟</a></div>
<h2 class="area">離開</h2><div class="act"><button type="button" class="btn s" data-c="out">登出這支手機</button><button type="button" class="btn s" data-c="bye">刪除帳號</button></div></div>`;
};

/* ---- 訊息列表 ---- */
const list = async () => { if (!K()) return; try { threads = await rpc('jpi_threads', { p_key: K() }); bad = ''; } catch (e) { bad = e.message; } const b = $('#ths'); if (b) b.innerHTML = rows(); };
const rows = () => !threads ? `<div class="none"><b>${bad ? '現在讀不到訊息' : '訊息讀取中'}</b>${bad ? `<p>${esc(bad)}</p><button type="button" class="btn" data-c="again">再讀一次</button>` : ''}</div>` : threads.length ? `<div class="ths">${threads.map(t => `<a href="#chat-${esc(t.id)}">${ava(t.nick)}<span class="tb"><b>${esc(t.nick)}${boss(t.admin)}</b><small>${t.blocked ? '已封鎖' : (t.me ? '我：' : '') + esc(t.t)}</small></span><span class="te"><time>${when(t.at)}</time>${t.unread ? `<i class="dot">${t.unread}</i>` : ''}</span></a>`).join('')}</div>` : `<div class="none"><b>還沒有訊息</b><p>到「誰在日本」找可以聊的人，按「傳訊息」就會出現在這裡。</p><a class="btn" href="#people">看誰在日本</a></div>`;
V.msg = () => `<div class="ph"><h1>我的訊息</h1><p>只有你和對方看得到。</p>${seg('msg', [['people', '誰在日本'], ['msg', '我的訊息']])}</div><div class="body">${A.me ? `<div id="ths">${rows()}</div>` : `<div class="none"><b>先取一個暱稱</b><p>有帳號才能收發訊息，不用信箱和密碼。</p><button type="button" class="btn" data-c="sign">建立帳號</button><button type="button" class="lnk" data-c="old">我有帳號代碼</button></div>`}</div>`;

/* ---- 對話 ---- */
V.chat = uid => {
  if (!C || C.uid !== uid) C = { uid, list: [], read: 0, nick: (A.net.list || []).find(t => t.uid === uid)?.nick || '', ok: 0, err: '', draft: '' };
  return `<div class="chat"><header><button type="button" class="x" data-c="leave" aria-label="回訊息列表">${ic('back')}</button><h1 id="cN">${esc(C.nick || '對話')}</h1><button type="button" class="x" data-c="menu" aria-label="封鎖或檢舉">${ic('more')}</button></header><p class="safe">先不要付款，也不要給證件、卡號、住址。</p><div class="log" id="log" tabindex="0" aria-live="polite"></div>
<form data-f="say"><p class="msg" id="cE" role="alert"></p><div><textarea id="cT" rows="1" maxlength="500" placeholder="打訊息" aria-label="訊息">${esc(C.draft)}</textarea><button type="submit" class="snd" aria-label="送出">${ic('send')}</button></div></form></div>`;
};
const paint = stick => {
  const b = $('#log'); if (!b || !C) return; const end = stick || b.scrollHeight - b.scrollTop - b.clientHeight < 80, rd = Math.max(0, ...C.list.filter(m => m.me && m.id <= C.read).map(m => m.id)); let d = '';
  $('#cN').innerHTML = esc(C.nick || '對話') + boss(C.admin);
  b.innerHTML = `${C.more ? '<button type="button" class="btn s" data-c="older">看更早的訊息</button>' : ''}${C.ok && !C.list.length ? '<p class="note mid">打聲招呼吧。對方回覆前，最多先傳 5 則。</p>' : ''}${!C.ok ? `<p class="note mid">${esc(C.err || '讀取中')}</p>` : ''}${C.list.map(m => { const t = new Date(m.at), x = day(t), h = x === d ? '' : `<p class="dd">${md(x)}</p>`; d = x; return `${h}<div class="bb2${m.me ? ' me' : ''}"><p>${esc(m.t)}</p><small>${m.id === rd ? '已讀 ' : ''}${hm(t)}</small></div>`; }).join('')}${C.blocked ? '<p class="note mid">你封鎖了這個人。</p>' : C.gone ? '<p class="note mid">對方已經離開。</p>' : ''}`;
  const t = $('#cT'); if (t) t.disabled = !!(C.blocked || C.gone);
  if (end) b.scrollTop = b.scrollHeight;
};
const add = l => { const s = new Set(C.list.map(m => m.id)); l = l.filter(m => !s.has(m.id)); if (l.length) C.list = [...C.list, ...l].sort((a, b) => a.id - b.id); return l.length; };
const poll = async first => {
  clearTimeout(tm); const c = C; if (!c || !K() || A.cur() !== 'chat-' + c.uid) return;
  if (!document.hidden) try {
    const r = await rpc('jpi_msgs', { p_key: K(), p_other: c.uid, p_after: c.list.at(-1)?.id || 0, p_before: 0 }); if (C !== c) return;
    const sig = [c.read, c.blocked, c.gone, c.nick, c.ok, c.admin].join(); if (!c.ok && !c.list.length) c.more = r.list.length === 60;
    Object.assign(c, { nick: r.nick, admin: r.admin, gone: r.gone, blocked: r.blocked, read: r.read, ok: 1, err: '' }); const n = add(r.list); if (n) last = Date.now();
    if (n || sig !== [c.read, c.blocked, c.gone, c.nick, c.ok, c.admin].join()) paint(first); if (first) tick();
  } catch (e) { if (C !== c) return; if (!c.ok) { c.err = e.message; paint(); } if (e.code === 'gone' || e.code === 'key') return; }
  clearTimeout(tm); if (A.cur() === 'chat-' + c.uid) tm = setTimeout(poll, Date.now() - last > 120000 ? 12000 : 4000);
};
const box = () => { const e = $('.chat'), v = window.visualViewport; if (!e) return; e.style.top = (v?.offsetTop || 0) + 'px'; e.style.height = (v ? v.height : innerHeight) + 'px'; const b = $('#log'); b.scrollTop = b.scrollHeight; };
visualViewport?.addEventListener('resize', box); visualViewport?.addEventListener('scroll', () => { const e = $('.chat'); if (e) e.style.top = visualViewport.offsetTop + 'px'; });
const grow = t => { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 130) + 'px'; };
const say = async () => {
  const t = $('#cT'), c = C, b = t.value.trim(); if (!b || c.busy) return; c.busy = 1; const s = $('.snd'); s.disabled = true; $('#cE').textContent = '';
  try { const m = await rpc('jpi_send', { p_key: K(), p_to: c.uid, p_body: b }); c.draft = ''; last = Date.now(); add([m]); if (C === c && $('#cT')) { $('#cT').value = ''; grow($('#cT')); paint(1); } poll(); }
  catch (e) { if (C === c && $('#cE')) $('#cE').textContent = e.message; } finally { c.busy = 0; if (s.isConnected) { s.disabled = false; $('#cT').focus(); } }
};

/* ---- 站長頁 ---- */
const loadAdm = async () => { try { adm = await rpc('jpi_admin', { p_key: K() }); bad = ''; } catch (e) { adm = null; bad = e.message; } if (A.cur() === 'admin') { const b = $('#adm'); if (b) b.innerHTML = admHtml(); } };
const act = (a, u, t, r) => `<button type="button" class="btn s" data-adm="${a}" data-u="${esc(u || '')}" data-r="${esc(r || '')}">${t}</button>`;
const admHtml = () => !adm ? `<div class="none"><b>${esc(bad || '讀取中')}</b></div>` : `<div class="lt"><div class="nums">${[['帳號', adm.users], ['7 天內新加入', adm.new7], ['7 天內有來', adm.active7], ['登記的行程', adm.trips], ['願意幫買', adm.buyers], ['7 天訊息數', adm.msgs7]].map(n => `<div><b>${+n[1]}</b><span>${n[0]}</span></div>`).join('')}</div></div>
<h2 class="area">檢舉<small>${adm.reports.filter(r => !r.done).length} 件待處理</small></h2>${adm.reports.length ? adm.reports.map(r => `<details class="sp" id="rp-${r.id}"><summary><span class="sm"><b>${esc(r.nick)}</b><span class="tgs"><span class="tg ${r.done ? 'end' : 'hot'}">${r.done ? '處理過' : '待處理'}</span><span class="tg">${when(r.at)}</span></span></span>${ic('down')}</summary><div class="sb"><p><b>原因：</b>${esc(r.reason)}</p>${(r.snap || []).map(m => `<p class="note">${esc(m.from)}：${esc(m.t)}</p>`).join('') || '<p class="note">沒有對話內容</p>'}<div class="act">${r.done ? '' : act('done', '', '標記處理好', r.id)}${r.banned ? act('unban', r.uid, '恢復帳號') : act('ban', r.uid, '停用帳號')}</div></div></details>`).join('') : '<p class="note">沒有檢舉。</p>'}
<h2 class="area">登記的人<small>${adm.people.length} 筆</small></h2>${A.pager('adm', adm.people, 10, p => `<article class="pe">${ava(p.nick)}<div><h3>${esc(p.nick)}</h3><p>${esc(p.cities.join('、'))}　${p.stay ? '長住' : md(p.start) + ' 到 ' + md(p.end)}</p><div class="tgs">${p.hidden ? '<span class="tg end">已隱藏</span>' : ''}${p.banned ? '<span class="tg hot">已停用</span>' : ''}<span class="tg">${esc(p.will)}</span></div><div class="act">${p.uid === A.me.id ? '' : `<button type="button" class="btn s" data-chat="${esc(p.uid)}">傳訊息</button>`}${p.hidden ? act('show', p.uid, '重新顯示') : act('hide', p.uid, '先隱藏')}</div></div></article>`, 'per', '筆')}`;
V.admin = () => `<div class="ph"><h1>站長頁</h1><p>只有站長帳號看得到。一般對話看不到，只看得到被檢舉的那一段。</p></div><div class="body"><div id="adm">${admHtml()}</div></div>`;

/* ---- 動作 ---- */
const twice = (b, t) => { if (b.classList.contains('sure')) return true; const o = b.innerHTML; b.classList.add('sure'); b.textContent = t; setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.innerHTML = o; } }, 4000); };
const WHY = ['要我先付錢，像詐騙', '騷擾或罵人', '假冒別人', '一直打廣告', '其他不舒服的事'];
hook.click.push((d, b) => {
  if (d.chat) { A.need(() => { if (d.chat === A.me.id) return toast('這是你自己的登記'); go('chat-' + d.chat); }); return true; }
  if (d.adm) { if ((d.adm === 'ban' || d.adm === 'hide') && !twice(b, '再按一次確定')) return true; b.disabled = true; rpc('jpi_admin_act', { p_key: K(), p_act: d.adm, p_uid: d.u || null, p_report: d.r ? +d.r : null }).then(() => { toast('處理好了'); return loadAdm().then(tick); }, e => { toast(e.message); b.disabled = false; }); return true; }
  if (d.why) { b.disabled = true; rpc('jpi_report', { p_key: K(), p_other: C.uid, p_reason: d.why }).then(() => { sheet('已送給站長', `<p>站長會看你們最近的 30 則對話來處理。要不要也封鎖這個人？</p><div class="act"><button type="button" class="btn red" data-c="block">封鎖</button><button type="button" class="btn w" data-close="1">先不用</button></div>`); }, e => { toast(e.message); b.disabled = false; }); return true; }
  switch (d.c) {
    case 'sign': A.need(() => redraw()); break;
    case 'old': nx = null; oldForm(); break;
    case 'nick': sheet('改暱稱', `<form data-f="nick"><div class="fd"><label for="sN">暱稱</label><input type="text" id="sN" maxlength="20" autocomplete="off" value="${esc(A.me.nick)}"></div><p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>`); break;
    case 'showk': { const e = $('#kv'), on = b.dataset.on; e.textContent = on ? '••••-'.repeat(3) + '••••' : four(K()); b.dataset.on = on ? '' : '1'; b.textContent = on ? '顯示代碼' : '藏起來'; break; }
    case 'copyk': copy(four(K()), '複製好了，請存到自己的記事本'); break;
    case 'out': if (twice(b, '再按一次登出')) { (A.flushPlan?.() || Promise.resolve(true)).then(ok => { if (ok === false) return toast('行程還沒備份完，請等網路恢復再登出'); A.setMe(null); A.wipePlan?.(); toast('已登出'); redraw(); }); } else toast('登出前先把代碼存好，不然回不來'); break;
    case 'bye': if (twice(b, '再按一次，全部刪除')) rpc('jpi_bye', { p_key: K() }).then(() => { A.setMe(null); A.pull(true); toast('帳號、登記和訊息都刪掉了'); redraw(); }, e => toast(e.message)); else toast('登記、訊息和備份都會刪掉，不能復原'); break;
    case 'again': threads = null; bad = ''; redraw(); break;
    case 'leave': go('msg'); break;
    case 'older': rpc('jpi_msgs', { p_key: K(), p_other: C.uid, p_after: 0, p_before: C.list[0].id }).then(r => { const e = $('#log'), h = e.scrollHeight; C.more = r.list.length === 60; add(r.list); paint(); e.scrollTop = e.scrollHeight - h; }, e => toast(e.message)); break;
    case 'menu': sheet(C.nick || '對話', `<div class="ops">${C.blocked ? '<button type="button" data-c="unblock"><span>解除封鎖</span></button>' : '<button type="button" data-c="block"><span>封鎖這個人</span><small>不再收到他的訊息</small></button>'}<button type="button" data-c="report"><span>檢舉</span><small>交給站長處理</small></button></div>`); break;
    case 'report': sheet('發生什麼事', `<p class="note">送出後，站長會看到你們最近的 30 則對話。</p><div class="ops">${WHY.map(w => `<button type="button" data-why="${w}"><span>${w}</span></button>`).join('')}</div>`); break;
    case 'block': case 'unblock': { const on = d.c === 'block'; b.disabled = true; rpc('jpi_block', { p_key: K(), p_other: C.uid, p_on: on }).then(() => { C.blocked = on; A.blocks = on ? [...A.blocks, C.uid] : A.blocks.filter(x => x !== C.uid); shut(); paint(1); toast(on ? '封鎖了' : '解除封鎖了'); }, e => { toast(e.message); b.disabled = false; }); break; }
    default: return false;
  }
  return true;
});
hook.submit.push(f => {
  const k = f.dataset.f, m = $('.msg', f), b = $('button[type=submit]', f), run = p => { b.disabled = true; m.textContent = ''; p.catch(e => { m.textContent = e.message; }).finally(() => { if (b.isConnected) b.disabled = false; }); };
  if (k === 'say') { say(); return true; }
  if (k === 'sign') { run(rpc('jpi_signup', { p_nick: $('#sN').value }).then(r => { A.setMe(r); const g = nx; nx = null; shut(); toast('帳號建好了'); g?.(); })); return true; }
  if (k === 'nick') { run(rpc('jpi_nick', { p_key: K(), p_nick: $('#sN').value }).then(r => { A.me.nick = typeof r === 'string' ? r : r?.nick || $('#sN').value.trim(); save('me', A.me); shut(); redraw(); A.pull(true).then(() => A.cur() === 'me' && redraw()); })); return true; }
  if (k === 'old') { const key = $('#sK').value.normalize('NFKC').toUpperCase().replace(/[^A-Z0-9]/g, ''); run(rpc('jpi_me', { p_key: key }).then(r => { A.setMe({ ...r, key }); shut(); toast('找回來了'); tick(); redraw(); })); return true; }
});
hook.input.push(t => { if (t.id === 'cT' && C) { C.draft = t.value; grow(t); } });
document.addEventListener('keydown', e => { if (e.target.id === 'cT' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); say(); } });
hook.show.push(h => {
  document.body.classList.toggle('inchat', h.startsWith('chat-'));
  if (h === 'msg') list(); if (h === 'admin') loadAdm();
  if (h.startsWith('chat-')) { if (!A.me) { A.need(() => redraw()); C.err = '先取一個暱稱，才能傳訊息。'; paint(); return; } box(); paint(1); poll(true); }
});
hook.leave.push(h => { if (h.startsWith('chat-')) { clearTimeout(tm); C = null; document.body.classList.remove('inchat'); } });
setInterval(() => { if (!A.cur().startsWith('chat-')) tick(); }, 45000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); if (C) { last = Date.now(); poll(); } } });
setTimeout(tick, 400);
})();
