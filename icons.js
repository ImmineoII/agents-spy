// The icons of the Files panel: those of the Material Icon Theme extension for VS Code, picked by its own rules.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOME = path.join(path.dirname(fileURLToPath(import.meta.url)), 'node_modules/material-icon-theme');
const theme = JSON.parse(fs.readFileSync(path.join(HOME, 'dist/material-icons.json'), 'utf8'));
const lower = (o) => new Map(Object.entries(o).map(([k, v]) => [k.toLowerCase(), v]));
const [names, extensions, folders, opened] = [theme.fileNames, theme.fileExtensions, theme.folderNames, theme.folderNamesExpanded].map(lower);
// VS Code itself knows these by their language, so the theme has no rule for their names.
for (const [k, v] of [['.gitignore', 'git'], ['.gitattributes', 'git'], ['.gitmodules', 'git'], ['makefile', 'settings'], ['dockerfile', 'docker']]) if (!names.has(k)) names.set(k, v);

const drawing = (id) => path.basename(theme.iconDefinitions[id].iconPath, '.svg');
const known = new Set(Object.keys(theme.iconDefinitions).map(drawing));
/** The first rule that fits; some are for a name inside a certain folder, such as .github/workflows. */
const rule = (rules, name, parent) => rules.get(`${parent}/${name}`) ?? rules.get(name);

/** { icon, open } for a folder, { icon } for a file. `parent` is the name of the folder it is in. */
export function iconFor(name, folder, parent = '') {
  const [n, up] = [name.toLowerCase(), parent.toLowerCase()];
  if (folder) return { icon: drawing(rule(folders, n, up) ?? theme.folder), open: drawing(rule(opened, n, up) ?? theme.folderExpanded) };
  let id = rule(names, n, up);
  for (let i = n.indexOf('.'); !id && i >= 0; i = n.indexOf('.', i + 1)) id = extensions.get(n.slice(i + 1)); // the longest extension first
  return { icon: drawing(id ?? theme.file) };
}
/** The file of an icon, or null for any other name. */
export const iconFile = (name) => (known.has(name) ? path.join(HOME, 'icons', `${name}.svg`) : null);
