/* 人數統計：只送「哪一頁」和「今天第一次來」，不送是誰。站長看過人數頁的手機不算 */
window.JPHIT = (() => {
  const C = window.JPCFG; let last = '';
  const src = () => { const u = navigator.userAgent, r = document.referrer; if (/Barcelona|Threads/i.test(u) || /threads\.(net|com)/.test(r)) return 'threads'; if (/\bLine\//i.test(u) || /line\.me/.test(r)) return 'line'; if (/Instagram/i.test(u) || /instagram\.com/.test(r)) return 'ig'; if (/FBAN|FBAV/.test(u) || /facebook\.com/.test(r)) return 'fb'; if (/google\./.test(r)) return 'google'; return r && !r.startsWith(location.origin) ? 'web' : 'direct'; };
  const ref = () => { const m = /[?&]r=([A-Za-z0-9]{2,12})(?:&|$)/.exec(location.search); return m ? 'r-' + m[1].toLowerCase() : ''; };
  return page => {
    if (!C || page === last || (navigator.webdriver && !C.count)) return; last = page;
    let n = false; try { if (localStorage.jpinfo_nocount) return; const d = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Tokyo' }); n = localStorage.jpinfo_day !== d; if (n) localStorage.jpinfo_day = d; } catch {}
    fetch(C.url + '/rest/v1/rpc/jpi_visit', { method: 'POST', keepalive: true, headers: { apikey: C.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_page: page, p_new: n, p_src: n ? ref() || src() : '' }) }).catch(() => {});
  };
})();
