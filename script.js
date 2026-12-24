/* ────────────────────────────────────────────
   C·Tr · Page Swipe (overlay transition)
   組み込み方と動きの決まりは README.md
   ──────────────────────────────────────────── */

(() => {
  const FIELD = 'input,textarea,select,[contenteditable]';   // 文字を打つ所では、キーも払いも奪わない

  const init = (root) => {
    const stage = root.querySelector('[data-sw-stage]');
    const overlay = root.querySelector('[data-sw-overlay]');
    const label = root.querySelector('[data-sw-label]');
    const pages = [...root.querySelectorAll('.sw-page')];
    const links = [...root.querySelectorAll('[data-sw-nav] [data-sw-to]')];
    if (!stage || !overlay || !label || pages.length < 2) return;

    const at = (i) => (i + pages.length) % pages.length;
    let index = 0;       // 見えているページ
    let want = 0;        // 最後に選ばれた行き先。動いている間に選ばれたら、着いてから続ける
    let way = 1;         // その向き（1 = 次、-1 = 前）
    let side = 1;        // 板が待っている側（1 = 右、-1 = 左）
    let busy = false;
    let turn = 0;        // 操作のたびに増える。途中だったのぞき見の続きを止める
    let drag = null;

    // ── 板の位置（1 = 右の外、0 = 覆う、-1 = 左の外） ──
    const put = (x) => overlay.style.setProperty('--sw-x', x);
    const hold = (x) => { stage.dataset.swState = 'held'; put(x); };
    // k は --sw-dur に掛ける割合。1 未満は、指を離した続きの減速だけの動きになる
    const slide = (x, k = 1) => {
      stage.dataset.swState = k < 1 ? 'loose' : 'slide';
      overlay.style.setProperty('--sw-k', Math.max(.4, k));
      put(x);
      return Promise.allSettled(overlay.getAnimations().map((a) => a.finished));
    };

    // 行き先の名前を載せて、出てくる側に置く。名前の幅(em)を渡し、CSS が枠いっぱいの大きさにする
    const arm = (i, dir) => {
      if (side !== dir) { side = dir; hold(dir); }
      label.textContent = pages[i].dataset.swName || '';
      overlay.style.setProperty('--sw-em', label.offsetWidth / parseFloat(getComputedStyle(label).fontSize));
    };

    const mark = (i) => links.forEach((l) => {
      if (+l.dataset.swTo === i) l.setAttribute('aria-current', 'page');
      else l.removeAttribute('aria-current');
    });
    const focusNav = () => links.find((l) => +l.dataset.swTo === want)?.focus({ preventScroll: true });
    const show = (i) => {
      const inside = pages[index].contains(document.activeElement);
      index = i;
      pages.forEach((p, k) => p.classList.toggle('is-active', k === i));
      if (inside) focusNav();   // 選んでいた物が隠れるときは、ナビのいまのページへ移す
    };

    const go = async (i, dir, k) => {
      want = at(i);
      way = dir;
      mark(want);
      if (busy || want === index) return;
      const to = want;
      busy = true;
      turn++;
      arm(to, dir);
      await slide(0, k);        // ① 覆う
      show(to);                 // ② 差し替える
      side = -dir;
      await slide(-dir);        // ③ 抜ける
      busy = false;
      if (want !== index) go(want, way);
    };

    // 次の名前を右からのぞかせて戻す
    const peek = async () => {
      if (busy) return;
      const mine = ++turn;
      arm(at(index + 1), 1);
      await slide(.6, .9);
      if (mine === turn) slide(1, .9);
    };

    // ── ボタン（ナビにも、ページの中にも置ける） ──
    root.addEventListener('click', (e) => {
      const to = e.target.closest('[data-sw-to]');
      if (to) go(+to.dataset.swTo, +to.dataset.swTo > want ? 1 : -1);
    });

    // ── 初めて画面に入ったとき、まだ触られていなければ 1 回だけのぞかせる ──
    let inView = false;
    new IntersectionObserver((es) => {
      inView = es.at(-1).isIntersecting;
      if (inView && !turn) setTimeout(() => { if (inView && !turn && !drag) peek(); }, 700);
    }, { threshold: .5 }).observe(stage);

    // ── ← → キー：部品の中を選んでいるとき。どこも選んでいなければ、画面に見えているとき ──
    window.addEventListener('keydown', (e) => {
      const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      const on = document.activeElement;
      if (!dir || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.target.closest(FIELD) || !(root.contains(on) || (on === document.body && inView))) return;
      e.preventDefault();
      go(want + dir, dir);
      if (links.includes(on)) focusNav();
    });

    // ── 横に払う・引く ──
    stage.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button || e.target.closest(FIELD)) return;
      drag = { x: e.clientX, y: e.clientY, t: e.timeStamp, reach: Math.min(stage.clientWidth * .55, 360), dx: 0, dir: 0 };
    });
    stage.addEventListener('pointermove', (e) => {
      if (!drag || !e.isPrimary) return;
      if (!e.buttons) { drag = null; return; }
      if (busy) { drag = { ...drag, x: e.clientX, y: e.clientY, t: e.timeStamp, dx: 0, dir: 0 }; return; }   // 着いた所から始める
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.dir) {
        if (Math.hypot(dx, dy) < 8) return;
        if (Math.abs(dx) <= Math.abs(dy)) { drag = null; return; }   // 縦は頁の流しに任せる
        turn++;
        stage.setPointerCapture(e.pointerId);
      }
      const dir = dx < 0 ? 1 : -1;
      if (dir !== drag.dir) { drag.dir = dir; arm(at(index + dir), dir); }
      drag.dx = Math.abs(dx);
      hold(dir * (1 - Math.min(1, drag.dx / drag.reach)));
    });
    const release = (e) => {
      const d = drag;
      const up = e.type === 'pointerup';
      if (!d || !e.isPrimary) return;
      drag = null;
      if (!d.dir) { if (up && !e.target.closest('a,button,label,summary')) peek(); return; }   // 軽く押しただけ
      const p = Math.min(1, d.dx / d.reach);
      const flick = d.dx > 24 && d.dx / (e.timeStamp - d.t) > .4;
      if (up && (p > .35 || flick)) go(index + d.dir, d.dir, 1 - p);
      else slide(d.dir, .5);
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('dragstart', (e) => e.preventDefault());   // 絵やリンクの上からでも払える

    show(0);
    mark(0);
    root.classList.add('is-ready');
  };

  document.querySelectorAll('[data-page-swipe]').forEach(init);
})();
