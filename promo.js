/* 幫忙推廣：文案和圖卡都從當天的情報自動產生，推廣的人複製就能發。代號只存在推廣者自己的手機 */
(() => {
'use strict';
const A = window.JPA;
const { $, esc, ic, md, toast, V, redraw, hook, D, ended, T2, pager, sheet, order, byId } = A;
const U = 'https://kevin87265-pixel.github.io/japan-info/';
const OKC = /^[a-z0-9]{2,12}$/;
const code = () => { try { const c = localStorage.jpinfo_ref || ''; return OKC.test(c) ? c : ''; } catch { return ''; } };
const link = (path = '') => U + path + (code() ? '?r=' + code() : '');
const when = x => x.frm && x.to ? (x.frm === x.to ? md(x.frm) : md(x.frm) + ' 到 ' + md(x.to)) : x.to ? '到 ' + md(x.to) : x.frm ? md(x.frm) + ' 起' : '';
const src = x => [].concat(x.src || [])[0]?.name?.split('：')[0] || '官方公告';
const picks = () => { const live = D.infos.filter(x => !ended(x)), f = live.filter(x => x.added).sort((a, b) => a.added < b.added ? 1 : -1); return [...f, ...order(live.filter(x => !x.added))].slice(0, 24); };

/* ---- 文案 ---- */
const pts = x => x.points.slice(0, 3).map(p => '・' + p).join('\n');
const TX = {
  th: x => `${x.title}\n\n${x.lead}\n\n${pts(x)}\n\n來源：${src(x)}（${md(x.checked)} 查證）\n想看完整整理的，留言「東京」我傳給你`,
  ln: x => `【${x.title}】\n${x.lead}\n${pts(x)}\n\n完整內容和來源：\n${link('p/info-' + x.id + '.html')}`,
};
const SITE = {
  one: () => '日本資訊站：每天更新東京的活動、限定店、退稅和交通，每則都附來源，還能排自己的行程。',
  th: () => '去東京前，可以先看這個整理\n\n每天更新東京的活動、快閃店、退稅、交通和天氣\n每一則都附來源和查證日期\n商品有日圓價，也換算好台幣\n想去的店可以排成自己的行程、看地圖\n\n不用下載、不用註冊\n想要的留言「東京」，我傳給你',
  ln: () => `分享一個去東京前很好用的整理「日本資訊站」\n・每天更新活動、快閃店、退稅、交通和天氣\n・每則都附來源和查證日期\n・商品有日圓價和台幣換算\n・可以排自己的行程、看地圖，還能用連結分享給同行的人\n不用下載、不用註冊，手機打開就能看：\n${link()}`,
};
const text = k => { const [a, i] = k.split(':'); return i ? TX[a](byId(D.infos, i)) : a === 'home' ? link() : SITE[a](); };
const box = (t, k, lab, sm) => `<div class="tx"><b>${lab}${sm ? `<small>${sm}</small>` : ''}</b><div class="cpy2">${t.split('\n').map(l => l ? `<p>${esc(l)}</p>` : '<p class="gap"></p>').join('')}</div><button type="button" class="btn s" data-cp="${esc(k)}">${ic('copy')}複製</button></div>`;
const copy = t => Promise.resolve(navigator.clipboard?.writeText(t) ?? Promise.reject()).then(() => toast('複製好了'), () => sheet('長按選取來複製', `<pre class="cpy">${esc(t)}</pre>`));

/* ---- 圖卡：1080×1350，直接在手機上畫出來 ---- */
const FH = '"Chiron GoRound TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif', FB = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
const NS = '，。、；：！？）」』…％%,.!?)', NE = '（「『(';
const wrap = (c, s, w, max) => {
  const out = []; let cur = '';
  for (const ch of [...s]) {
    if (c.measureText(cur + ch).width <= w || !cur || NS.includes(ch)) { cur += ch; continue; }
    let carry = ''; const m = /[A-Za-z0-9.+\-/:,]+$/.exec(cur);
    if (m && /[A-Za-z0-9:]/.test(ch) && m[0].length < cur.length && m[0].length < 16) { carry = m[0]; cur = cur.slice(0, -m[0].length); }
    else if (NE.includes(cur.slice(-1))) { carry = cur.slice(-1); cur = cur.slice(0, -1); }
    out.push(cur.trimEnd()); cur = (carry + ch).trimStart();
  }
  if (cur) out.push(cur);
  const n = out.length; if (n > 1 && [...out[n - 1]].length < 3) { const p = [...out[n - 2]], k = 3 - [...out[n - 1]].length; out[n - 1] = p.splice(-k).join('') + out[n - 1]; out[n - 2] = p.join(''); }
  if (max && out.length > max) { out.length = max; out[max - 1] = [...out[max - 1]].slice(0, -1).join('').replace(/[，、：；]$/, '') + '…'; }
  return out;
};
const pic = (s, w, h) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s.startsWith('<') ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)) : s; });
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const fonts = t => Promise.race([Promise.all([document.fonts.load('900 64px ' + FH, t), document.fonts.load('500 36px ' + FB, t), document.fonts.load('700 30px ' + FB, t)]), new Promise(r => setTimeout(r, 5000))]).catch(() => {});
const blob = (cv, type, q) => new Promise(r => cv.toBlob(r, type, q));
const card = async x => {
  const W = 1080, H = 1350, P = 64, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = cv.getContext('2d');
  await fonts(x.title + x.points.join('') + x.topic + x.area + src(x) + '日本資訊站每天更新東京情報來源查證到起');
  const [art, logo] = await Promise.all([pic(Art.cover(x.art), W - P * 2, 440), pic('img/icon-192.png').catch(() => null)]);
  c.fillStyle = '#fff6e6'; c.fillRect(0, 0, W, H);
  c.save(); rr(c, P, P, W - P * 2, 440, 40); c.clip(); c.drawImage(art, P, P, W - P * 2, 440); c.restore();
  let y = P + 440 + 40, tx = P; c.textBaseline = 'middle'; c.font = '700 30px ' + FB;
  for (const [t, bg, fg] of [[when(x), '#dff3e6', '#13633f'], [x.topic, '#e3ecf8', '#163f8a'], [x.area.split('／').pop(), '#e3ecf8', '#163f8a']]) { if (!t) continue; const w = c.measureText(t).width + 40; if (tx + w > W - P) break; c.fillStyle = bg; rr(c, tx, y, w, 54, 16); c.fill(); c.fillStyle = fg; c.fillText(t, tx + 20, y + 28); tx += w + 12; }
  y += 54 + 34; c.textBaseline = 'top'; c.fillStyle = '#14213d';
  let fs = 66; c.font = `900 ${fs}px ${FH}`; let tl = wrap(c, x.title, W - P * 2, 3); if (tl.length > 2) { fs = 58; c.font = `900 ${fs}px ${FH}`; tl = wrap(c, x.title, W - P * 2, 3); }
  for (const l of tl) { c.fillText(l, P, y); y += fs * 1.3; }
  y += 22; const end = H - 196; c.font = '500 36px ' + FB;
  for (const p of x.points.slice(0, 5)) { const l = wrap(c, p, W - P * 2 - 44, 2), h = l.length * 54 + 18; if (y + h > end) break; c.fillStyle = '#d8432a'; c.beginPath(); c.arc(P + 11, y + 26, 9, 0, 7); c.fill(); c.fillStyle = '#26324d'; l.forEach((s, i) => c.fillText(s, P + 44, y + 4 + i * 54)); y += h; }
  c.fillStyle = '#e8dcc4'; c.fillRect(P, H - 172, W - P * 2, 3);
  c.font = '500 27px ' + FB; c.fillStyle = '#6a6254'; c.textBaseline = 'middle'; c.fillText(wrap(c, `來源：${src(x)}・${md(x.checked)} 查證，出發前請再確認`, W - P * 2, 1)[0], P, H - 136);
  if (logo) { c.save(); rr(c, P, H - 100, 64, 64, 18); c.clip(); c.drawImage(logo, P, H - 100, 64, 64); c.restore(); }
  c.font = '900 40px ' + FH; c.fillStyle = '#14213d'; c.fillText('日本資訊站', P + (logo ? 82 : 0), H - 66);
  c.font = '700 28px ' + FB; c.fillStyle = '#1f56b5'; c.textAlign = 'right'; c.fillText('每天更新東京情報', W - P, H - 66);
  return blob(cv, 'image/jpeg', .9);
};
const need = s => window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.append(e); });
const qr = async () => {
  await need('lib/qrcode.js'); await fonts('日本資訊站東京旅遊購物情報每天更新');
  const q = window.qrcode(0, 'M'); q.addData(link()); q.make(); const n = q.getModuleCount(), S = 18, M = 90, W = n * S + M * 2, cv = Object.assign(document.createElement('canvas'), { width: W, height: W + 170 }), c = cv.getContext('2d');
  c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#14213d';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(M + k * S, M + r * S, S, S);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 52px ' + FH; c.fillText('日本資訊站', W / 2, W + 20); c.font = '500 30px ' + FB; c.fillStyle = '#51607a'; c.fillText('東京旅遊購物情報，每天更新', W / 2, W + 88);
  return blob(cv, 'image/png');
};
const made = new Map();
const keepImg = async (k, name) => {
  const b = made.get(k), f = new File([b], name, { type: b.type });
  if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: name }); document.body.append(a); a.click(); a.remove(); toast('存好了。沒看到的話，長按圖片也能存');
};
const shown = (k, alt) => `<img class="cdp${k === 'qr' ? ' q' : ''}" src="${URL.createObjectURL(made.get(k))}" alt="${esc(alt)}"><div class="act"><button type="button" class="btn s" data-keep="${esc(k)}">存圖片</button></div>`;

