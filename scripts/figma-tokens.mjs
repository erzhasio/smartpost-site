/**
 * Переводит экспорт переменных Figma (design/figma-tokens.json) в CSS-переменные
 * (src/styles/base/figma-tokens.css).
 *
 *   npm run tokens                      — из design/figma-tokens.json
 *   npm run tokens -- путь/к/export.json — из другого файла
 *
 * Готовый CSS руками не правят: поменяли переменные в Figma → экспорт → npm run tokens.
 *
 * Как называются переменные:
 *   Primitives  Green/300           → --green-300
 *   Theme       text/secondary      → --text-secondary   (тёмная тема по умолчанию, светлая — [data-theme="light"])
 *   Typography  Heading/H1          → --heading-h1-size, --heading-h1-line-height, --heading-h1-weight, --heading-h1-family
 *   Responsive  режим Mobile        → те же переменные внутри @media (max-width: 767px)
 *   Layout и прочее                 → имя из Code syntax (WEB) в Figma, например --nav-left-column
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(process.argv[2] || resolve(ROOT, 'design/figma-tokens.json'));
const OUT = resolve(ROOT, 'src/styles/base/figma-tokens.css');

const MOBILE_QUERY = '(max-width: 767px)';
const DEFAULT_THEME = 'Dark'; // сайт тёмный; светлые страницы и блоки — через data-theme="light"

const FONT_FALLBACK = {
  Inter: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif",
  'JetBrains Mono': "'JetBrains Mono', ui-monospace, monospace",
};
const WEIGHT = { Thin: 100, Light: 300, Regular: 400, Medium: 500, 'Semi Bold': 600, SemiBold: 600, Bold: 700, Black: 900 };

// ---------- чтение экспорта ----------
const collections = {};
for (const entry of JSON.parse(readFileSync(SRC, 'utf8'))) Object.assign(collections, entry);

const flatten = (tree, path = [], out = []) => {
  if (tree && typeof tree === 'object' && '$type' in tree) {
    out.push({ path, type: tree.$type, value: tree.$value, web: tree.$codeSyntax?.WEB });
    return out;
  }
  for (const [key, child] of Object.entries(tree)) flatten(child, [...path, key], out);
  return out;
};

const slug = (path) =>
  path
    .join('-')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');

// Имя CSS-переменной: Code syntax из Figma, если задан, иначе — путь
const varName = (token, collection) => {
  const fromFigma = token.web?.match(/var\((--[\w-]+)\)/)?.[1];
  if (fromFigma) return fromFigma;
  if (collection === 'Typography Primitives' && token.path[0] === 'Size') return `--font-size-${token.path[1]}`;
  return `--${slug(token.path)}`;
};

// Индекс всех токенов по пути «Group.Name» для ссылок вида {Green.300}
const index = new Map();
for (const [cname, c] of Object.entries(collections)) {
  for (const [mode, tree] of Object.entries(c.modes)) {
    for (const t of flatten(tree)) {
      const key = t.path.join('.');
      const name = varName(t, cname);
      if (!index.has(key)) index.set(key, { name, type: t.type, collection: cname, path: t.path });
    }
  }
}

// ---------- значения ----------
const isPx = (token) => token.type === 'float';

const cssValue = (token) => {
  const { value, path } = token;
  const ref = typeof value === 'string' && value.match(/^\{(.+)\}$/);
  if (ref) {
    const target = index.get(ref[1]);
    if (!target) throw new Error(`Нет токена для ссылки ${value} (${path.join('/')})`);
    // Ссылка на самого себя в другой коллекции (Typography → Responsive): значение задаёт Responsive
    return target.name === varName(token) ? null : `var(${target.name})`;
  }
  const last = path[path.length - 1];
  if (/Family/.test(path[0]) || /Family/.test(last)) return FONT_FALLBACK[value] || `'${value}'`;
  if (/Weight/.test(path[0]) || /Weight/.test(last)) return WEIGHT[value] ?? value;
  if (typeof value === 'number') return isPx(token) ? `${value}px` : String(value);
  return value;
};

const lines = (tokens, collection, indent = '  ') =>
  tokens
    .map((t) => {
      const value = cssValue({ ...t, collection });
      const name = varName(t, collection);
      return value === null ? null : `${indent}${name}: ${value};`;
    })
    .filter(Boolean);

// ---------- сборка ----------
const themeBlocks = [];
const mediaBlocks = [];
const rootLines = [];
const section = (title, body) => body.length && rootLines.push('', `  /* ${title} */`, ...body);

for (const [cname, c] of Object.entries(collections)) {
  const modes = Object.keys(c.modes);
  if (cname === 'Theme') continue;
  if (cname === 'Responsive') {
    const [desktop, ...others] = modes;
    section(`${cname} — ${desktop}`, lines(flatten(c.modes[desktop]), cname));
    for (const mode of others) {
      const query = /mobile/i.test(mode) ? MOBILE_QUERY : null;
      if (!query) continue;
      mediaBlocks.push(`/* ${cname} — ${mode} */\n@media ${query} {\n  :root {\n${lines(flatten(c.modes[mode]), cname, '    ').join('\n')}\n  }\n}`);
    }
    continue;
  }
  for (const mode of modes) section(modes.length > 1 ? `${cname} — ${mode}` : cname, lines(flatten(c.modes[mode]), cname));
}

if (collections.Theme) {
  const { modes } = collections.Theme;
  // Тема по умолчанию первой: иначе при data-theme на <html> её :root перебил бы светлую
  const order = Object.keys(modes).sort((a, b) => (b === DEFAULT_THEME) - (a === DEFAULT_THEME));
  for (const mode of order) {
    const sel = mode === DEFAULT_THEME ? `:root,\n[data-theme="${mode.toLowerCase()}"]` : `[data-theme="${mode.toLowerCase()}"]`;
    themeBlocks.push(`/* Theme — ${mode} */\n${sel} {\n${lines(flatten(modes[mode]), 'Theme').join('\n')}\n}`);
  }
}

const css = `/* ВНИМАНИЕ: файл собран автоматически из ${relative(ROOT, SRC).replace(/\\/g, '/')} (экспорт переменных Figma).
   Руками не править: поменяйте переменные в Figma, сделайте экспорт и запустите npm run tokens.
   Свои токены сайта (отступы, производные значения) — в tokens.css. */

:root {${rootLines.join('\n')}
}

${[...themeBlocks, ...mediaBlocks].join('\n\n')}
`;

writeFileSync(OUT, css);
console.log(`Токены записаны в ${relative(ROOT, OUT)}`);
