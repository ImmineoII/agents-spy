// The chat view of a session. For Agents Spy's sessions it drives the real Claude terminal underneath;
// for sessions in other terminals it is read-only until they are moved or copied here.
import { codeBlock, diffBlock, markdown } from '/markdown.js';
import { createFind } from '/find.js';
import { createControls } from '/controls.js';

const NS = 'http://www.w3.org/2000/svg';
function glyph(...shapes) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of shapes) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); svg.append(p); }
  return svg;
}

/** deps: { h, api, toast, act, ask, back, refresh, go, showTerminal, diffs: () => whether edits show their changes } */
export function createChat(deps) {
  const { h, api, toast } = deps;
  const list = h('div', { class: 'messages' });
  const status = h('div', { class: 'nowline dim', role: 'status' });
  const scroller = h('div', { class: 'scroller', tabindex: '-1' }, h('div', { class: 'column' }, list, status));
  const menu = h('div', { class: 'choices', role: 'group' });
  const input = h('textarea', { rows: 1, 'aria-label': 'Message Claude' });
  const controls = createControls({ h, change: async (what) => {
    const s = session;
    try { await api('POST', `/sessions/${s.id}/settings`, what); } catch (e) { toast(e.message); }
    await load();
    input.focus();
  } });
  const stop = h('button', { type: 'button', class: 'stop', title: 'Interrupt Claude (Esc)', 'aria-label': 'Interrupt Claude', onclick: () => key('Escape') }, glyph('M7 5h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z'));
  const sendButton = h('button', { class: 'primary' });
  const FACES = { // a paper plane; a list that gets one more line
    Send: [glyph('M22 2L1.500 10.300 7.800 13.200Z', 'M22 2L9.300 14.100 16.200 18.800Z', 'M8 14.800V21.500L11.600 17.300Z'), 'Send (Enter)'],
    Queue: [glyph('M3 4.500h18v2.600H3Z', 'M3 10.700h10v2.600H3Z', 'M3 16.900h8v2.600H3Z', 'M16.200 11.500h2.600v3.700h3.700v2.600h-3.700v3.700h-2.600v-3.700h-3.700v-2.600h3.700Z'), 'Queue: Claude reads it when it gets to it (Enter)'],
  };
  function face(name, label = name) {
    if (sendButton.dataset.face !== name) { sendButton.dataset.face = name; sendButton.replaceChildren(FACES[name][0]); }
    sendButton.title = FACES[name][1];
    sendButton.setAttribute('aria-label', label);
  }
  const picker = h('div', { class: 'skills', role: 'listbox', id: 'skill-list', 'aria-label': 'Skills and commands', hidden: true });
  const form = h('form', { class: 'composer', onsubmit: (e) => { e.preventDefault(); send(); } },
    picker, h('div', { class: 'write' }, input, h('div', { class: 'row wrap' }, controls.el)), stop, sendButton);
  const outside = h('div', { class: 'outside' });
  const footer = h('div', { class: 'column footer' }, menu, form, outside);
  const find = createFind({ h, list, scroller, onChange: () => { if (find.query && more && !whole) { whole = true; load(); } } });
  const el = h('div', { id: 'chat' }, scroller, footer);

  let session = null;
  let sig = { list: '', menu: '', outside: '' };
  let screen = { mode: 'other' };
  let settings = {};
  let messages = [];
  let sending = false;
  let loading = false;
  let more = false; // older messages exist that are not loaded
  let whole = false; // load them too, for searching
  let rev = '';
  let drawnFirst = null;
  const drafts = new Map();
  const pending = new Map(); // session id -> messages sent but not yet in the transcript
  const turned = new Set(); // folds the user has opened, or closed when they start open
  let drawnDiffs = null;
  const diffs = () => !!session?.agent || deps.diffs(); // an agent looks like a terminal, which always shows them

  // ---------- messages ----------
  const fold = (id, cls, starts, ...kids) => {
    const key = `${id}${starts ? ' closed' : ''}`;
    const box = h('details', { class: cls, open: turned.has(key) !== starts }, ...kids);
    box.addEventListener('toggle', () => { if (box.open !== starts) turned.add(key); else turned.delete(key); });
    return box;
  };
  // Edits whose changes are shown right in the chat, as the terminal does.
  const edits = (m) => /^(Edit|Write)$/.test(m.label);
  const showsDiff = (m) => diffs() && !m.failed && (!!m.changed || (edits(m) && !!m.detail));
  // The files a command changed: each with its own name, to fold away.
  const filesOf = (m, starts) => [...m.changed.files.map((f, i) => fold(`${m.id} file ${i}`, 'changedfile', starts && f.note !== 'deleted',
    h('summary', {}, h('span', { class: 'clip' }, f.path), h('span', { class: 'stat' }, f.stat), f.note ? h('span', { class: 'stat' }, f.note) : null),
    f.hunks.length ? diffBlock(f) : null)),
  ...(m.changed.others ? [h('p', { class: 'dim' }, `and ${times(m.changed.others, 'more file')}`)] : [])];
  // One tool call, as in the terminal: what was done, and the first line of what came back. Unfolds to all of it.
  function step(m) {
    if (/^Async agent launched/.test(m.result || '')) m = { ...m, result: '', lines: 0 }; // a note meant for Claude
    const first = (m.result || '').split('\n').filter((l) => l.trim()).find((l, i, all) => all.length === 1 || !/^Exit code \d+$/.test(l)) || '';
    const more = m.lines > 1 ? `+${m.lines - 1} ${m.lines === 2 ? 'line' : 'lines'}` : '';
    const own = edits(m) && m.changed; // an edit's changes take the place of what was asked for
    const beside = !own && m.changed; // a command's changes come with it
    const box = fold(m.id, `step${m.failed ? ' failed' : m.done ? '' : ' pending'}`, showsDiff(m) && !beside,
      h('summary', {}, h('span', { class: 'does' }, h('b', {}, m.label), h('span', { class: 'clip what' }, m.what), m.stat ? h('span', { class: 'stat' }, m.stat) : null),
        first ? h('span', { class: 'came' }, h('span', { class: 'clip' }, first), more ? h('span', { class: 'stat' }, more) : null) : null),
      own ? diffBlock(m.changed.files[0]) : m.detail ? codeBlock(m.detail, m.lang || '') : null,
      m.result ? codeBlock(m.result, 'output') : null,
      beside && !diffs() ? filesOf(m, false) : null,
      !m.detail && !m.result ? h('p', { class: 'dim' }, m.done ? 'No output' : 'Still running') : null);
    return beside && diffs() ? h('div', { class: 'withfiles' }, box, h('div', { class: 'files' }, filesOf(m, true))) : box;
  }
  const RECENT = 3;
  // What a run of steps came to, as the terminal puts it: "Ran 3 commands, edited 2 files".
  const times = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const DEEDS = [[/^Bash$/, (n) => `ran ${times(n, 'command')}`], [/^(Edit|Write)$/, (n) => `made ${times(n, 'edit')}`], [/^Read$/, (n) => `read ${times(n, 'file')}`],
    [/^Search$/, (n) => `searched ${times(n, 'time')}`], [/^Web search$/, (n) => `searched the web ${times(n, 'time')}`], [/^Web page$/, (n) => `opened ${times(n, 'page')}`],
    [/^Agent$/, (n) => `started ${times(n, 'agent')}`], [/^Skill$/, (n) => `used ${times(n, 'skill')}`], [/./, (n) => `took ${times(n, 'other step')}`]]; // by the labels of activity.js
  function summed(group) {
    const counts = new Map();
    for (const m of group) { const deed = DEEDS.find(([name]) => name.test(m.label || '?'))[1]; counts.set(deed, (counts.get(deed) || 0) + 1); }
    const text = [...counts].map(([deed, n]) => deed(n)).join(', ');
    const failed = group.filter((m) => m.failed).length;
    return h('summary', {}, text[0].toUpperCase() + text.slice(1), failed ? h('span', { class: 'failed' }, `, ${failed} failed`) : null);
  }
  /** `past`: Claude has moved on since, so the whole run becomes one line, or one between every two edits that show their changes. */
  function steps(group, past) {
    const parts = [];
    let run = [];
    for (const m of group) {
      if (!showsDiff(m)) { run.push(m); continue; }
      if (run.length) parts.push(...folded(run, true));
      run = [];
      parts.push(step(m));
    }
    if (run.length) parts.push(...folded(run, past));
    return h('div', { class: 'steps' }, parts);
  }
  function folded(group, past) {
    if (past && group.length > 1) return [fold(`${group[0].id} all`, 'early', false, summed(group), group.map(step))];
    const early = group.length > RECENT + 1 ? group.slice(0, -RECENT) : [];
    const failed = early.filter((m) => m.failed).length;
    return [
      early.length ? fold(`${group[0].id} early`, 'early', false, h('summary', {}, `${early.length} earlier steps`, failed ? h('span', { class: 'failed' }, `, ${failed} failed`) : null), early.map(step)) : null,
      ...group.slice(early.length).map(step)].filter(Boolean);
  }
  function drawMessages() {
    const waiting = pending.get(session.id) || [];
    const next = session.id + JSON.stringify([diffs(), loading, rev, waiting.map((p) => p.text)]);
    if (next === sig.list) return;
    const follow = !sig.list.startsWith(session.id) || scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80;
    const height = scroller.scrollHeight;
    // Showing or hiding the changes moves everything, so what is at the top of the view is put back there.
    const edge = scroller.getBoundingClientRect().top;
    const held = drawnDiffs !== null && drawnDiffs !== diffs() ? [...list.children].find((n) => n.dataset.mid && n.getBoundingClientRect().bottom > edge) : null;
    const heldAt = held?.getBoundingClientRect().top;
    drawnDiffs = diffs();
    const top = scroller.scrollTop;
    const looking = find.query && find.inView();
    const older = drawnFirst && messages[0]?.id !== drawnFirst && messages.some((m) => m.id === drawnFirst);
    drawnFirst = messages[0]?.id;
    sig.list = next;
    const out = [];
    for (let i = 0; i < messages.length; i++) {
      const m = messages[i];
      const at = out.length;
      if (m.role === 'tool') {
        let j = i;
        while (messages[j + 1]?.role === 'tool') j++;
        out.push(steps(messages.slice(i, j + 1), j < messages.length - 1));
        i = j;
      } else if (m.role === 'claude') out.push(h('div', { class: 'msg claude' }, markdown(m.text)));
      else out.push(h('div', { class: `msg ${m.role}` }, session.agent && m.role === 'you' ? h('small', { class: 'dim from' }, 'From Claude') : null, m.text));
      out[at].dataset.mid = m.id;
    }
    for (const p of waiting) out.push(h('div', { class: 'msg you waiting' }, p.text));
    if (!out.length) {
      out.push(h('div', { class: 'welcome' }, h('strong', {}, session.external ? (loading ? 'Loading' : 'Nothing said yet') : 'What should Claude do?'),
        session.external ? null : h('p', { class: 'dim' }, 'Write a message below. Type / to call a skill.')));
    }
    list.replaceChildren(...out);
    if (follow && !find.query) scroller.scrollTop = scroller.scrollHeight;
    else if (older) scroller.scrollTop = top + scroller.scrollHeight - height;
    else if (held) {
      const again = [...list.children].find((n) => n.dataset.mid === held.dataset.mid);
      if (again) scroller.scrollTop += again.getBoundingClientRect().top - heldAt;
    }
    if (find.query) find.update(looking);
  }

  // ---------- choices: permissions, questions, plans ----------
  function drawMenu() {
    const show = !session.external && screen.mode === 'menu';
    const next = show ? JSON.stringify([session.id, screen.sig, screen.options, screen.selected]) : '';
    if (next === sig.menu) return;
    sig.menu = next;
    if (!show) return menu.replaceChildren();
    const pick = (index) => async () => {
      menu.querySelectorAll('button').forEach((b) => { b.disabled = true; });
      try {
        await api('POST', `/sessions/${session.id}/choose`, { sig: screen.sig, index });
        if (screen.options[index].entry) input.focus();
      } catch (e) { toast(e.message); }
      sig.menu = '-';
      setTimeout(load, 250);
    };
    const [title, ...about] = screen.about;
    menu.replaceChildren(
      h('strong', {}, title || 'Claude is asking'),
      about.length ? h('div', { class: 'about' }, about.join('\n')) : '',
      h('div', { class: 'options' }, screen.options.map((o, i) => h('button', {
        type: 'button', class: `option${o.checked ? ' checked' : ''}`, 'aria-pressed': o.checked === null ? null : String(o.checked), onclick: pick(i),
      }, h('span', {}, o.checked === null ? '' : o.checked ? '☑ ' : '☐ ', o.label), o.note ? h('small', { class: 'dim' }, o.note) : null))),
      h('div', { class: 'row' },
        screen.multi ? h('button', { type: 'button', class: 'primary', onclick: () => key('Right') }, 'Continue') : null,
        h('button', { type: 'button', class: 'plain', onclick: () => key('Escape') }, 'Cancel'),
        h('button', { type: 'button', class: 'plain', onclick: () => deps.showTerminal(true) }, 'Answer in the terminal')));
  }

  function drawFooter() {
    form.hidden = !!session.external;
    outside.hidden = !session.external || session.agent;
    const typing = screen.mode === 'menu' && screen.entry;
    const starting = screen.mode === 'other' && session.state === 'starting';
    input.placeholder = typing ? 'Type your answer' : screen.mode === 'menu' ? 'Choose an option above first' : 'Message Claude';
    sendButton.disabled = sending || (screen.mode === 'menu' && !typing);
    const queues = session.state === 'working' && screen.mode === 'prompt';
    face(queues ? 'Queue' : 'Send', sending ? 'Sending' : queues ? 'Queue' : 'Send');
    stop.hidden = session.state !== 'working';
    controls.show({ ready: screen.mode === 'prompt', working: session.state === 'working', mode: screen.permissionMode, ...settings });
    const agents = (session.agents || []).filter((a) => a.state === 'working').length;
    const text = session.external || screen.mode === 'prompt' || screen.mode === 'menu'
      ? session.state === 'working' ? `${session.activity || 'Thinking'}${agents ? `, ${agents} ${agents === 1 ? 'agent' : 'agents'} working` : ''}` : ''
      : starting ? 'Starting Claude' : session.ended ? 'Claude has stopped. Open the terminal to see why.' : 'Claude is showing something only the terminal can display.';
    if (status.textContent !== text) status.textContent = text;
    list.classList.toggle('busy', session.state === 'working');
    status.classList.toggle('busy', session.state === 'working' || starting);
  }
  function drawOutside() {
    const next = session.external && !session.agent ? `${session.id}${session.background}` : '';
    if (next === sig.outside) return;
    sig.outside = next;
    if (!next) return outside.replaceChildren();
    const s = session;
    const bring = (how) => deps.act(async () => {
      const buttons = outside.querySelectorAll('button');
      buttons.forEach((b) => { b.disabled = true; });
      try {
        const made = await api('POST', `/sessions/${s.id}/open`, { mode: how });
        await deps.refresh(true);
        deps.go(made.projectId, made.id);
      } finally { buttons.forEach((b) => { b.disabled = false; }); }
    });
    const move = async () => {
      const mid = session.state === 'working' ? ' Claude is working right now and will be interrupted.' : '';
      const yes = await deps.ask({
        title: 'Move this session here?', text: `"${s.title}" closes in the other terminal and the same conversation continues in Agents Spy.${mid}`, action: 'Move here', danger: !!mid,
      });
      if (yes) bring('move')();
    };
    outside.replaceChildren(
      h('span', { class: 'grow' }, `This session runs ${s.background ? 'in the background' : 'in another terminal'}. ${s.background ? 'Open a copy' : 'Move it here'} to reply.`),
      h('button', { title: 'Starts a separate conversation with the same history. The original keeps running.', onclick: bring('copy') }, 'Open a copy'),
      s.background ? '' : h('button', { class: 'primary', onclick: move }, 'Move here'));
  }

  // ---------- skills: type / to search and call one ----------
  const known = new Map(); // project id -> skills
  let matches = [];
  let active = 0;
  let dismissed = '';
  async function loadSkills(pid) {
    try { known.set(pid, await api('GET', `/projects/${pid}/skills`)); } catch { return; }
    if (session?.projectId === pid) search();
  }
  function search() {
    const typed = /^\/([^\s/]*)$/.exec(input.value)?.[1]?.toLowerCase();
    const off = typed === undefined || input.value === dismissed || document.activeElement !== input;
    if (input.value !== dismissed) dismissed = '';
    const all = known.get(session?.projectId) || [];
    // Names that start with the text first, then names containing it, then descriptions.
    const rank = (s) => { const n = s.name.toLowerCase(); return n.startsWith(typed) ? 0 : n.includes(typed) ? 1 : typed.length > 2 && s.about.toLowerCase().includes(typed) ? 2 : 3; };
    matches = off ? [] : all.map((s) => [rank(s), s]).filter(([r]) => r < 3).sort((a, b) => a[0] - b[0]).map(([, s]) => s);
    active = 0;
    picker.hidden = !matches.length;
    input.setAttribute('aria-expanded', String(!picker.hidden));
    picker.replaceChildren(...matches.map((s, i) => h('div', {
      class: 'skill', role: 'option', id: `skill-${i}`, title: s.about, onmousedown: (e) => { e.preventDefault(); choose(s); }, onmousemove: () => { if (active !== i) highlight(i); },
    }, h('span', { class: 'name' }, `/${s.name}`), h('span', { class: 'dim clip' }, s.about), s.kind === 'command' ? h('small', { class: 'dim' }, 'command') : null)));
    if (matches.length) highlight(0);
  }
  function highlight(i, scroll) {
    picker.children[active]?.removeAttribute('aria-selected');
    active = (i + matches.length) % matches.length;
    picker.children[active].setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', `skill-${active}`);
    if (scroll) picker.children[active].scrollIntoView({ block: 'nearest' });
  }
  function setInput(value) { input.value = value; drafts.set(session.id, value); grow(); input.focus(); }
  function choose(s) {
    // Skills from an MCP server are called by asking for them.
    setInput(s.served ? `Use the ${s.name} skill: ` : `/${s.name} `);
    search();
  }
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-controls', 'skill-list');
  input.setAttribute('aria-expanded', 'false');
  input.addEventListener('blur', () => { picker.hidden = true; });
  input.addEventListener('focus', () => search());

  // ---------- input ----------
  const grow = () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight + 2, 260)}px`; };
  input.addEventListener('input', () => { drafts.set(session.id, input.value); grow(); search(); });
  input.addEventListener('keydown', (e) => {
    if (!picker.hidden && !e.isComposing) {
      const exact = matches[active] && !matches[active].served && input.value === `/${matches[active].name}`;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); return highlight(active + (e.key === 'ArrowDown' ? 1 : -1), true); }
      if (e.key === 'Escape') { dismissed = input.value; return search(); }
      if ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'Enter' && !e.shiftKey && !exact)) { e.preventDefault(); return choose(matches[active]); }
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!sendButton.disabled) send(); }
    if (e.key === 'Escape' && session.state === 'working') key('Escape');
    if (e.key === 'Tab' && e.shiftKey) { e.preventDefault(); controls.nextMode(); }
  });
  async function key(name) {
    try { await api('POST', `/sessions/${session.id}/key`, { key: name }); } catch (e) { toast(e.message); }
    setTimeout(load, 250);
  }
  async function send() {
    const text = input.value.trim();
    const s = session;
    if (!text || sending) return;
    sending = true;
    const answer = screen.mode === 'menu';
    const p = { text, known: new Set(messages.map((m) => m.id)), at: Date.now() };
    if (!answer) pending.set(s.id, [...(pending.get(s.id) || []), p]);
    input.value = '';
    drafts.delete(s.id);
    grow();
    search();
    drawMessages();
    drawFooter();
    scroller.scrollTop = scroller.scrollHeight;
    try { await api('POST', `/sessions/${s.id}/input`, { text, sig: answer ? screen.sig : null }); } catch (e) {
      pending.set(s.id, (pending.get(s.id) || []).filter((x) => x !== p));
      if (session === s || session?.id === s.id) { if (!input.value) input.value = text; grow(); } else drafts.set(s.id, text);
      toast(e.message);
    }
    sending = false;
    load();
  }

  // ---------- loading ----------
  let asked = 0;
  async function load() {
    if (!session) return;
    const s = session;
    const turn = ++asked;
    // Back at the end with the search cleared: the latest part is enough again.
    if (whole && !find.query && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 80) whole = false;
    let got;
    try { got = await api('GET', `/sessions/${s.id}/chat?have=${encodeURIComponent(rev)}${whole ? '&all=1' : ''}`); } catch { return; }
    if (session?.id !== s.id || turn !== asked) return;
    loading = false;
    if (got.messages) { messages = got.messages; more = got.more; rev = got.rev; }
    find.loading(whole && !rev.includes('-all-'));
    if (got.agent) { Object.assign(session, got.agent, { id: s.id }); deps.onAgent(session); }
    screen = got.screen;
    settings = got.settings || {};
    const bare = (t) => t.replace(/\s+/g, '').slice(0, 10000); // very long messages arrive shortened
    const same = (a, b) => bare(a) === bare(b);
    // Claude is waiting for you, so whatever was sent has been taken, even if it was recorded differently.
    const settled = session.state === 'idle' && screen.mode === 'prompt';
    const taken = new Set();
    pending.set(s.id, (pending.get(s.id) || []).filter((p) => {
      const hit = messages.find((m) => m.role === 'you' && !p.known.has(m.id) && !taken.has(m.id) && same(m.text, p.text));
      if (hit) taken.add(hit.id);
      // Some commands never reach the transcript.
      return !hit && !(p.text.startsWith('/') && Date.now() - p.at > 5000) && !(settled && Date.now() - p.at > 15000);
    }));
    draw();
  }
  function draw() { drawMessages(); drawMenu(); drawOutside(); drawFooter(); }
  let timer;
  async function poll() {
    if (session && !document.hidden) await load();
    timer = setTimeout(poll, whole ? 2500 : 800);
  }
  poll();

  return {
    el,
    redraw: () => { if (session) drawMessages(); },
    search: find.el, // shown in the bar above the chat
    /** Show a session, or null to rest. Called on every redraw of the page. */
    show(s) {
      const changed = s?.id !== session?.id;
      session = s;
      if (!s) return;
      if (changed) {
        messages = [];
        rev = '';
        more = whole = false;
        drawnFirst = null;
        find.reset();
        loading = true;
        settings = {};
        screen = { mode: s.external ? 'prompt' : 'other' };
        sig = { list: '', menu: '-', outside: '-' };
        list.replaceChildren();
        input.value = drafts.get(s.id) || '';
        clearTimeout(timer);
        poll();
        if (!s.external) loadSkills(s.projectId);
        requestAnimationFrame(() => { grow(); if (!s.external) input.focus(); });
      }
      drawFooter();
    },
  };
}
