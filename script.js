/* ────────────────────────────────────────────
   C·Tr · Page Swipe (overlay transition)
   - ナビ [data-sw-to] / ← → キー / 横スワイプ で遷移
   - 方向対応：次＝オーバーレイ右から、前＝左から（鏡像）
   - 2 フェーズ：覆う → 中身差し替え → 抜ける
   - prefers-reduced-motion なら即時切替
   ──────────────────────────────────────────── */

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const init = (root) => {
    const nav = root.querySelector('[data-sw-nav]');
    const stage = root.querySelector('[data-sw-stage]');
    const pages = [...root.querySelectorAll('.sw-page')];
    const overlay = root.querySelector('[data-sw-overlay]');
    const label = root.querySelector('[data-sw-label]');
    const links = [...root.querySelectorAll('[data-sw-to]')];
    if (!pages.length || !overlay || !stage) return;

    const durStr = getComputedStyle(root).getPropertyValue('--sw-dur').trim();
    const DUR = durStr.endsWith('ms') ? parseFloat(durStr)
              : durStr.endsWith('s') ? parseFloat(durStr) * 1000 : 620;

    let index = 0;
    let busy = false;

    const setActive = (i) => {
      pages.forEach((p, k) => p.classList.toggle('is-active', k === i));
      links.forEach((l) => l.classList.toggle('is-current', +l.dataset.swTo === i));
    };

    // dir: +1 = 次（右から）, -1 = 前（左から）
    const go = (i, dir) => {
      if (busy || i === index || i < 0 || i >= pages.length) return;
      if (reduce) { setActive(i); index = i; return; }

      busy = true;
      label.textContent = pages[i].dataset.swName || '';
      overlay.classList.toggle('from-left', dir < 0);

      // Phase 1: 覆う
      overlay.classList.add('is-cover');
      setTimeout(() => {
        setActive(i);
        index = i;
        // Phase 2: 抜ける
        overlay.classList.add('is-exit');
        setTimeout(() => {
          overlay.classList.add('no-tr');
          overlay.classList.remove('is-cover', 'is-exit', 'from-left');
          void overlay.offsetWidth;          // reflow
          overlay.classList.remove('no-tr');
          busy = false;
        }, DUR);
      }, DUR);
    };

    const next = () => go(index + 1, 1);
    const prev = () => go(index - 1, -1);

    // ── ナビクリック ──
    nav && nav.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sw-to]');
      if (!btn) return;
      const t = +btn.dataset.swTo;
      go(t, t > index ? 1 : -1);
    });

    // ── ← → キー（コンポーネントが視野内のときのみ。スクロールは妨げない） ──
    let inView = false;
    new IntersectionObserver(
      (es) => { inView = es[0].isIntersecting; },
      { threshold: 0.5 }
    ).observe(stage);

    window.addEventListener('keydown', (e) => {
      if (!inView) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    });

    // ── 横スワイプ / 横ドラッグ（pointer events で touch・mouse 両対応） ──
    let sx = 0, sy = 0, tracking = false;
    const THRESH = 50;   // 反応する最小横移動量(px)
    stage.addEventListener('pointerdown', (e) => {
      sx = e.clientX; sy = e.clientY; tracking = true;
    });
    stage.addEventListener('pointerup', (e) => {
      if (!tracking) return;
      tracking = false;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      // 横移動が縦より十分大きいときだけスワイプとして扱う
      if (Math.abs(dx) > THRESH && Math.abs(dx) > Math.abs(dy) * 1.4) {
        dx < 0 ? next() : prev();   // 左スワイプ＝次、右スワイプ＝前
      }
    });
    stage.addEventListener('pointercancel', () => { tracking = false; });

    setActive(0);
  };

  document.querySelectorAll('[data-page-swipe]').forEach(init);
})();
