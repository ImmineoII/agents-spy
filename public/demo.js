// The Demo project: always there, entirely made up, and living in this page only. It answers the same requests as the server,
// so the board, the chat and the git panel work as usual without a folder, Claude or tokens. Reloading starts it over.
export const DEMO = 'demo';
const T0 = Date.now();
const MIN = 60000;
const PER_NOTE = 9000; // ms for one more stone or note in the banner
const START = 42 * 63 + 24;

const use = (input, cacheWrite, output, cacheRead, context) => ({ input, cacheWrite, output, cacheRead, context });
const grown = (at, perSecond, base = 0) => { const n = base + Math.max(0, (Date.now() - at) / 1000) * perSecond; return use(Math.round(n * 0.05), Math.round(n * 0.6), Math.round(n * 0.35), Math.round(n * 9), Math.round(Math.min(160000, 18000 + n))); };

// ---------- agents: each place has one at work, then finished for a while, then the next one ----------
const JOBS = {
  a: [['Write tests for the cart', 'Running npm test -- cart', 'Editing cart.test.js'], ['Check the card form on phones', 'Reading CardForm.jsx', 'Editing card-form.css'], ['Review the refund logic', 'Reading refunds.js', 'Searching "partialRefund"']],
  b: [['Find every price in the pages', 'Searching "formatPrice"', 'Reading ProductList.jsx'], ['Translate the error messages', 'Editing messages.it.json', 'Reading messages.en.json'], ['Measure page load time', 'Running lighthouse', 'Reading report.json']],
  c: [['Compare the search libraries', 'Searching the web for "typo tolerant search"', 'Opening a web page'], ['Index the product names', 'Running node scripts/index.js', 'Editing index.js']],
};
const PLACES = {
  'demo-build': [{ key: 'a', run: 75000, shift: 77000 }, { key: 'b', run: 110000, shift: 50000 }],
  'demo-search': [{ key: 'c', run: 160000, shift: 125000 }],
};
const DONE = 25000;
function fromPlace({ key, run, shift }) {
  const t = Date.now() - T0 + shift;
  const round = Math.floor(t / (run + DONE));
  const into = t % (run + DONE);
  const [title, ...doing] = JOBS[key][round % JOBS[key].length];
  const startedAt = Date.now() - into;
  const over = into > run;
  const n = Math.min(into, run) / 1000;
  return { id: `${key}-${round}`, title, type: 'general-purpose', model: 'Sonnet 5.6', effort: 'medium', state: over ? 'done' : 'working', startedAt, endedAt: over ? startedAt + run : null,
    activity: over ? '' : doing[Math.floor(into / 9000) % doing.length], tools: Math.floor(n / 6), tokens: use(900, Math.round(n * 520), Math.round(n * 210), Math.round(n * 6000), 30000), parent: null };
}
function agentsOf(id) {
  if (id === 'demo-build') {
    return [{ id: 'lead', title: 'Connect the payment provider', type: 'general-purpose', model: 'Opus 5.6', effort: 'xhigh', state: 'working', startedAt: T0 - 23 * MIN, activity: ['Editing payments.js', 'Running npm test -- payments', 'Waiting for its agent'][Math.floor(Date.now() / 11000) % 3], tools: 41, tokens: grown(T0, 300, 212000), parent: null },
      { id: 'helper', title: 'Read the provider documentation', type: 'Explore', model: 'Haiku 5.5', effort: 'low', state: 'working', startedAt: T0 - 4 * MIN, activity: 'Reading webhooks.md', tools: 9, tokens: grown(T0, 120, 38000), parent: 'lead' },
      ...PLACES[id].map(fromPlace),
      { id: 'silent', title: 'Watch the build server', type: 'shop:contract-reviewer', model: 'Haiku 5.5', effort: 'low', state: 'quiet', startedAt: T0 - 48 * MIN, activity: '', tools: 6, tokens: use(800, 21000, 4100, 90000, 25000), parent: null }];
  }
  return (PLACES[id] || []).map(fromPlace);
}

