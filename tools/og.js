// 分享預覽圖：每種插圖一張 1200×630，存在 img/og/。只有新增或改了插圖才需要重跑：NODE_PATH=$(npm root -g) node tools/og.js
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const R = path.join(__dirname, '..');
(async () => {
  fs.mkdirSync(path.join(R, 'img/og'), { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<!DOCTYPE html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Chiron+GoRound+TC:wght@900&display=swap" rel="stylesheet"><style>html,body{margin:0}#a{width:1200px;height:630px;position:relative;overflow:hidden}#a svg{width:100%;height:100%;display:block}#t{position:absolute;left:44px;bottom:40px;display:flex;align-items:center;gap:18px;background:#fff;border-radius:28px;padding:16px 30px 16px 18px;box-shadow:0 10px 30px -12px #14213d88;font:900 44px "Chiron GoRound TC","Noto Sans TC",sans-serif;color:#14213d}#t img{width:68px;height:68px;border-radius:20px}</style><div id="a"><div id="s"></div><div id="t"><img src="data:image/png;base64,${fs.readFileSync(path.join(R, 'img/icon-192.png')).toString('base64')}">日本資訊站</div></div><script>${fs.readFileSync(path.join(R, 'art.js'), 'utf8')};window.keys=Art.keys;window.put=k=>{document.getElementById('s').innerHTML=Art.cover(k)}</script>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const keys = await p.evaluate(() => window.keys); let n = 0;
  for (const k of keys) { await p.evaluate(k => window.put(k), k); await p.locator('#a').screenshot({ path: path.join(R, 'img/og', k + '.jpg'), type: 'jpeg', quality: 80 }); n++; }
  console.log('做好', n, '張'); await b.close();
})();