/* ---- 畫面 ---- */
const row = x => `<details class="gp2 pmi" id="pm-${esc(x.id)}"><summary><b>${T2(x.title)}</b><small>${x.added && x.added >= A.plus(A.today(), -2) ? '新' : esc(when(x))}</small>${ic('down')}</summary><div class="pmb">${box(TX.th(x), 'th:' + x.id, '發脆、IG 用', '不放連結')}${box(TX.ln(x), 'ln:' + x.id, '發 LINE 群組用', '有連結')}<div class="tx"><b>圖卡<small>直式，脆和 IG 都能用</small></b><div id="cd-${esc(x.id)}">${made.has(x.id) ? shown(x.id, x.title) : `<button type="button" class="btn s" data-card="${esc(x.id)}">做成圖卡</button>`}</div></div></div></details>`;
const fold = (t, h, o) => `<details class="gp2 pmi" id="pf-${esc(t)}"${o ? ' open' : ''}><summary><b>${t}</b>${ic('down')}</summary><div class="pmb">${h}</div></details>`;
const li = l => `<ul class="pts">${l.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
V.promo = () => {
  const l = picks(), c = code();
  return `<div class="ph"><h1>幫忙推廣</h1><p>文案和圖卡每天跟著情報自動更新，複製就能發。</p></div><div class="body pm">