// ---------- a run of YADS ----------
const feature = (id, name, state, word = state) => ({ id, name, title: ABOUT[id], state, word });
const ABOUT = { F8: 'The total counts how many of each product are in the cart', F9: 'A code at the checkout takes a percentage or an amount off the total', F11: 'Address with the country first, and the fields that country needs',
  F12: 'Pay by card through the provider, with a clear message when the bank says no', F13: 'A receipt arrives by email as soon as the payment is confirmed', F15: 'Every past order with its products, total and state', F16: 'An order can be cancelled until it is sent, and the money goes back' };
const YADS = { key: 'F8', step: 'F12 testing, F13 building', batches: [
  { name: 'A Cart and prices', state: 'done', word: 'joined', features: [feature('F8', 'Prices with quantities', 'done', 'joined'), feature('F9', 'Discount codes', 'done', 'joined')] },
  { name: 'B Checkout page', state: 'ongoing', word: 'building', features: [feature('F11', 'Address form', 'done', 'joined'), feature('F12', 'Payment provider', 'ongoing', 'building'), feature('F13', 'Receipt by email', 'waiting', 'planned')] },
  { name: 'C Orders', state: 'waiting', word: 'waiting', features: [feature('F15', 'Order history', 'ongoing', 'built ahead'), feature('F16', 'Cancel an order', 'waiting')] }] };

// ---------- the roadmap and the backlog of YADS ----------
const OTHERS = [['F1', 'The list of products with photos and prices', 'done'], ['F2', 'A page for every product', 'done'], ['F3', 'Search by name', 'done'], ['F10', 'Keep the cart after a reload', 'done'],
  ['F17', 'Refund part of an order', 'blocked', ['F16']], ['F18', 'A search that forgives typing mistakes', 'waiting', ['F3']], ['F19', 'Product names in the search of the browser', 'waiting', ['F18']], ['F20', 'Gift cards', 'draft'], ['F21', 'Dark colours for the whole shop', 'draft']];
const ITEM = { F1: 'R1', F2: 'R1', F3: 'R2', F8: 'R4', F9: 'R4', F10: 'R4', F11: 'R5', F12: 'R5', F13: 'R5', F15: 'R7', F16: 'R7', F17: 'R8', F18: 'R9', F19: 'R9' };
const PLAN = [
  { id: 'M1', title: 'Visitors find what they want', outcome: 'A visitor finds any product in a few seconds.', exits: [['Three people found a product without help', true]], items: [['R1', 'Product pages', 'done'], ['R2', 'Search', 'done'], ['R3', 'Name and address of the shop', 'done', 'activity', 'live since May']] },
  { id: 'M2', title: 'A customer can pay', outcome: 'A real order is paid, and refunded, in the shop.', golive: true, exits: [['One real payment went through', false], ['One refund arrived', false], ['The card form works on a phone', true]], items: [['R4', 'Cart and prices', 'ongoing'], ['R5', 'Checkout', 'ongoing'], ['R6', 'Contract with the payment provider', 'done', 'activity', 'signed'], ['R7', 'Orders', 'ongoing'], ['R8', 'Refunds', 'blocked', 'feature', 'waits for the bank']] },
  { id: 'M3', title: 'Customers come back', outcome: 'One customer in five orders again within a month.', exits: [['The numbers of a whole month', false]], items: [['R9', 'A better search', 'waiting'], ['R10', 'A letter with news', 'waiting'], ['R11', 'Points for every order', 'dropped']] },
  { id: 'Later', title: '', outcome: '', exits: [], items: [['R12', 'Shop in other languages', 'waiting']] }];
