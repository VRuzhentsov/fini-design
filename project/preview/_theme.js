/* Theme toggle — shared across all preview cards.
   Persists choice in localStorage, syncs to [data-theme] on <html>.
   Source-of-truth: <html> attribute. */
(function(){
  const root = document.documentElement;
  const saved = (() => { try { return localStorage.getItem('fini-theme'); } catch { return null; } })();
  const initial = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  root.setAttribute('data-theme', initial);

  function injectToggle(){
    if (document.getElementById('fini-theme-toggle')) return;
    const css = `
      #fini-theme-toggle{position:fixed;top:8px;right:8px;z-index:9999;display:inline-flex;align-items:center;gap:0;background:var(--color-base-100,#fff);border:1px solid var(--color-border-soft,rgba(31,41,55,0.1));border-radius:999px;padding:2px;box-shadow:0 1px 2px rgba(0,0,0,0.06);user-select:none;font-family:var(--font-sans,system-ui)}
      #fini-theme-toggle button{appearance:none;border:0;background:transparent;width:24px;height:24px;border-radius:999px;cursor:pointer;color:var(--fg-3,rgba(31,41,55,0.6));display:inline-flex;align-items:center;justify-content:center;padding:0}
      #fini-theme-toggle button[aria-pressed="true"]{background:var(--color-base-200,#f2f2f2);color:var(--fg-1,#1f2937)}
      #fini-theme-toggle button:hover{color:var(--fg-1,#1f2937)}
      #fini-theme-toggle svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
    `;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    const wrap = document.createElement('div');
    wrap.id = 'fini-theme-toggle';
    wrap.innerHTML = `
      <button data-theme-set="light" title="Light theme" aria-pressed="${initial === 'light'}">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg>
      </button>
      <button data-theme-set="dark" title="Dark theme" aria-pressed="${initial === 'dark'}">
        <svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
      </button>
    `;
    document.body.appendChild(wrap);
    wrap.addEventListener('click', (e) => {
      const t = e.target.closest('button[data-theme-set]');
      if (!t) return;
      const v = t.getAttribute('data-theme-set');
      root.setAttribute('data-theme', v);
      try { localStorage.setItem('fini-theme', v); } catch {}
      wrap.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.getAttribute('data-theme-set') === v));
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectToggle);
  } else {
    injectToggle();
  }
})();