<h2 class="area">1. 設定你的代號</h2><p class="note">取一個英文或數字的代號，例如 muse。之後從這頁複製的連結都會帶著它，站長看得到這個代號帶來多少人，看不到是誰點的。</p>
<form data-f="ref" class="rf"><div class="fd"><label for="rC">我的代號</label><input type="text" id="rC" maxlength="12" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(c)}" placeholder="2 到 12 個英文或數字"></div><p class="msg" role="alert"></p><button class="btn" type="submit">${c ? '改代號' : '儲存'}</button></form>
${c ? `<div class="lk"><b>你的連結</b><p>${esc(link())}</p><div class="act"><button type="button" class="btn s" data-cp="home">${ic('copy')}複製連結</button><button type="button" class="btn s" data-qr="1">做行動條碼</button></div><div id="cd-qr">${made.has('qr') ? shown('qr', '行動條碼') : ''}</div></div>` : ''}
<h2 class="area">2. 今天可以發的<small>${l.length} 則</small></h2><p class="note">點開一則，裡面有文案和圖卡。新上架的排前面。</p>${pager('pm', l, 6, row, 'pml', '則')}
<h2 class="area">3. 介紹這個網站</h2>${box(SITE.one(), 'one', '一句話')}${box(SITE.th(), 'th', '發脆、IG 用', '不放連結')}${box(SITE.ln(), 'ln', '發 LINE 群組用', '有連結')}
<h2 class="area">4. 發文前看一下</h2>${fold('可以說', li(['每天早上更新，每則都附來源和查證日期', '免費，不用下載、不用註冊', '可以排行程、看地圖，用連結分享給同行的人', '可以登記自己哪幾天在日本']), 1)}${fold('先不要說', li([...(A.V2 ? [] : ['「可以找人聊天」「可以找人幫買」：這兩個功能還沒開放']), '「保證買得到」「一定有貨」：活動和價格會變，以官方為準', '藥妝、保健品的療效', '網站是官方或和品牌合作：這是自己整理的情報站', '假裝路人推薦、做假見證：直接說在幫忙介紹這個站就好']), 1)}${fold('小提醒', li(['脆的貼文放連結，觸及容易變低。請人留言，再私訊連結給他', '文案可以照自己的口氣改，日期、價格、地點不要改', '情報過期會自動下架，發之前回這頁拿最新的']))}</div>`;
};
hook.submit.push(f => {
  if (f.dataset.f !== 'ref') return; const v = $('#rC').value.trim().toLowerCase(), m = $('.msg', f);
  if (!OKC.test(v)) { m.textContent = '代號要 2 到 12 個英文或數字，不能有空格和符號。'; return true; }
  try { localStorage.jpinfo_ref = v; } catch { m.textContent = '這個瀏覽器存不了代號，換個瀏覽器試試。'; return true; }
  made.delete('qr'); redraw(); toast('代號存好了'); return true;
});
hook.click.push((d, b) => {
  if (d.cp) { copy(text(d.cp)); return true; }
  if (d.keep) { const x = byId(D.infos, d.keep); keepImg(d.keep, d.keep === 'qr' ? '日本資訊站_行動條碼.png' : `日本資訊站_${x ? x.id : d.keep}.jpg`); return true; }
  if (d.card || d.qr) { const k = d.card || 'qr', x = byId(D.infos, k); b.disabled = true; b.textContent = '製作中';
    (d.qr ? qr() : card(x)).then(bl => { if (!bl) throw 0; made.set(k, bl); const e = $('#cd-' + CSS.escape(k)); if (e) e.innerHTML = shown(k, x ? x.title : '行動條碼'); if (d.qr) { b.disabled = false; b.textContent = '做行動條碼'; } }).catch(() => { b.disabled = false; b.textContent = '再試一次'; toast('沒有做成功，請再試一次'); }); return true; }
});
})();