function status() {
  const features = [...YADS.batches.flatMap((b) => b.features).map((f) => ({ id: f.id, title: f.title, state: f.state === 'done' ? 'ongoing' : f.state, word: f.word, depends: f.id === 'F16' ? ['F15'] : [] })), ...OTHERS.map(([id, title, state, depends = []]) => ({ id, title, state, word: '', depends }))]
    .map((f) => ({ ...f, project: 'shop', items: ITEM[f.id] ? [ITEM[f.id]] : [] })).sort((a, b) => a.id.slice(1) - b.id.slice(1));
  const words = { done: 'Done', dropped: 'Dropped', blocked: 'Blocked' };
  const item = ([id, what, state, type = 'feature', note = '']) => {
    const mine = features.filter((f) => f.items.includes(id));
    return { id, what, type, note, state, features: mine.map((f) => f.id), word: words[state] ?? (mine.length ? `${mine.filter((f) => f.state === 'done').length} of ${mine.length} features done` : 'No feature yet') };
  };
  return { features, roadmap: { goal: 'A small shop that sells online without help.', unread: 0, milestones: PLAN.map((m) => ({ golive: false, reached: m.id === 'M1', ...m, exits: m.exits.map(([text, met]) => ({ text, met })), items: m.items.map(item) })) } };
}
function spec(id) {
  const f = status().features.find((x) => x.id === id) ?? fail('There is no such feature');
  if (f.state === 'draft') return { sections: [] };
  return { sections: [{ title: 'Goal', text: `${f.title}.` }, { title: 'User stories', text: '- As a customer, I want this to work **the first time**, so that I can go on with my day.' },
    { title: 'Acceptance criteria', text: '- **AC1** Given a phone, when the page opens, then everything fits.\n- **AC2** Given a mistake, then a clear message says what to do.' }, ...(f.state === 'done' ? [{ title: 'Result', text: 'Built and merged. `npm test` passes.' }] : [])] };
}

// ---------- sessions ----------
const you = (text) => ({ role: 'you', text });
const claude = (text) => ({ role: 'claude', text });
const did = (label, what, result = '', more = {}) => ({ role: 'tool', label, what, result, lines: result ? result.split('\n').length : 0, done: true, ...more });
const change = (path, at, lines, stat) => ({ files: [{ path, stat, note: '', hunks: [{ old: at, now: at, lines }], hidden: 0 }], others: 0 });
const DIFF = ' export function total(cart) {\n-  return cart.items.reduce((sum, i) => sum + i.price, 0);\n+  return cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);\n }';
const QUESTION = { mode: 'menu', permissionMode: 'manual', sig: 'demo-question', multi: false, selected: 0,
  about: ['Bash command', 'npm install stripe', 'Install the payment library', 'Do you want to proceed?'],
  options: [{ label: 'Yes', note: '', checked: null }, { label: "Yes, and don't ask again for npm install", note: '', checked: null }, { label: 'No, and tell Claude what to do differently', note: '', checked: null, entry: true }] };
