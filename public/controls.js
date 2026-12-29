// The mode, model and effort buttons under the message box.
const MODES = [
  ['auto', 'Auto', 'Works on its own; risky steps are checked', 'M13 2L5 13h6l-1 9 8-11h-6Z'],
  ['acceptEdits', 'Accept edits', 'Edits files freely, asks before other actions', 'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19ZM14 6.500l3.500 3.500'],
  ['manual', 'Ask first', 'Asks before every change or command', 'M12 3l7.500 3v5.500c0 4.500-3 8-7.500 9.500-4.500-1.500-7.500-5-7.500-9.500V6Z'],
  ['plan', 'Plan', 'Reads and plans, changes nothing', 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01'],
];
const BYPASS = ['bypass', 'No checks', '', MODES[0][3]];
const MODELS = [
  ['Opus', 'For complex work and everyday tasks'], ['Fable', 'For the toughest challenges'],
  ['Sonnet', 'Efficient for simpler tasks'], ['Haiku', 'Fastest, for quick answers'],
];
const SPARK = 'M12 3v18M3 12h18M5.600 5.600l12.800 12.800M18.400 5.600L5.600 18.400';
export const EFFORTS = [['low', 'Low', 'Quick answers'], ['medium', 'Medium', 'Balanced'], ['high', 'High', 'Thinks longer'], ['xhigh', 'Extra high', 'For hard problems'], ['max', 'Max', 'Slowest, uses the most of your limit']];

/** deps: { h, change({ mode } | { model } | { effort }) } */
export function createControls({ h, change }) {
  const draw = (d) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', d);
    svg.append(path);
    return svg;
  };
  const bars = (level) => h('span', { class: 'bars', 'aria-hidden': 'true' }, EFFORTS.map((_, i) => h('i', { class: i <= level ? 'on' : '', style: `height:${5 + i * 2}px` })));
  const el = h('div', { class: 'controls' });
  let now = {};
  let busy = null;

  // items(): [{ value, label, about, icon, current }]
  function control(key, name, face, items, note) {
    const menu = h('div', { class: 'controlmenu', popover: 'auto', role: 'menu', 'aria-label': name });
    const button = h('button', { type: 'button', class: 'control', 'aria-haspopup': 'menu', 'aria-expanded': 'false', onclick: () => (menu.matches(':popover-open') ? menu.hidePopover() : open()) });
    // An open popover closes on pointerdown; without this the click would open it again.
    button.addEventListener('pointerdown', (e) => { if (menu.matches(':popover-open')) { e.preventDefault(); button.dataset.closing = '1'; } });
    button.addEventListener('click', (e) => { if (button.dataset.closing) { delete button.dataset.closing; e.stopImmediatePropagation(); menu.hidePopover(); } }, true);
    function open() {
      menu.replaceChildren(...items().map((i) => h('button', {
        type: 'button', role: 'menuitemradio', 'aria-checked': String(!!i.current),
        onclick: async () => {
          menu.hidePopover();
          if (i.current) return;
          busy = { key, label: i.label };
          paint();
          try { await change({ [key]: i.value }); } finally { busy = null; paint(); }
        },
      }, i.icon, h('strong', {}, i.label), i.current ? draw('M5 12.500l4.500 4.500L19 7.500') : h('span'), i.about ? h('small', {}, i.about) : null)), note ? h('p', {}, note) : '');
      menu.showPopover();
      const b = button.getBoundingClientRect();
      menu.style.left = `${Math.max(12, Math.min(b.left, innerWidth - menu.offsetWidth - 12))}px`;
      menu.style.top = `${Math.max(12, b.top - menu.offsetHeight - 8)}px`;
      (menu.querySelector('[aria-checked=true]') || menu.querySelector('button'))?.focus();
    }
    menu.addEventListener('toggle', (e) => button.setAttribute('aria-expanded', String(e.newState === 'open')));
    menu.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const all = [...menu.querySelectorAll('button')];
      all[(all.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length].focus();
    });
    el.append(button, menu);
    let last = '';
    return () => {
      const f = face();
      const changing = busy?.key === key;
      button.hidden = !f;
      if (!f) return;
      const sig = JSON.stringify([f.label, f.level, changing, f.disabled, f.title, busy?.label]);
      if (sig === last) return;
      last = sig;
      button.disabled = !!busy || f.disabled;
      button.title = f.title || name;
      button.classList.toggle('changing', changing);
      button.setAttribute('aria-label', `${name}: ${f.label}`);
      button.replaceChildren(f.icon, h('span', {}, changing ? busy.label : f.label), h('span', { class: 'chevron', 'aria-hidden': 'true' }));
    };
  }
  const only = 'Applies to this session only.';
  const wait = () => (now.working ? 'Available when Claude has finished' : '');
  const family = () => (now.model || '').split(' ')[0].toLowerCase();
  const modeNow = () => [...MODES, BYPASS].find((m) => m[0] === now.mode);

  const paints = [
    control('mode', 'Permission mode', () => modeNow() && { label: modeNow()[1], icon: draw(modeNow()[3]), title: `${modeNow()[2]}. Shift+Tab switches.` },
      () => MODES.map(([value, label, about, d]) => ({ value, label, about, icon: draw(d), current: value === now.mode }))),
    control('model', 'Model', () => now.model && { label: now.model, icon: draw(SPARK), disabled: now.working, title: wait() },
      () => MODELS.map(([label, about]) => ({ value: label, label: family() === label.toLowerCase() ? now.model : label, about, icon: draw(SPARK), current: family() === label.toLowerCase() })), only),
    control('effort', 'Effort', () => { const i = EFFORTS.findIndex((e) => e[0] === now.effort); return i >= 0 && { label: EFFORTS[i][1], level: i, icon: bars(i), disabled: now.working, title: wait() }; },
      () => EFFORTS.map(([value, label, about], i) => ({ value, label, about, icon: bars(i), current: value === now.effort })), only),
  ];
  function paint() { el.hidden = !now.ready && !busy; for (const p of paints) p(); }
  return {
    el,
    show(state) { now = state; paint(); },
    async nextMode() {
      if (busy || !now.ready) return;
      const cycle = ['auto', 'manual', 'acceptEdits'];
      const mode = cycle[(cycle.indexOf(now.mode) + 1) % cycle.length];
      busy = { key: 'mode', label: MODES.find((m) => m[0] === mode)[1] };
      paint();
      try { await change({ mode }); } finally { busy = null; paint(); }
    },
  };
}
