// Switching between light and dark: where the browser has view transitions, the new theme spreads out
// in a circle from the theme picker. Elsewhere the colours cross-fade for a moment. Nothing moves for
// anyone who asks their system for less motion.
//
// Starlight's theme picker changes the theme in its own 'change' listener. We catch that event first,
// start the transition, and hand Starlight the same change inside it, so its code still does the work.

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const handed = new WeakSet<Event>();

document.addEventListener(
  'change',
  (e) => {
    const select = e.target;
    if (!(select instanceof HTMLSelectElement) || !select.closest('starlight-theme-select') || handed.has(e)) return;
    if (reduce.matches) return;

    if (!('startViewTransition' in document)) {
      root.classList.add('theme-fade');
      setTimeout(() => root.classList.remove('theme-fade'), 400);
      return;
    }

    e.stopImmediatePropagation();
    const box = select.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    root.style.setProperty('--theme-x', `${x}px`);
    root.style.setProperty('--theme-y', `${y}px`);
    root.style.setProperty('--theme-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    root.dataset.themeSwitching = '';

    const transition = document.startViewTransition(() => {
      const again = new Event('change', { bubbles: true });
      handed.add(again);
      select.dispatchEvent(again);
    });
    transition.finished.finally(() => delete root.dataset.themeSwitching);
  },
  true,
);