const first = () => [
  { id: 'demo-build', title: 'Build the checkout page', state: 'working', createdAt: T0 - 71 * MIN, rate: 260, base: 486000, chat: [
    you('Build the checkout page: cart summary, address, card payment. Split the work between agents.'),
    claude("I'll look at what is there first, then hand out the parts."),
    did('Read', 'src/pages/Cart.jsx', '1  import { total } from "../cart.js";\n2  export function Cart() {'), did('Search', 'checkout', 'src/routes.js:14\nsrc/pages/Cart.jsx:52'),
    did('Bash', 'Run the tests', 'Exit code 1\nFAIL cart.test.js\n  total() ignores the quantity', { failed: true, detail: 'npm test', lang: 'bash' }),
    claude('One thing to fix before anything else: `total()` ignores the quantity, so two of the same item cost as much as one.'),
    did('Edit', 'src/cart.js', '', { detail: DIFF, lang: 'diff', stat: '+1 −1', changed: change('src/cart.js', 12, DIFF.split('\n'), '+1 −1') }), did('Bash', 'Run the tests', '18 passed', { detail: 'npm test', lang: 'bash' }),
    claude('Fixed. The plan:\n\n| Part | Who | State |\n|---|---|---|\n| Payment provider | agent | running |\n| Cart tests | agent | running |\n| Address form | me | next |\n\n- The card number never touches our server\n- Prices are always computed again on the server'),
    did('Agent', 'Connect the payment provider', '', { done: false }), did('Agent', 'Write tests for the cart', '', { done: false })] },
  { id: 'demo-ask', title: 'Add card payments', state: 'needs', createdAt: T0 - 12 * MIN, rate: 0, base: 74000, activity: 'npm install stripe', chat: [
    you('Add card payments to the shop'), did('Read', 'package.json', '{\n  "name": "demo-shop"\n}'), claude('The shop has no payment library yet. I need to install one.')] },
  { id: 'demo-search', title: 'Make the search forgiving', state: 'working', remote: true, createdAt: T0 - 34 * MIN, rate: 150, base: 158000, activity: 'Editing search.js', chat: [
    you('Searching "hedphones" should find headphones'), claude('An agent is comparing libraries while I prepare the search box.'), did('Edit', 'src/search.js', '', { detail: '-const hits = names.filter((n) => n.includes(q));\n+const hits = closest(names, q, { typos: 2 });', lang: 'diff', stat: '+1 −1' })] },
  { id: 'demo-ready', title: 'Dark mode', state: 'idle', createdAt: T0 - 155 * MIN, rate: 0, base: 231000, message: 'Dark mode is ready. It follows the system setting.', chat: [
    you('Add a dark mode'), did('Read', 'src/theme.css'), did('Edit', 'src/theme.css', '', { stat: '+38 −6', detail: '+:root { color-scheme: light dark; }', lang: 'diff' }), did('Bash', 'Take screenshots', '12 screenshots saved'),
    claude('Dark mode is ready. It follows the system setting.\n\n1. Colours are defined once in `theme.css`\n2. Every page was checked in both modes\n\nWant a switch in the header too?')] },
  { id: 'demo-start', title: 'New session', state: 'starting', createdAt: T0, rate: 0, base: 0, chat: [] },
];
let count = 0;
const numbered = (list) => list.map((m) => ({ ...m, id: `demo-m${++count}` }));
const sessions = first().map((s) => ({ ...s, home: s.state, chat: numbered(s.chat), settings: { model: 'Opus 5.6', effort: 'high' }, permissionMode: s.id === 'demo-ask' ? 'manual' : 'auto', then: null }));
const say = (s, ...m) => s.chat.push(...numbered(m));
/** What happens later: [when, change]. Looked at on every request, so nothing runs while nobody is watching. */
function catchUp(s) { while (s.then?.length && Date.now() >= s.then[0][0]) s.then.shift()[1](); }
const after = (s, ...steps) => { s.then = steps.map(([ms, f]) => [Date.now() + ms, f]); };
const settle = (s, message) => { s.state = 'idle'; s.activity = ''; s.message = message; };

const REPLIES = ['This is the demo, so nothing was really done. In your own projects this is where Claude answers.',
  'Done, in the way demos are always done: perfectly, and without touching a single file.', 'Noted. A real session would now read your code, change it and run the tests.'];
