// The skills panel: the skills, MCP servers, plugins and agents Claude can use in a project.
const KINDS = { skills: 'Skills', mcp: 'MCP servers', plugins: 'Plugins', agents: 'Agents' };
const FROM = [['project', 'This project'], ['user', 'Yours, in every project'], ['plugin', 'From plugins'], ['account', 'Connected to your Claude account'], ['server', 'From MCP servers'], ['other', 'Added by the app Claude ran in'], ['builtin', 'Built in']];
const NONE = {
  skills: 'No skills yet. Put one in .claude/skills in this folder.', mcp: 'No MCP servers yet. Add one with "claude mcp add" in the terminal.',
  plugins: 'No plugins yet. Add one with /plugin in a Claude session.', agents: 'No agents yet. Put one in .claude/agents in this folder.',
};

/** deps: { h, api, plural }. show(project) opens a project's list, show(null) empties the panel. */
export function createToolbox({ h, api, plural }) {
  const tabs = h('div', { class: 'kinds', role: 'group', 'aria-label': 'What to list' });
  const search = h('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search by name or description', spellcheck: 'false', oninput: () => draw() });
  const list = h('div', { class: 'tools' });
  const el = h('div', { id: 'toolbox', hidden: true }, h('div', { class: 'toolhead' }, tabs, search), h('div', { class: 'toolscroll', tabindex: -1 }, list));
  let project = null;
  let got = null;
  let kind = 'skills';
  // Groups that were closed, as "skills/builtin", remembered for every project.
  const closed = new Set((localStorage.getItem('toolsclosed') || '').split(' ').filter(Boolean));

  const matching = (k) => {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    return (got[k] ?? []).filter((x) => words.every((w) => `${x.name} ${x.about}`.toLowerCase().includes(w)));
  };
  function row(x) {
    const mark = x.off ? 'Off' : x.note || (x.tools && plural(x.tools, 'tool'));
    const inside = [h('span', { class: 'row' }, h('strong', { class: 'grow' }, x.name), mark && h('span', { class: `mark small${x.note && !x.off ? ' note' : ''}` }, mark)), x.about && h('span', { class: 'what dim' }, x.about)];
    if (!x.about) return h('li', { class: x.off && 'off' }, h('div', { class: 'tool' }, inside));
    const button = h('button', { class: 'tool', 'aria-expanded': 'false', onclick: () => button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true')) }, inside);
    return h('li', { class: x.off && 'off' }, button);
  }
  /** A group under a heading that opens and closes it. While searching all are open, so that nothing found stays hidden. */
  function group(from, title, some) {
    const key = `${kind}/${from}`;
    const searching = !!search.value.trim();
    const items = h('ul', {}, some.map(row));
    const button = h('button', { class: 'fold', disabled: searching, onclick: () => {
      if (!closed.delete(key)) closed.add(key);
      localStorage.setItem('toolsclosed', [...closed].join(' '));
      set();
    } }, h('span', { class: 'arrow', 'aria-hidden': 'true' }), title, h('span', { class: 'dim small' }, some.length));
    const set = () => { items.hidden = !searching && closed.has(key); button.setAttribute('aria-expanded', String(!items.hidden)); };
    set();
    return [h('h2', {}, button), items];
  }
  function draw() {
    if (!got) return;
    const focused = tabs.contains(document.activeElement);
    tabs.replaceChildren(...Object.entries(KINDS).map(([k, label]) => h('button', { 'aria-pressed': String(k === kind), onclick: () => { kind = k; draw(); list.parentElement.scrollTop = 0; } },
      label, h('span', { class: 'dim' }, got[k] ? matching(k).length : '?'))));
    if (focused) tabs.querySelector('[aria-pressed=true]').focus();
    const found = matching(kind);
    const nodes = FROM.flatMap(([from, title]) => {
      const some = found.filter((x) => x.from === from).sort((a, b) => !!a.off - !!b.off || a.name.localeCompare(b.name));
      return some.length ? group(from, title, some) : [];
    });
    if (!nodes.length) nodes.push(h('p', { class: 'dim none' }, !got[kind] ? 'Claude could not list the plugins.' : got[kind].length ? 'Nothing matches your search.' : NONE[kind]));
    if (!got.seen && kind !== 'plugins') nodes.push(h('p', { class: 'dim none' }, 'What is built in shows up after the first Claude session in this folder.'));
    list.replaceChildren(...nodes);
  }
  return {
    el,
    async show(p) {
      if (p?.id === project?.id) return;
      project = p;
      got = null;
      search.value = '';
      tabs.replaceChildren();
      list.replaceChildren(...(p ? [h('p', { class: 'dim none' }, 'Loading')] : []));
      if (!p) return;
      try {
        const answer = await api('GET', `/projects/${p.id}/toolbox`);
        if (project !== p) return;
        got = answer;
        draw();
      } catch (e) { if (project === p) list.replaceChildren(h('p', { class: 'error none' }, e.message)); }
    },
  };
}
