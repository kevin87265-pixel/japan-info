/* 帳號、站內聊天、站長頁。需要資料庫；config.js 的 v2 沒開就整個不載入 */
(() => {
'use strict';
const A = window.JPA; if (!A.V2) return;
const { $, esc, ic, md, rpc, toast, V, go, redraw, sheet, shut, hook, save, seg } = A;
const K = () => A.me?.key;
const CF = window.JPCFG;
let fk = 0, threads = null, deals = null, bad = '', adm = null, C = null, tm = 0, last = Date.now();
const day = d => new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const hm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
const when = s => { const d = new Date(s); return day(d) === day(new Date()) ? hm(d) : md(day(d)); };
const ava = n => { const c = ['#1f56b5', '#d8432a', '#17805a', '#7a4bb8', '#b0680a', '#0f7f8c']; return `<span class="av" style="background:${c[[...n].reduce((a, x) => a + x.charCodeAt(0), 0) % c.length]}" aria-hidden="true">${esc([...n][0])}</span>`; };
const boss = a => a ? ' <span class="tg hot">站長</span>' : '';

/* ---- 帳號 ---- */
const badge = () => { const e = $('#mdot'); if (e) { e.hidden = !A.unread; e.textContent = A.unread > 99 ? '99+' : A.unread; } const t = $('#tabs a[data-t="people"]'); if (t) { let i = $('.dot', t); if (!A.unread) i?.remove(); else { if (!i) { i = document.createElement('i'); i.className = 'dot'; t.append(i); } i.textContent = A.unread > 99 ? '99+' : A.unread; } } };
A.setMe = m => { A.me = m ? { id: m.id, key: m.key, nick: m.nick, admin: !!m.admin } : null; if (A.me) save('me', A.me); else try { localStorage.removeItem(A.K.me); } catch {} A.unread = 0; A.info = null; deals = null; A.blocks = []; threads = null; badge(); if (A.me) A.syncPlan?.(true); };
const tick = async () => {
  if (!K() || document.hidden) return; const was = A.unread, k = K();
  try { const m = await rpc('jpi_me', { p_key: k }); if (K() !== k) return; Object.assign(A.me, { nick: m.nick, admin: !!m.admin }); save('me', A.me); A.unread = +m.unread || 0; A.blocks = m.blocks || []; A.reports = +m.reports || 0; A.info = m; const e2 = $('#mtodo'); if (e2) { e2.hidden = !(m.todo + (m.reports || 0)); e2.textContent = m.todo + (m.reports || 0); } badge(); if (A.cur() === 'me' && !$('dialog[open]')) meBox(); if (A.cur() === 'msg' && A.unread !== was) list(); }
  catch (e) { if (e.code === 'key' && K() === k) { A.setMe(null); toast('登入過期了，請再登入一次'); if (/^(me|msg|chat-)/.test(A.cur())) redraw(); } }
};
let nx = null, pend = null;
/* ---- 登入：Google 或 LINE。驗過身分才換成本站的登入鑰匙，不經手密碼 ---- */
const UA = navigator.userAgent, inLine = /\bLine\//i.test(UA), inApp = inLine || /FBAN|FBAV|Instagram|Barcelona|Threads|; wv\)/i.test(UA);
const G = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.500 12.200c0-.700-.100-1.400-.200-2H12v3.900h5.900a5 5 0 0 1-2.200 3.300v2.700h3.600c2-1.900 3.200-4.700 3.200-7.900z"/><path fill="#34A853" d="M12 23c3 0 5.500-1 7.300-2.700l-3.600-2.700c-1 .700-2.200 1-3.700 1-2.900 0-5.300-1.900-6.200-4.500H2.100v2.800A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.800 14.100a6.600 6.600 0 0 1 0-4.200V7.100H2.100a11 11 0 0 0 0 9.800z"/><path fill="#EA4335" d="M12 5.400c1.600 0 3.100.600 4.200 1.600l3.200-3.200A11 11 0 0 0 2.100 7.100l3.700 2.800C6.700 7.300 9.100 5.400 12 5.400z"/></svg>';
const lib = {}; const script = u => lib[u] ??= new Promise((ok, no) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => { delete lib[u]; no(new Error('登入頁讀不到，請確認網路再試。')); }; document.head.append(e); });
const post = async b => { let r, j; try { r = await fetch(CF.url + '/functions/v1/jpi-login', { method: 'POST', headers: { apikey: CF.key, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); j = await r.json(); } catch { throw new Error('現在連不上，請等一下再試。'); } if (!r.ok) { const c = /^jpi:(\w+)/.exec(j?.message || '')?.[1]; throw Object.assign(new Error(A.ERR[c] || '登入沒有成功，請再試一次。'), { code: c }); } return j; };
const TERMS = '別人會看到你的暱稱。18 歲以下請先跟家長說。訊息保留 180 天，站長平常看不到你們的對話，有人檢舉才會看到那段內容。加入代表你同意<a href="#rules" target="_blank">使用規則</a>和<a href="#privacy" target="_blank">隱私說明</a>。';
const enter = async (p, t, nick) => {
  const link = pend?.link ? K() : '', r = await post({ p, t, nick: nick || '', link });
  if (r.new) { pend = { p, t }; const [a] = [r.name || '']; sheet('第一次來，取個暱稱', `<form data-f="sign"><div class="fd"><label for="sN">暱稱</label><input type="text" id="sN" maxlength="20" autocomplete="off" placeholder="不用真名"></div><p class="note">${TERMS} 站長會留你登入帳號的名稱${p === 'google' ? '和信箱' : ''}，只用來處理糾紛，不會公開。</p><p class="msg" role="alert"></p><button class="btn" type="submit">加入會員</button></form>`); return; }
  pend = null; if (r.linked) { shut(); toast('綁定好了'); await tick(); redraw(); return; }
  A.setMe(r); const g = nx; nx = null; shut(); toast('登入好了');
  const old = A.load('mine').filter(m => m.key); if (old.length) { let n = 0; for (const m of old) try { if (await rpc('jpi_claim', { p_key: K(), p_id: m.id, p_old: m.key })) n++; } catch {} save('mine', []); if (n) { A.pull(true); toast('之前登記的行程接回來了'); } }
  await tick(); if (g) g(); else redraw();
};
const back = () => { try { sessionStorage.jpinfo_back = JSON.stringify({ h: location.hash, form: A.st.form, link: !!pend?.link, at: Date.now() }); } catch {} };
const line = async () => { await script('https://static.line-scdn.net/liff/edge/2/sdk.js'); const L = window.liff; await L.init({ liffId: CF.liff }); return L; };
const byLine = async () => {
  if (CF.fake) return enter('line', prompt2('line'));
  const L = await line(), d = L.isLoggedIn() ? L.getDecodedIDToken() : null; if (d && d.exp * 1000 > Date.now() + 60000) return enter('line', L.getIDToken());
  if (L.isLoggedIn()) L.logout(); back(); L.login({ redirectUri: location.origin + location.pathname });
};
const prompt2 = p => 'x:' + (window.FAKE?.[p] || p + '-1') + ':測試';
const google = async () => {
  const e = $('#gb'); if (!e) return; if (CF.fake) { e.innerHTML = `<button type="button" class="lg" data-c="fakeg">${G}用 Google 登入</button>`; return; }
  try { await script('https://accounts.google.com/gsi/client'); } catch (x) { e.innerHTML = `<p class="note">${esc(x.message)}</p>`; return; }
  const g = window.google.accounts.id; g.initialize({ client_id: CF.google, callback: r => say2(enter('google', r.credential)), ux_mode: 'popup', auto_select: false, itp_support: true });
  if (e.isConnected) g.renderButton(e, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', logo_alignment: 'center', width: Math.min(360, e.clientWidth || 320), locale: 'zh_TW' });
};
const say2 = p => p.catch(e => { const m = $('#lgE'); if (m) m.textContent = e.message; else toast(e.message); });
const lgBtns = o => `${CF.liff && o !== 'google' ? '<button type="button" class="lg ln" data-c="line"><b>LINE</b>用 LINE 登入</button>' : ''}${CF.google && o !== 'line' ? inApp ? `<p class="note">${inLine ? '在 LINE 裡面只能用 LINE 登入。' : ''}要用 Google 登入，請點右上角選單，改用手機的瀏覽器打開。</p>` : '<div id="gb" class="gb"></div>' : ''}<p class="msg" id="lgE" role="alert"></p>`;
A.need = f => { if (A.me) return f(); nx = f; pend = null; sheet('登入或加入會員', `<p>第一次登入就會加入會員，不用另外設密碼。</p><div class="lgs">${lgBtns()}</div><p class="note">登入後可以傳訊息、登記行程，換手機也看得到自己的資料。</p>`); google(); };
/* 從 LINE 登入頁回來：接著把登入做完，回到剛剛的畫面 */
const resume = async () => {
  if (!CF.liff || CF.fake || !/[?&](code|liffClientId|liff\.state|error)=/.test(location.search)) return; let b = null; try { b = JSON.parse(sessionStorage.jpinfo_back || 'null'); delete sessionStorage.jpinfo_back; } catch {}
  try { const L = await line(); history.replaceState(null, '', location.pathname + (b?.h || '')); if (b?.form) A.st.form = b.form; go((b?.h || '#home').slice(1)); if (L.isLoggedIn()) { if (b?.link) pend = { link: 1 }; await enter('line', L.getIDToken()); } } catch (e) { history.replaceState(null, '', location.pathname + (b?.h || '')); toast(e.message || 'LINE 登入沒有成功'); }
};

/* ---- 實名資料：只有自己和站長看得到 ---- */
A.needReal = (f, why) => A.need(() => { if (A.info?.real) return f(); nr = f; sheet('先留真實資料', `<form data-f="real"><p>${why || '幫買和請人買之前，雙方都要留姓名和手機，避免跑單。'}</p><div class="fd"><label for="rN">真實姓名</label><input type="text" id="rN" maxlength="40" autocomplete="name"></div><div class="fd"><label for="rP">手機號碼</label><input type="text" id="rP" maxlength="20" autocomplete="tel" placeholder="例：0912345678"></div><label class="ck"><input type="checkbox" id="rO"><span>我同意本站保存姓名和手機，只在處理跑單和糾紛時使用。</span></label><p class="note">對方看不到，只會看到「已留資料」。只有站長看得到。刪除帳號時會一起刪掉。</p><p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>`); });
let nr = null, at = '跑單';
const stars = n => `<fieldset class="fd"><legend>幾顆星</legend><div class="sts">${[1, 2, 3, 4, 5].map(i => `<label class="rd"><input type="radio" name="vS" value="${i}"${i === n ? ' checked' : ''}><span>${i} ★</span></label>`).join('')}</div></fieldset>`;
const star = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const chips = (c, u) => !c ? '' : `${c.n ? u ? `<button type="button" class="tg rv" data-rv="${esc(u)}">★ ${(+c.star).toFixed(1)}（${c.n}）</button>` : `<span class="tg rv">★ ${(+c.star).toFixed(1)}（${c.n}）</span>` : ''}${c.real ? '<span class="tg on">已留資料</span>' : ''}${c.done ? `<span class="tg of">完成 ${c.done} 次</span>` : ''}${c.late ? `<span class="tg soon">臨時取消 ${c.late} 次</span>` : ''}${c.flake ? `<span class="tg hot">跑單 ${c.flake} 次</span>` : ''}`;
A.chips = chips;

/* ---- 約定單 ---- */
const ST = { ask: ['soon', '等回覆'], ok: ['on', '約好了'], no: ['end', '沒成立'], cancel: ['end', '已取消'], done: ['of', '完成'], flake: ['hot', '回報跑單'] };
const dbtn = (a, i, t, c) => `<button type="button" class="btn s${c || ''}" data-da="${a}" data-i="${i}">${t}</button>`;
const deal = (d, who) => { const act = d.status === 'ask' ? d.mine ? dbtn('no', d.id, '收回') : dbtn('yes', d.id, '同意', ' go') + dbtn('no', d.id, '不接受') : d.status === 'ok' ? (d.idone ? '' : dbtn('done', d.id, d.role === 'buyer' ? '我收到了' : '我交貨了', ' go')) + (d.past && !(d.odone && d.role === 'seller') ? dbtn('flake', d.id, '對方跑單') : '') + (d.idone || d.odone ? '' : dbtn('cancel', d.id, '取消')) : d.rate ? `<button type="button" class="btn s go" data-rate="${d.id}" data-n="${esc(d.nick)}">評價對方</button>` : '';
  return `<article class="dl"><div class="tgs"><span class="tg ${ST[d.status][0]}">${d.status === 'flake' ? d.fok == null ? '跑單，站長處理中' : d.fok ? '跑單，已確認' : '跑單不成立' : ST[d.status][1]}</span><span class="tg">${d.role === 'buyer' ? '我請人買' : '我幫忙買'}</span></div><h3>${esc(d.item)} × ${d.qty}</h3><dl>${who ? `<dt>對方</dt><dd>${d.other ? `<a href="#chat-${esc(d.other)}">${esc(d.nick)}</a>` : esc(d.nick)}</dd>` : ''}<dt>哪天</dt><dd>${md(d.day)} 星期${A.wd(d.day)}</dd><dt>在哪</dt><dd>${esc(d.place)}</dd>${d.yen != null ? `<dt>價格</dt><dd>約 ${d.yen.toLocaleString('en-US')} 日圓</dd>` : ''}${d.note ? `<dt>備註</dt><dd>${esc(d.note)}</dd>` : ''}</dl>${d.status === 'ok' && d.idone ? '<p class="note">你按過完成了，等對方按。</p>' : d.status === 'ok' && d.odone ? '<p class="note">對方按過完成了，沒問題就換你按。</p>' : ''}${act ? `<div class="act">${act}</div>` : ''}</article>`; };
const RULE = '約定單只是留紀錄，本站不收款，也不保證交易。交貨前三天內才取消，會記「臨時取消」；沒出現也沒說，對方可以回報跑單，站長確認後會公開次數，兩次就不能再約。';
const dealSheet = () => sheet('和' + (C.nick || '對方') + '的約定單', `<div class="act" style="margin-top:0"><button type="button" class="btn" data-c="newdeal">${ic('plus')}開一張約定單</button></div>${(C.deals || []).map(d => deal(d)).join('') || '<p class="note">說好要買什麼、哪天在哪交貨，就開一張，雙方同意才算數。</p>'}<p class="note" style="margin-top:16px">${RULE}</p>`, 'tall');
const dealForm = () => { const T = A.today(), days = Array.from({ length: 120 }, (_, i) => A.plus(T, i)); sheet('開約定單', `<form data-f="deal"><fieldset class="fd"><legend>誰買</legend><div class="pk"><label class="rd"><input type="radio" name="dR" value="buyer" checked><span>我請對方買</span></label><label class="rd"><input type="radio" name="dR" value="seller"><span>我幫對方買</span></label></div></fieldset><div class="fd"><label for="dI">買什麼</label><input type="text" id="dI" maxlength="80" autocomplete="off" placeholder="品名、顏色、尺寸"></div><div class="hf"><div class="fd"><label for="dQ">幾個</label><select id="dQ">${Array.from({ length: 30 }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></div><div class="fd"><label for="dY">日圓<small>可不填</small></label><input type="text" id="dY" maxlength="9" autocomplete="off"></div></div><div class="fd"><label for="dD">哪天交貨</label><select id="dD">${days.map(d => `<option value="${d}">${md(d)} 星期${A.wd(d)}</option>`).join('')}</select></div><div class="fd"><label for="dP">在哪交貨</label><input type="text" id="dP" maxlength="60" autocomplete="off" placeholder="約公共場所，不要寫住址"></div><div class="fd"><label for="dN">備註<small>可不填</small></label><input type="text" id="dN" maxlength="200" autocomplete="off"></div><p class="note">${RULE}</p><p class="msg" role="alert"></p><button class="btn" type="submit">送給對方同意</button></form>`, 'tall'); };
const loadDeals = async () => { if (!K()) return; try { deals = await rpc('jpi_deals', { p_key: K(), p_other: null }); bad = ''; } catch (e) { bad = e.message; } const b = $('#dls'); if (b) b.innerHTML = dealRows(); };
const dealRows = () => !deals ? `<div class="none"><b>${esc(bad || '讀取中')}</b></div>` : deals.length ? A.pager('deals', deals, 8, d => deal(d, 1), 'dlg2', '張') : '<div class="none"><b>還沒有約定單</b><p>在對話上方按「約定單」就能開。</p></div>';
V.deals = () => `<div class="ph"><button type="button" class="back" data-back="me">${ic('back')}我的帳號</button><h1>我的約定單</h1></div><div class="body">${A.me ? `<div id="dls">${dealRows()}</div>` : ''}<p class="note" style="margin-top:18px">${RULE}</p></div>`;
const copy = (t, ok) => Promise.resolve(navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => toast(ok), () => toast('這裡不能複製，請長按文字選取'));

const inn = () => { const i = A.info || {}, c = i.score || {}; return `<div class="mec">${ava(A.me.nick)}<div><h2>${esc(A.me.nick)}${boss(A.me.admin)}</h2><button type="button" class="lnk" data-c="nick">改暱稱</button></div></div>${chips({ ...c, real: 0 }) ? `<div class="tgs" style="margin-bottom:12px">${chips({ ...c, real: 0 }, A.me.id)}</div>` : ''}
<div class="ops menu">${A.me.admin ? `<a href="#admin"><span>站長頁</span>${A.reports ? `<i class="dot">${A.reports}</i>` : ''}</a>` : ''}<a href="#deals"><span>我的約定單</span>${i.todo ? `<i class="dot">${i.todo}</i>` : ''}</a><button type="button" data-c="bell"><span>手機通知</span><small id="brow">${bell ? '開著，再按一次關掉' : '關著。有新訊息時提醒你'}</small></button><button type="button" data-c="real"><span>真實資料</span><small>${i.real ? `${esc(i.real.name)}，${esc(i.real.phone)}` : '還沒留。幫買和請人買之前要填'}</small></button>${[['google', 'Google', CF.google], ['line', 'LINE', CF.liff]].filter(x => x[2]).map(x => i[x[0]] ? `<p><span>${x[1]} 登入</span><small>已綁定</small></p>` : `<button type="button" data-c="link" data-w="${x[0]}"><span>綁定 ${x[1]}</span><small>兩種都綁，哪個登入都是同一個帳號</small></button>`).join('')}</div>`; };
const meBox = () => { const b = $('#mei'); if (b) b.innerHTML = inn(); };
V.me = () => {
  if (!A.me) return `<div class="ph"><h1>我的帳號</h1><p>登入後可以傳訊息，換手機也看得到行程。</p></div><div class="body"><div class="none"><b>還沒登入</b><p>用 Google 或 LINE 就能登入，不用另外設密碼。</p><button type="button" class="btn" data-c="sign">登入或加入會員</button></div></div>`;
  const mine = A.trips().filter(t => t.uid === A.me.id); A.pull();
  return `<div class="ph"><h1>我的帳號</h1></div><div class="body"><div id="mei">${inn()}</div>
<h2 class="area">我登記在日本的日子</h2>${mine.length ? `<div class="per">${mine.map(A.person).join('')}</div>` : '<p class="note">還沒有登記。</p>'}<div class="act"><a class="btn s" href="#join">${ic('plus')}登記一趟</a></div>
<h2 class="area">離開</h2><div class="act"><button type="button" class="btn s" data-c="out">登出這支手機</button><button type="button" class="btn s" data-c="bye">刪除帳號</button></div><p class="note">刪除帳號會刪掉登記、訊息、行程備份和真實資料。確認過的跑單次數會保留，避免重新註冊就歸零。</p></div>`;
};

/* ---- 訊息列表 ---- */
const list = async () => { if (!K()) return; try { threads = await rpc('jpi_threads', { p_key: K() }); bad = ''; } catch (e) { bad = e.message; } const b = $('#ths'); if (b) b.innerHTML = rows(); };
const rows = () => !threads ? `<div class="none"><b>${bad ? '現在讀不到訊息' : '訊息讀取中'}</b>${bad ? `<p>${esc(bad)}</p><button type="button" class="btn" data-c="again">再讀一次</button>` : ''}</div>` : threads.length ? `<div class="ths">${threads.map(t => `<a href="#chat-${esc(t.id)}">${ava(t.nick)}<span class="tb"><b>${esc(t.nick)}${boss(t.admin)}</b><small>${t.blocked ? '已封鎖' : (t.me ? '我：' : '') + esc(t.t)}</small></span><span class="te"><time>${when(t.at)}</time>${t.unread ? `<i class="dot">${t.unread}</i>` : ''}</span></a>`).join('')}</div>` : `<div class="none"><b>還沒有訊息</b><p>到「誰在日本」找可以聊的人，按「傳訊息」就會出現在這裡。</p><a class="btn" href="#people">看誰在日本</a></div>`;
V.msg = () => `<div class="ph"><h1>我的訊息</h1><p>只有你和對方看得到。</p>${seg('msg', A.SEG3)}</div><div class="body">${A.me ? `${A.me.admin && A.reports ? `<a class="tip" href="#admin">${ic('warn')}<span><b>站長頁有 ${A.reports} 件要處理</b>檢舉、跑單或來信</span></a>` : ''}<div id="btip">${bellTip()}</div><div id="ths">${rows()}</div>` : `<div class="none"><b>先登入</b><p>用 Google 或 LINE 登入，就能收發訊息。</p><button type="button" class="btn" data-c="sign">登入或加入會員</button></div>`}</div>`;

/* ---- 對話 ---- */
V.chat = uid => {
  if (!C || C.uid !== uid) C = { uid, list: [], read: 0, nick: (A.net.list || []).find(t => t.uid === uid)?.nick || '', ok: 0, err: '', draft: pre?.uid === uid ? `我可以幫你買「${pre.item}」。` : '', pre: pre?.uid === uid ? pre : null };
  return `<div class="chat"><header><button type="button" class="x" data-c="leave" aria-label="回訊息列表">${ic('back')}</button><h1 id="cN">${esc(C.nick || '對話')}</h1><button type="button" class="x" data-c="menu" aria-label="封鎖或檢舉">${ic('more')}</button></header><div class="cbar"><div class="tgs" id="cS"></div><button type="button" class="btn s" data-c="deals">約定單<i class="dot" id="cD" hidden></i></button></div><p class="safe">先不要付款，也不要給證件、卡號、住址。</p><div class="log" id="log" tabindex="0" aria-live="polite"></div>
<form data-f="say"><p class="msg" id="cE" role="alert"></p><div><textarea id="cT" rows="1" maxlength="500" placeholder="打訊息" aria-label="訊息">${esc(C.draft)}</textarea><button type="submit" class="snd" aria-label="送出">${ic('send')}</button></div></form></div>`;
};
const paint = stick => {
  const b = $('#log'); if (!b || !C) return; const end = stick || b.scrollHeight - b.scrollTop - b.clientHeight < 80, rd = Math.max(0, ...C.list.filter(m => m.me && m.id <= C.read).map(m => m.id)); let d = '';
  $('#cN').innerHTML = esc(C.nick || '對話') + boss(C.admin);
  $('#cS').innerHTML = C.ok ? chips(C.score, C.uid) || '<span class="note">還沒留資料</span>' : ''; const dn = (C.deals || []).filter(x => ['ask', 'ok'].includes(x.status)).length, de = $('#cD'); de.hidden = !dn; de.textContent = dn;
  b.innerHTML = `${C.more ? '<button type="button" class="btn s" data-c="older">看更早的訊息</button>' : ''}${C.ok && !C.list.length ? '<p class="note mid">打聲招呼吧。對方回覆前，最多先傳 5 則。</p>' : ''}${!C.ok ? `<p class="note mid">${esc(C.err || '讀取中')}</p>` : ''}${C.list.map(m => { const t = new Date(m.at), x = day(t), h = x === d ? '' : `<p class="dd">${md(x)}</p>`; d = x; return `${h}<div class="bb2${m.me ? ' me' : ''}"><p>${esc(m.t)}</p><small>${m.id === rd ? '已讀 ' : ''}${hm(t)}</small></div>`; }).join('')}${C.blocked ? '<p class="note mid">你封鎖了這個人。</p>' : C.gone ? '<p class="note mid">對方已經離開。</p>' : ''}`;
  const t = $('#cT'); if (t) t.disabled = !!(C.blocked || C.gone);
  if (end) b.scrollTop = b.scrollHeight;
};
const add = l => { const s = new Set(C.list.map(m => m.id)); l = l.filter(m => !s.has(m.id)); if (l.length) C.list = [...C.list, ...l].sort((a, b) => a.id - b.id); return l.length; };
const poll = async first => {
  clearTimeout(tm); const c = C; if (!c || !K() || A.cur() !== 'chat-' + c.uid) return;
  if (!document.hidden) try {
    const r = await rpc('jpi_msgs', { p_key: K(), p_other: c.uid, p_after: c.list.at(-1)?.id || 0, p_before: 0 }); if (C !== c) return;
    const dsig = JSON.stringify([c.deals, c.score]), sig = [c.read, c.blocked, c.gone, c.nick, c.ok, c.admin].join(); if (!c.ok && !c.list.length) c.more = r.list.length === 60;
    Object.assign(c, { nick: r.nick, admin: r.admin, gone: r.gone, blocked: r.blocked, read: r.read, score: r.score, deals: r.deals, ok: 1, err: '' }); const n = add(r.list); if (n) last = Date.now();
    if (n || dsig !== JSON.stringify([c.deals, c.score]) || sig !== [c.read, c.blocked, c.gone, c.nick, c.ok, c.admin].join()) paint(first); if (first) tick();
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

/* ---- 需求牆：想請人買的貼出來，願意幫買的來聊 ---- */
let wl = null, pre = null, wbad = '';
const loadW = async () => { try { wl = await rpc('jpi_wants'); wbad = ''; } catch (e) { wbad = e.message; } const b = $('#wls'); if (b) b.innerHTML = wRows(); };
const wcard = w => { const mine = A.me?.id === w.uid; return `<article class="dl"><h3 style="margin-top:0">${esc(w.item)} × ${w.qty}</h3><dl><dt>預算</dt><dd>${w.yen != null ? `最多 ${w.yen.toLocaleString('en-US')} 日圓${A.RT() ? `<span class="note">　${A.twd(w.yen)}</span>` : ''}` : '可以談'}</dd><dt>什麼時候要</dt><dd>${md(w.day)} 前</dd><dt>怎麼拿</dt><dd>${esc(w.place)}</dd>${w.note ? `<dt>備註</dt><dd>${esc(w.note)}</dd>` : ''}</dl><p class="who">${esc(w.nick)}</p><div class="tgs">${mine ? '<span class="tg soon">我貼的</span>' : chips(w.score, w.uid)}${w.hidden ? '<span class="tg end">已隱藏</span>' : ''}</div><div class="act">${mine ? `<button type="button" class="btn s" data-wc="${w.id}">找到人了，收掉</button>` : `<button type="button" class="btn s go" data-wt="${w.id}">${ic('msg')}我可以幫買</button>`}${A.me?.admin && !mine ? `<button type="button" class="btn s" data-wh="${w.id}">隱藏</button>` : ''}</div></article>`; };
const wRows = () => { if (!wl) return `<div class="none"><b>${wbad ? '現在讀不到' : '讀取中'}</b>${wbad ? `<p>${esc(wbad)}</p>` : ''}</div>`; const l = wl.filter(w => !A.blocks.includes(w.uid)); return l.length ? A.pager('wants', l, 8, wcard, 'dlg2', '則') : '<div class="none"><b>還沒有人貼</b><p>想請人從日本買東西，貼一則就好。願意幫買的人會傳訊息給你。</p></div>'; };
const wForm = () => { const T = A.today(); sheet('貼一則需求', `<form data-f="want"><div class="fd"><label for="wI">想買什麼</label><input type="text" id="wI" maxlength="80" autocomplete="off" placeholder="品名、顏色、尺寸、哪裡有賣"></div><div class="hf"><div class="fd"><label for="wQ">幾個</label><select id="wQ">${Array.from({ length: 30 }, (_, i) => `<option>${i + 1}</option>`).join('')}</select></div><div class="fd"><label for="wY">預算日圓<small>可不填</small></label><input type="text" id="wY" maxlength="9" autocomplete="off"></div></div><div class="fd"><label for="wD">最晚什麼時候要</label><select id="wD">${Array.from({ length: 90 }, (_, i) => A.plus(T, i + 1)).map((d, i) => `<option value="${d}"${i === 29 ? ' selected' : ''}>${md(d)} 星期${A.wd(d)}</option>`).join('')}</select></div><div class="fd"><label for="wP">想怎麼拿</label><input type="text" id="wP" maxlength="60" autocomplete="off" placeholder="例：台中面交、超商店到店。不要寫住址"></div><div class="fd"><label for="wN">備註<small>可不填</small></label><input type="text" id="wN" maxlength="200" autocomplete="off"></div><p class="note">大家都看得到這則。藥品、菸酒、肉製品和仿冒品不能貼。先不要付款，談好後在聊天裡開約定單。</p><p class="msg" role="alert"></p><button class="btn" type="submit">貼上去</button></form>`, 'tall'); };
V.wants = () => `<div class="ph"><h1>需求牆</h1><p>想請人從日本買的東西，都貼在這裡。</p>${seg('wants', A.SEG3)}<div class="act" style="margin-bottom:0"><button type="button" class="btn red" data-c="want">${ic('plus')}我想請人買</button></div></div><div class="body"><div id="wls">${wRows()}</div><p class="note" style="margin-top:18px">本站不收款、不經手商品。需求是本人自己貼的，沒有查證。</p></div>`;

/* ---- 手機通知。通知裡不放內容，只說有新消息 ---- */
const can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, ios = /iPhone|iPad/.test(UA) || (/Mac/.test(UA) && navigator.maxTouchPoints > 1);
let bell = null; /* null 還不知道、true 開著、false 關著 */
const bellNow = async () => { if (CF.fake && window.FAKEBELL !== undefined) return bell ??= window.FAKEBELL; if (!can) return bell = false; try { const s = await (await navigator.serviceWorker.getRegistration('./'))?.pushManager.getSubscription(); return bell = !!s && Notification.permission === 'granted' && A.load('bell').includes(A.me?.id); } catch { return bell = false; } };
const key8 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0));
const bellOn = async () => {
  if (inApp) return sheet('要換瀏覽器開', `<p>${inLine ? 'LINE' : '這個 App'} 裡面不能開通知。先點右上角的選單，選「用${ios ? ' Safari' : '瀏覽器'}開啟」，登入後再開一次。</p>`);
  if (!can) return ios ? sheet('先加到手機桌面', '<p>iPhone 要先把網站加到桌面，從桌面圖示打開、登入後，才能開通知。</p><button type="button" class="btn" data-install="1">教我怎麼加</button>') : toast('這個瀏覽器不能開通知');
  if (await Notification.requestPermission() !== 'granted') return sheet('通知被擋住了', '<p>到手機的設定，找到這個瀏覽器或「日本資訊站」，把通知打開，再回來按一次。</p>');
  const reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; const pub = await rpc('jpi_push_pub'); if (!pub) throw new Error('通知還沒準備好，請晚點再試。');
  const s = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key8(pub) }); await rpc('jpi_sub', { p_key: K(), p_ep: s.endpoint, p_on: true }); save('bell', [A.me.id]); bell = true; toast('通知開好了');
};
const bellOff = async quiet => { try { const s = await (await navigator.serviceWorker?.getRegistration('./'))?.pushManager.getSubscription(); if (s) { await rpc('jpi_sub', { p_key: K(), p_ep: s.endpoint, p_on: false }).catch(() => {}); await s.unsubscribe(); } } catch {} save('bell', []); bell = false; if (!quiet) toast('通知關掉了'); };
const bellTip = () => bell === false ? `<div class="tip">${ic('msg')}<span><b>開手機通知</b>有人傳訊息時，不用開著網站也知道。</span><button type="button" class="btn s" data-c="bell">開通知</button></div>` : '';
const bellDraw = () => { const t = $('#btip'); if (t) t.innerHTML = bellTip(); const r = $('#brow'); if (r) r.textContent = bell ? '開著，再按一次關掉' : '關著。有新訊息時提醒你'; };

/* ---- 站長頁 ---- */
let notes = [];
const loadAdm = async () => { try { [adm, notes] = await Promise.all([rpc('jpi_admin', { p_key: K() }), rpc('jpi_notes', { p_key: K() })]); bad = ''; } catch (e) { adm = null; bad = e.message; } if (A.cur() === 'admin') { const b = $('#adm'); if (b) b.innerHTML = admHtml(); } };
const act = (a, u, t, r) => `<button type="button" class="btn s" data-adm="${a}" data-u="${esc(u || '')}" data-r="${esc(r || '')}">${t}</button>`;
const ADM = {
  跑單: () => `<h2 class="area">跑單回報<small>${adm.flakes.filter(f => f.fok == null).length} 件待處理</small></h2>${adm.flakes.length ? adm.flakes.map(f => `<details class="sp" id="fk-${f.id}"><summary><span class="sm"><b>${esc(f.who)}</b><span class="tgs"><span class="tg ${f.fok == null ? 'hot' : 'end'}">${f.fok == null ? '待處理' : f.fok ? '確認跑單' : '不成立'}</span><span class="tg">${md(f.day)}</span></span></span>${ic('down')}</summary><div class="sb"><dl><dt>東西</dt><dd>${esc(f.item)} × ${f.qty}</dd><dt>地點</dt><dd>${esc(f.place)}</dd><dt>回報人</dt><dd>${esc(f.by)}：${esc(f.why)}</dd>${f.real ? `<dt>姓名</dt><dd>${esc(f.real.name)}</dd><dt>手機</dt><dd><a href="tel:${esc(f.real.phone)}">${esc(f.real.phone)}</a></dd>` : ''}</dl><div class="act">${f.fok === true ? '' : act('flakeyes', '', '確認跑單', f.id)}${f.fok === false ? '' : act('flakeno', '', f.fok ? '改成不成立' : '不成立', f.id)}${f.whoid ? `<button type="button" class="btn s" data-chat="${esc(f.whoid)}">問本人</button>` : ''}</div></div></details>`).join('') : '<p class="note">沒有跑單回報。</p>'}`,
  評價: () => `${adm.reviews.length ? A.pager('arv', adm.reviews, 8, v => `<article class="rvw"><b class="st" aria-label="${v.stars} 顆星">${star(v.stars)}</b><p>${esc(v.body || '沒有留言')}</p><small>${esc(v.who)} 給 ${esc(v.nick)}，${when(v.at)}</small><div class="tgs">${v.hidden ? '<span class="tg end">已隱藏</span>' : ''}${v.edited ? '<span class="tg soon">改過</span>' : ''}</div><button type="button" class="btn s" data-erv="${v.id}">修改</button></article>`, 'rvs', '則') : '<p class="note">還沒有評價。</p>'}`,
  檢舉: () => `<h2 class="area">檢舉<small>${adm.reports.filter(r => !r.done).length} 件待處理</small></h2>${adm.reports.length ? adm.reports.map(r => `<details class="sp" id="rp-${r.id}"><summary><span class="sm"><b>${esc(r.nick)}</b><span class="tgs"><span class="tg ${r.done ? 'end' : 'hot'}">${r.done ? '處理過' : '待處理'}</span><span class="tg">${when(r.at)}</span></span></span>${ic('down')}</summary><div class="sb"><p><b>原因：</b>${esc(r.reason)}</p>${(r.snap || []).map(m => `<p class="note">${esc(m.from)}：${esc(m.t)}</p>`).join('') || '<p class="note">沒有對話內容</p>'}<div class="act">${r.done ? '' : act('done', '', '標記處理好', r.id)}${r.banned ? act('unban', r.uid, '恢復帳號') : act('ban', r.uid, '停用帳號')}</div></div></details>`).join('') : '<p class="note">沒有檢舉。</p>'}`,
  來信: () => `<h2 class="area">來信<small>${notes.filter(n => !n.done).length} 封待處理</small></h2>${notes.length ? A.pager('ntl', notes, 8, n => `<article class="rvw"><p style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(n.body)}</p><small>${n.nick ? esc(n.nick) : '沒登入的人'}，${when(n.at)}</small>${n.reply ? `<p class="note">回覆到：${esc(n.reply)}</p>` : ''}<div class="act">${n.done ? '<span class="tg end">處理過</span>' : `<button type="button" class="btn s" data-nd="${n.id}">標記處理好</button>`}${n.uid && n.uid !== A.me.id ? `<button type="button" class="btn s" data-chat="${esc(n.uid)}">傳訊息</button>` : ''}</div></article>`, 'rvs', '封') : '<p class="note">還沒有來信。</p>'}`,
  會員: () => `<h2 class="area">登記的人<small>${adm.people.length} 筆</small></h2>${A.pager('adm', adm.people, 10, p => `<article class="pe">${ava(p.nick)}<div><h3>${esc(p.nick)}</h3><p>${esc(p.cities.join('、'))}　${p.stay ? '長住' : md(p.start) + ' 到 ' + md(p.end)}</p><div class="tgs">${p.hidden ? '<span class="tg end">已隱藏</span>' : ''}${p.banned ? '<span class="tg hot">已停用</span>' : ''}<span class="tg">${esc(p.will)}</span>${chips({ ...p.score, real: 0 }, p.uid)}</div>${p.rname ? `<p class="note">${esc(p.rname)}　<a href="tel:${esc(p.rphone)}">${esc(p.rphone)}</a></p>` : '<p class="note">沒留真實資料</p>'}${p.mail ? `<p class="note">${esc(p.mail)}</p>` : ''}<div class="act">${p.uid === A.me.id ? '' : `<button type="button" class="btn s" data-chat="${esc(p.uid)}">傳訊息</button>`}${p.hidden ? act('show', p.uid, '重新顯示') : act('hide', p.uid, '先隱藏')}</div></div></article>`, 'per', '筆')}`,
  數字: () => `<div class="lt"><div class="nums">${[['帳號', adm.users], ['7 天內新加入', adm.new7], ['7 天內有來', adm.active7], ['登記的行程', adm.trips], ['願意幫買', adm.buyers], ['7 天訊息數', adm.msgs7], ['有留真實資料', adm.reals], ['約定單', adm.deals]].map(n => `<div><b>${+n[1]}</b><span>${n[0]}</span></div>`).join('')}</div></div>`
};
const admHtml = () => { if (!adm) return `<div class="none"><b>${esc(bad || '讀取中')}</b></div>`; const n = { 跑單: adm.flakes.filter(f => f.fok == null).length, 檢舉: adm.reports.filter(r => !r.done).length, 來信: notes.filter(n => !n.done).length }; return `<div class="seg s6 ad">${Object.keys(ADM).map(k => `<button type="button" data-at="${k}" aria-pressed="${k === at}">${k}${n[k] ? `<i class="dot">${n[k]}</i>` : ''}</button>`).join('')}</div>${ADM[at]()}`; };
V.admin = () => `<div class="ph"><h1>站長頁</h1><p>只有站長帳號看得到。一般對話看不到，只看得到被檢舉的那一段。</p></div><div class="body"><div id="adm">${admHtml()}</div></div>`;

/* ---- 動作 ---- */
const twice = (b, t) => { if (b.classList.contains('sure')) return true; const o = b.innerHTML; b.classList.add('sure'); b.textContent = t; setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.innerHTML = o; } }, 4000); };
const WHY = ['要我先付錢，像詐騙', '騷擾或罵人', '假冒別人', '一直打廣告', '其他不舒服的事'];
hook.click.push((d, b) => {
  if (d.chat) { A.need(() => { if (d.chat === A.me.id) return toast('這是你自己的登記'); go('chat-' + d.chat); }); return true; }
  if (d.adm) { if (/^(ban|hide|flakeyes)$/.test(d.adm) && !twice(b, '再按一次確定')) return true; b.disabled = true; rpc('jpi_admin_act', { p_key: K(), p_act: d.adm, p_uid: d.u || null, p_report: d.r ? +d.r : null }).then(() => { toast('處理好了'); return loadAdm().then(tick); }, e => { toast(e.message); b.disabled = false; }); return true; }
  if (d.nd) { b.disabled = true; rpc('jpi_note_done', { p_key: K(), p_id: +d.nd }).then(() => { toast('處理好了'); return loadAdm().then(tick); }, e => { toast(e.message); b.disabled = false; }); return true; }
  if (d.why) { b.disabled = true; rpc('jpi_report', { p_key: K(), p_other: C.uid, p_reason: d.why }).then(() => { sheet('已送給站長', `<p>站長會看你們最近的 30 則對話來處理。要不要也封鎖這個人？</p><div class="act"><button type="button" class="btn red" data-c="block">封鎖</button><button type="button" class="btn w" data-close="1">先不用</button></div>`); }, e => { toast(e.message); b.disabled = false; }); return true; }
  if (d.rv) { sheet('評價', '<p class="note">讀取中</p>', 'tall'); rpc('jpi_reviews', { p_uid: d.rv }).then(r => sheet((r?.nick || '') + '的評價', r?.list.length ? `<div class="tgs">${chips(r.score)}</div>${r.list.map(v => `<article class="rvw"><b class="st" aria-label="${v.stars} 顆星">${star(v.stars)}</b><p>${esc(v.body || '沒有留言')}</p><small>${esc(v.nick)}，${md(day(new Date(v.at)))}${v.edited ? '，站長修改過' : ''}</small></article>`).join('')}` : '<p>還沒有評價。</p>', 'tall'), e => { shut(); toast(e.message); }); return true; }
  if (d.rate) { fk = +d.rate; sheet('評價' + d.n, `<form data-f="rate">${stars(0)}<div class="fd"><label for="vB">留言<small>可不填</small></label><textarea id="vB" rows="3" maxlength="200" placeholder="準不準時、好不好溝通"></textarea></div><p class="note">送出後不能自己改。雙方都評完，或過 7 天，才會公開；跑單的評價會直接公開。不要寫別人的姓名和電話。</p><p class="msg" role="alert"></p><button class="btn" type="submit">送出評價</button></form>`); return true; }
  if (d.erv) { const v = adm.reviews.find(x => x.id === +d.erv); fk = v.id; sheet('修改評價', `<form data-f="erv"><p>${esc(v.who)} 給 ${esc(v.nick)}</p>${stars(v.stars)}<div class="fd"><label for="vB">留言</label><textarea id="vB" rows="3" maxlength="200">${esc(v.body)}</textarea></div><label class="ck"><input type="checkbox" id="vH"${v.hidden ? ' checked' : ''}><span>隱藏這則，不公開也不計分</span></label><p class="note">改了星數或文字，大家會看到「站長修改過」。${v.edited ? `原本是 ${v.ostars} 顆星：${esc(v.obody || '沒有留言')}` : '原本的內容只有你看得到。'}</p><p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>`); return true; }
  if (d.at) { at = d.at; A.st.n = {}; $('#adm').innerHTML = admHtml(); return true; }
  if (d.wt) { const w = wl.find(x => x.id === +d.wt); A.need(() => { if (w.uid === A.me.id) return toast('這是你自己貼的'); pre = { uid: w.uid, item: w.item, qty: w.qty, yen: w.yen }; C = null; go('chat-' + w.uid); }); return true; }
  if (d.wc || d.wh) { if (!twice(b, '再按一次確定')) return true; b.disabled = true; rpc(d.wc ? 'jpi_want_close' : 'jpi_want_hide', { p_key: K(), p_id: +(d.wc || d.wh) }).then(() => { toast(d.wc ? '收掉了' : '隱藏了'); loadW(); }, e => { toast(e.message); b.disabled = false; }); return true; }
  if (d.da) { const i = +d.i, a = d.da, run = () => { b.disabled = true; rpc('jpi_deal_act', { p_key: K(), p_id: i, p_act: a, p_why: '' }).then(async () => { toast({ yes: '約好了', no: '好了', cancel: '取消了', done: '記下來了' }[a]); if (A.cur() === 'deals') { await loadDeals(); tick(); } else if (C) { await poll(true); if ($('dialog[open]')) dealSheet(); } }, e => { toast(e.message); b.disabled = false; }); };
    if (a === 'flake') { fk = i; sheet('回報跑單', `<form data-f="flake"><p>站長會看你們的約定單和你寫的內容，確認後才會記上去。</p><div class="fd"><label for="fW">發生什麼事</label><textarea id="fW" rows="3" maxlength="200" placeholder="等多久、有沒有聯絡上"></textarea></div><p class="msg" role="alert"></p><button class="btn red" type="submit">送給站長</button></form>`); return true; }
    if (/^(cancel|no)$/.test(a) && !twice(b, a === 'cancel' ? '再按一次取消' : '再按一次')) return true; if (a === 'yes') A.needReal(run); else run(); return true; }
  switch (d.c) {
    case 'line': b.disabled = true; say2(byLine().finally(() => { if (b.isConnected) b.disabled = false; })); break;
    case 'fakeg': say2(enter('google', prompt2('google'))); break;
    case 'link': pend = { link: 1 }; nx = null; sheet('綁定 ' + (d.w === 'line' ? 'LINE' : 'Google'), `<p>綁好後，兩種登入都會進到同一個帳號。</p><div class="lgs">${lgBtns(d.w)}</div>`); if (d.w === 'google') google(); break;
    case 'real': { const was = A.info; A.info = { ...was, real: null }; A.needReal(() => { shut(); redraw(); }, was?.real ? '要換姓名或手機，兩個都要重新填。有進行中的約定單時不能改。' : ''); A.info = was; break; }
    case 'bell': b.disabled = true; (bell ? bellOff() : bellOn()).catch(e => toast(e.message && /[\u4e00-\u9fff]/.test(e.message) ? e.message : '通知沒有開成功，請再試一次')).finally(() => { b.disabled = false; bellDraw(); }); break;
    case 'deals': dealSheet(); break;
    case 'want': A.needReal(wForm, '請人買之前，要先留姓名和手機，避免跑單。'); break;
    case 'newdeal': A.needReal(() => { dealForm(); const q = C?.pre; if (q) { $('[name=dR][value=seller]').checked = true; $('#dI').value = q.item; $('#dQ').value = String(Math.min(30, q.qty)); if (q.yen != null) $('#dY').value = q.yen; } }); break;
    case 'sign': A.need(() => redraw()); break;
    case 'nick': sheet('改暱稱', `<form data-f="nick"><div class="fd"><label for="sN">暱稱</label><input type="text" id="sN" maxlength="20" autocomplete="off" value="${esc(A.me.nick)}"></div><p class="msg" role="alert"></p><button class="btn" type="submit">儲存</button></form>`); break;
    case 'out': if (twice(b, '再按一次登出')) { (A.flushPlan?.() || Promise.resolve(true)).then(async ok => { if (ok === false) return toast('行程還沒備份完，請等網路恢復再登出'); if (bell) await bellOff(1); rpc('jpi_logout', { p_key: K() }).catch(() => {}); if (window.liff?.isLoggedIn?.()) window.liff.logout(); A.setMe(null); A.wipePlan?.(); toast('已登出'); redraw(); }); } else toast('下次用同一個 Google 或 LINE 登入就回來了'); break;
    case 'bye': if (twice(b, '再按一次，全部刪除')) rpc('jpi_bye', { p_key: K() }).then(() => { save('bell', []); bell = false; A.setMe(null); A.pull(true); toast('帳號、登記和訊息都刪掉了'); redraw(); }, e => toast(e.message)); else toast('登記、訊息和備份都會刪掉，不能復原'); break;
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
  if (k === 'sign') { run(enter(pend.p, pend.t, $('#sN').value)); return true; }
  if (k === 'real') { if (!$('#rO').checked) { m.textContent = '要先勾選同意。'; return true; } run(rpc('jpi_real', { p_key: K(), p_name: $('#rN').value, p_phone: $('#rP').value }).then(async () => { const g = nr; nr = null; toast('存好了'); await tick(); shut(); g?.(); })); return true; }
  if (k === 'want') { const i = $('#wI').value.trim(), w = $('#wP').value.trim(); if (!i || !w) { m.textContent = i ? '請寫想怎麼拿。' : '請寫想買什麼。'; return true; } run(rpc('jpi_want_new', { p_key: K(), p: { item: i, qty: +$('#wQ').value, yen: $('#wY').value.normalize('NFKC').replace(/[^0-9]/g, ''), day: $('#wD').value, place: w, note: $('#wN').value } }).then(() => { shut(); toast('貼好了'); if (A.cur() === 'wants') loadW(); else go('wants'); })); return true; }
  if (k === 'deal') { const y = $('#dY').value.normalize('NFKC').replace(/[^0-9]/g, ''), i = $('#dI').value.trim(), w = $('#dP').value.trim(); if (!i || !w) { m.textContent = i ? '請寫在哪交貨。' : '請寫要買什麼。'; return true; } run(rpc('jpi_deal_new', { p_key: K(), p_other: C.uid, p: { role: $('[name=dR]:checked', f).value, item: i, qty: +$('#dQ').value, yen: y, day: $('#dD').value, place: w, note: $('#dN').value } }).then(async () => { toast('送出了，等對方同意'); shut(); await poll(true); })); return true; }
  if (k === 'rate' || k === 'erv') { const n = +($('[name=vS]:checked', f)?.value || 0); if (!n) { m.textContent = '請選幾顆星。'; return true; } const t = $('#vB').value;
    run((k === 'rate' ? rpc('jpi_review', { p_key: K(), p_id: fk, p_stars: n, p_body: t }) : rpc('jpi_admin_review', { p_key: K(), p_id: fk, p_stars: n, p_body: t, p_hidden: $('#vH').checked })).then(async () => { shut(); toast(k === 'rate' ? '謝謝，評價送出了' : '改好了'); if (k === 'erv') loadAdm(); else if (A.cur() === 'deals') loadDeals(); else poll(true); })); return true; }
  if (k === 'flake') { run(rpc('jpi_deal_act', { p_key: K(), p_id: fk, p_act: 'flake', p_why: $('#fW').value }).then(async () => { shut(); toast('已送給站長'); if (A.cur() === 'deals') loadDeals(); else poll(true); })); return true; }
  if (k === 'nick') { run(rpc('jpi_nick', { p_key: K(), p_nick: $('#sN').value }).then(r => { A.me.nick = typeof r === 'string' ? r : r?.nick || $('#sN').value.trim(); save('me', A.me); shut(); redraw(); A.pull(true).then(() => A.cur() === 'me' && redraw()); })); return true; }
});
hook.input.push(t => { if (t.id === 'cT' && C) { C.draft = t.value; grow(t); } });
document.addEventListener('keydown', e => { if (e.target.id === 'cT' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); say(); } });
hook.show.push(h => {
  document.body.classList.toggle('inchat', h.startsWith('chat-'));
  if (/^(msg|me)$/.test(h) && A.me) bellNow().then(bellDraw);
  if (h === 'msg') list(); if (h === 'admin') loadAdm(); if (h === 'wants') loadW(); if (h === 'deals') { if (A.me) loadDeals(); else go('me'); }
  if (h.startsWith('chat-')) { if (!A.me) { A.need(() => redraw()); C.err = '登入後才能傳訊息。'; paint(); return; } box(); paint(1); poll(true); }
});
hook.leave.push(h => { if (h.startsWith('chat-')) { clearTimeout(tm); C = null; document.body.classList.remove('inchat'); } });
setInterval(() => { if (!A.cur().startsWith('chat-')) tick(); }, 45000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); if (C) { last = Date.now(); poll(); } } });
setTimeout(tick, 400); setTimeout(resume, 0);
})();