let replies = 0;
function answer(s, text) {
  const back = s.home === 'working';
  s.state = 'working'; s.activity = 'Thinking';
  const reply = REPLIES[replies++ % REPLIES.length];
  if (text) say(s, you(text));
  after(s, [2500, () => { s.activity = 'Reading demo.js'; say(s, did('Read', 'demo.js', 'export const DEMO = true;')); }],
    [5500, () => { say(s, claude(reply)); if (back) s.activity = ''; else settle(s, reply); }]);
}
function choose(s, index) {
  if (index === 2) { settle(s, 'What should I do instead?'); say(s, claude('What should I do instead?')); } else {
    s.state = 'working'; s.activity = 'Running npm install stripe';
    after(s, [5000, () => { say(s, did('Bash', 'Install the payment library', 'added 1 package in 2s', { detail: 'npm install stripe', lang: 'bash' }), claude('Installed. Card payments can go in now.')); settle(s, 'Installed. Card payments can go in now.'); }],
      [45000, () => { say(s, claude('The library needs to be installed on the test server too.')); s.state = 'needs'; s.activity = 'npm install stripe'; }]); // so there is always one that needs you
  }
}
const shown = (s) => {
  const agents = agentsOf(s.id);
  const all = agents.reduce((t, a) => { for (const k of ['input', 'cacheWrite', 'output', 'cacheRead']) t[k] += a.tokens[k]; return t; }, { ...use(0, 0, 0, 0), count: agents.length });
  const { chat, then, home, rate, base, settings, permissionMode, ...rest } = s;
  return { ...rest, ...settings, implementing: s.id === 'demo-build' ? [YADS] : undefined, projectId: DEMO, demo: true, agents, tokens: base ? grown(T0, rate, base) : null, agentTokens: agents.length ? all : null };
};

// ---------- git ----------
const hash = (n) => Array.from({ length: 40 }, (_, i) => ((n * 7919 + i * i * 31 + i * 17 + (n * i) % 13) % 16).toString(16)).join('');
const LOG = [ // number, parents, who, hours ago, subject, refs
  [20, [19, 17], 'Ada', 1, 'Merge branch "search"', [['main', 'branch', true], ['origin/main', 'remote']]], [19, [16], 'Ada', 2, 'Compute the total with quantities'],
  [18, [15], 'Grace', 3, 'Payment form, first version', [['payments', 'branch']]], [17, [14], 'Linus', 5, 'Show the closest matches first', [['search', 'branch']]], [16, [13], 'Ada', 8, 'Dark mode'],
  [15, [13], 'Grace', 11, 'Add the payment page'], [14, [12], 'Linus', 20, 'Search ignores accents'], [13, [12, 10], 'Ada', 26, 'Merge branch "cart"', [['v1.1', 'tag']]], [12, [11], 'Ada', 31, 'Faster product list'],
  [11, [8], 'Ada', 49, 'Update the dependencies'], [10, [9], 'Grace', 52, 'Keep the cart after a reload'], [9, [8], 'Grace', 55, 'Change quantities in the cart'], [8, [7], 'Ada', 75, 'Product pages', [['v1.0', 'tag']]], [7, [], 'Ada', 99, 'First version'],
].map(([n, parents, author, hours, subject, refs = []]) => ({ hash: hash(n), parents: parents.map(hash), author, at: T0 - hours * 60 * MIN, subject, refs: refs.map(([name, kind, current]) => ({ name, kind, ...(current && { current }) })) }));
const FILES = [{ path: 'src/cart.js', state: '', added: 1, removed: 1 }, { path: 'src/pages/Checkout.jsx', state: 'new', added: 84, removed: 0 }];
function history(all) {
  if (all) return LOG;
  const main = new Set([LOG[0].hash]);
  for (const c of LOG) if (main.has(c.hash)) c.parents.forEach((p) => main.add(p));
  return LOG.filter((c) => main.has(c.hash));
}

// ---------- the answers ----------
const project = { id: DEMO, name: 'Demo', path: 'Made up, no folder', demo: true, createdAt: T0, missing: false, backlog: { taken: YADS.batches.flatMap((b) => b.features).length, total: 12 }, git: { branch: 'main', changes: 2, lastCommit: { at: LOG[0].at, subject: LOG[0].subject } }, notes: [
  { id: 'demo-n1', text: 'This project is made up. Click anything: nothing here is real, and it costs no tokens.' }, { id: 'demo-n2', text: 'Before the release:\n- test the card form on a phone\n- ask Grace about refunds', urgent: true }] };
const fail = (m) => { throw new Error(m); };
const TOOLBOX = { seen: true,
  skills: [{ name: 'review', about: 'Review the latest changes', from: 'project' }, { name: 'release-notes', about: 'Write the notes for a release from its commits', from: 'user' }, { name: 'design:critique', about: 'Look at a page the way a designer would', from: 'plugin' }, { name: 'init', about: 'Write a CLAUDE.md for this folder', from: 'builtin' }],
  mcp: [{ name: 'shop-database', about: 'Runs on this computer', from: 'project', note: 'Not approved yet' }, { name: 'browser', about: 'Runs on this computer', from: 'user', tools: 24 }, { name: 'tickets', about: 'Remote, at mcp.example.com', from: 'user', note: 'Needs sign-in' }, { name: 'maps', about: 'Remote, at maps.example.com', from: 'user', off: true }],
  plugins: [{ name: 'design', about: 'Skills for looking at pages', from: 'project' }, { name: 'old-linter', about: 'Checks code style', from: 'user', off: true }],
  agents: [{ name: 'test-writer', about: 'Writes tests for the files that changed', from: 'project' }, { name: 'Explore', about: 'Searches the code without changing it', from: 'builtin' }] };
// The names of the icons: the server picks them for real files, with the rules in icons.js.
const DRAWN = { js: 'javascript', jsx: 'react', json: 'nodejs', md: 'markdown', css: 'css', html: 'html', svg: 'svg', gitignore: 'git', 'test.js': 'test-js', 'README.md': 'readme', env: 'tune' };
const file = (name, size) => ({ name, size, icon: DRAWN[name] ?? DRAWN[name.slice(name.indexOf('.') + 1)] ?? 'file' });
const folder = (name) => { const icon = { '.claude': 'folder-claude', agents: 'folder-robot', skills: 'folder-skills', node_modules: 'folder-node', pages: 'folder-views' }[name] ?? (['public', 'src', 'test', 'images', 'components', 'review'].includes(name) ? `folder-${name}` : 'folder'); return { name, folder: true, icon, open: `${icon}-open` }; };
const TREE = { '': [folder('.claude'), folder('node_modules'), folder('public'), folder('src'), folder('test'), file('.env', 64), file('.gitignore', 48), file('package.json', 912), file('README.md', 3140)],
  '.claude': [folder('agents'), folder('skills')], '.claude/agents': [file('test-writer.md', 640)], '.claude/skills': [folder('review')], '.claude/skills/review': [file('SKILL.md', 1280)],
  public: [folder('images'), file('favicon.svg', 730), file('index.html', 1460)], 'public/images': [],
  node_modules: [folder('react')], 'node_modules/react': [file('index.js', 190)], src: [folder('components'), folder('pages'), file('cart.js', 2210), file('payments.js', 4870), file('search.js', 3020), file('theme.css', 6400)],
  'src/components': [file('CardForm.jsx', 3350), file('ProductList.jsx', 1980)], 'src/pages': [file('Checkout.jsx', 2790)], test: [file('cart.test.js', 1730), file('payments.test.js', 2450)] };
const WRITTEN = {
  'src/cart.js': "import { load, save } from './storage.js';\n\nexport function total(cart) {\n  return cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);\n}\n\n// The cart is kept in the browser, so that it is still there after a reload.\nexport function add(product, quantity = 1) {\n  const cart = load('cart') ?? { items: [] };\n  const known = cart.items.find((i) => i.id === product.id);\n  if (known) known.quantity += quantity;\n  else cart.items.push({ ...product, quantity });\n  save('cart', cart);\n  return cart;\n}\n",
  'src/pages/Checkout.jsx': 'export function Checkout() {\n  return <Summary cart={useCart()} />;\n}\n',
  'src/theme.css': ':root {\n  color-scheme: light dark;\n  --ink: light-dark(#1d2321, #e4eae7);\n}\n\n/* one column on a phone */\n@media (max-width: 600px) {\n  .products { grid-template-columns: 1fr; }\n}\n',
  'package.json': '{\n  "name": "demo-shop",\n  "private": true,\n  "scripts": {\n    "start": "vite",\n    "test": "vitest"\n  },\n  "dependencies": {\n    "react": "^19.0.0"\n  }\n}\n',
  'README.md': '# Demo shop\n\nA small shop that sells **nothing real**.\n\n- `npm start` opens it\n- `npm test` checks the cart\n',
  '.gitignore': '# not in the repository\nnode_modules/\n.env\n',
};
const NOT_HERE = 'The demo has no real session behind it, so this does nothing here';
const routes = [
  ['GET', /^\/projects\/demo\/skills$/, () => [{ name: 'review', about: 'Review the latest changes', kind: 'skill' }, { name: 'compact', about: 'Shorten the conversation so far', kind: 'command' }]],
  ['GET', /^\/projects\/demo\/toolbox$/, () => TOOLBOX],
  ['GET', /^\/projects\/demo\/status$/, () => status()],
  ['GET', /^\/projects\/demo\/status\/(F\d+)$/, ([id]) => spec(id)],
  ['GET', /^\/projects\/demo\/files\/states$/, () => ({ files: [...FILES.map((f) => ({ path: f.path, state: f.state || 'changed' })), { path: 'node_modules/', state: 'ignored' }, { path: '.env', state: 'ignored' }] })],
  ['POST', /^\/projects\/demo\/files$/, (_, q, b) => {
    const list = TREE[b.path] ?? fail('This folder no longer exists');
    if (/[\\/]/.test(b.name)) fail('A name cannot have slashes or line breaks');
    if (list.some((x) => x.name === b.name)) fail('There is already something with this name here');
    if (b.folder) TREE[b.path ? `${b.path}/${b.name}` : b.name] = [];
    list.push(b.folder ? folder(b.name) : file(b.name, 0));
    list.sort((x, y) => !!y.folder - !!x.folder || x.name.localeCompare(y.name, 'en', { numeric: true }));
    return {};
  }],
  ['GET', /^\/projects\/demo\/files\/content$/, (_, q) => (Object.hasOwn(WRITTEN, q.get('path')) ? { text: WRITTEN[q.get('path')] } : { note: 'This file is made up, and there is nothing in it. Try src/cart.js' })],
  ['GET', /^\/projects\/demo\/files\/changes$/, () => ({ text: `@@ -3,3 +3,3 @@\n${DIFF}` })],
  ['GET', /^\/projects\/demo\/files$/, (_, q) => ({ entries: TREE[q.get('path') || ''] ?? fail('This folder no longer exists'), more: 0 })],
  ['GET', /^\/projects\/demo\/git$/, (_, q) => ({ head: LOG[0].hash, branch: 'main', changes: 2, more: false, commits: history(q.get('all') !== '0') })],
  ['GET', /^\/projects\/demo\/git\/commit$/, (_, q) => ({ message: `${LOG.find((c) => c.hash === q.get('hash'))?.subject ?? ''}\n\nA made-up commit, for the demo.`, files: FILES })],
  ['GET', /^\/projects\/demo\/git\/changes$/, (_, q) => ({ text: q.get('file') === FILES[0].path ? `@@ -3,3 +3,3 @@\n${DIFF}` : '@@ -0,0 +1,3 @@\n+export function Checkout() {\n+  return <Summary cart={useCart()} />;\n+}' })],
  ['POST', /^\/projects\/demo\/sessions$/, () => { const s = { id: `demo-new${++count}`, title: 'New session', state: 'starting', home: 'idle', createdAt: Date.now(), rate: 0, base: 0, chat: [], settings: { model: 'Opus 5.6', effort: 'high' }, permissionMode: 'auto' }; sessions.push(s); after(s, [2500, () => settle(s, '')]); return shown(s); }],
  ['POST', /^\/projects\/demo\/notes$/, (_, q, b) => { const n = { id: `demo-n${++count}x`, text: b.text }; project.notes = [...project.notes, n]; return n; }],
  ['PATCH', /^\/projects\/demo\/notes\/([\w-]+)$/, ([id], q, b) => { project.notes = project.notes.map((n) => (n.id === id ? { ...n, ...b } : n)); return project.notes.find((n) => n.id === id); }],
  ['DELETE', /^\/projects\/demo\/notes\/([\w-]+)$/, ([id]) => { project.notes = project.notes.filter((n) => n.id !== id); return {}; }],
  ['GET', /^\/sessions\/(demo-[\w]+)\/chat$/, ([id], q) => {
    const s = find(id);
    const rev = `${id} ${s.chat.length}`;
    const screen = s.state === 'needs' ? QUESTION : { mode: s.state === 'starting' ? 'other' : 'prompt', permissionMode: s.permissionMode };
    return { rev, more: false, messages: q.get('have') === rev ? null : [...s.chat], screen, settings: s.settings };
  }],
  ['GET', /^\/sessions\/(demo-[\w]+)\/agents\/([\w-]+)\/chat$/, ([id, aid], q) => {
    const a = agentsOf(id).find((x) => x.id === aid) || { id: aid, title: 'Finished agent', state: 'done', tokens: null };
    const list = [you(`${a.title}. Report what you find in a few lines.`), claude("I'll start with the code that is already there."), did('Search', 'src/**/*.js', 'src/cart.js\nsrc/payments.js'), did('Read', 'src/payments.js', 'export async function pay(order) {'),
      ...(a.state === 'done' ? [claude('Finished. Everything passes, with **no open questions**.')] : [did('Bash', a.activity || 'Waiting', '', { done: false })])].map((m, i) => ({ ...m, id: `${aid}-${i}` }));
    const rev = `${aid} ${a.state} ${a.activity}`;
    return { rev, more: false, messages: q.get('have') === rev ? null : list, screen: { mode: 'prompt' }, agent: a };
  }],
  ['POST', /^\/sessions\/(demo-[\w]+)\/input$/, ([id], q, b) => { const s = find(id); if (s.state === 'starting') fail(NOT_HERE); answer(s, b.text); return {}; }],
  ['POST', /^\/sessions\/(demo-[\w]+)\/settings$/, ([id], q, b) => { const s = find(id); if (b.mode) s.permissionMode = b.mode; if (b.model) s.settings = { ...s.settings, model: b.model }; if (b.effort) s.settings = { ...s.settings, effort: b.effort }; return {}; }],
  ['POST', /^\/sessions\/(demo-[\w]+)\/choose$/, ([id], q, b) => { choose(find(id), b.index); return {}; }],
  ['POST', /^\/sessions\/(demo-[\w]+)\/key$/, ([id], q, b) => { const s = find(id); if (b.key === 'Escape' && ['working', 'needs'].includes(s.state)) { s.then = null; settle(s, 'Interrupted'); } return {}; }],
  ['DELETE', /^\/sessions\/(demo-[\w]+)$/, ([id]) => { sessions.splice(sessions.indexOf(find(id)), 1); return {}; }],
];
const find = (id) => { const s = sessions.find((x) => x.id === id) || fail('This demo session was stopped. Reload the page to bring it back'); catchUp(s); return s; };

/** The demo's answer to a request, or undefined when the request is for the server. */
export function demoAnswer(method, url, body = {}) {
  if (!/^\/(projects\/demo|sessions\/demo-)/.test(url)) return undefined;
  const [path, query] = url.split('?');
  for (const [m, re, handler] of routes) {
    const hit = m === method && re.exec(path);
    if (hit) return handler(hit.slice(1), new URLSearchParams(query), body);
  }
  return fail(NOT_HERE);
}
/** The server's state with the demo added at the end. */
export function withDemo(state) {
  sessions.forEach(catchUp);
  return { ...state, sessions: [...state.sessions, ...sessions.map(shown)],
    projects: [...state.projects, { ...project, stones: START + Math.floor((Date.now() - T0) / PER_NOTE) }] };
}
