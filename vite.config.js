import { defineConfig } from 'vite';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import Handlebars from 'handlebars';

const ROOT = import.meta.dirname;
const PARTIALS_DIR = resolve(ROOT, 'src/partials');
const DATA_FILE = resolve(ROOT, 'src/data/modules.json');
const PRODUCTS_FILE = resolve(ROOT, 'src/data/products.json');
const INTEGRATION_FILE = resolve(ROOT, 'src/data/integration.json');
const SOLUTIONS_FILE = resolve(ROOT, 'src/data/solutions.json');
const ABOUT_FILE = resolve(ROOT, 'src/data/about.json');
const PROJECTS_FILE = resolve(ROOT, 'src/data/projects.json');
const PLATFORM_FILE = resolve(ROOT, 'src/data/platform.json');
const DATA_FILES = [DATA_FILE, PLATFORM_FILE, PRODUCTS_FILE, INTEGRATION_FILE, SOLUTIONS_FILE, ABOUT_FILE, PROJECTS_FILE];

// Тексты модулей и продуктов читаются заново при каждой сборке страницы — правки видны сразу в dev
const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const readData = () => Object.assign({}, ...DATA_FILES.map(readJson));

Handlebars.registerHelper('pad', (n) => String(n + 1).padStart(2, '0'));

function registerPartials() {
  for (const file of readdirSync(PARTIALS_DIR)) {
    if (file.endsWith('.hbs')) {
      Handlebars.registerPartial(basename(file, '.hbs'), readFileSync(resolve(PARTIALS_DIR, file), 'utf8'));
    }
  }
}

/**
 * Данные для конкретной страницы.
 * root — путь до корня сайта (для ссылок между страницами), home — ссылка на главную.
 */
function pageContext(path) {
  const data = readData();

  // Страница продукта: products/<slug>.html
  const productSlug = path.match(/^\/products\/([\w-]+)\.html$/)?.[1];
  if (productSlug) {
    const product = data.products.find((p) => p.slug === productSlug);
    if (!product) throw new Error(`Нет данных для продукта «${productSlug}» в src/data/products.json`);
    return { ...data, root: '../', home: '../index.html', product };
  }

  const slug = path.match(/^\/modules\/([\w-]+)\.html$/)?.[1];

  if (!slug) {
    // Общая страница модулей: название каждого шага берём из modules.json, чтобы оно менялось в одном месте
    const steps = data.platform.steps.map((step) => ({ ...step, name: data.modules.find((m) => m.slug === step.slug).name }));
    const home = path === '/index.html' ? '' : 'index.html';
    return { ...data, platform: { ...data.platform, steps }, root: '', home };
  }

  const module = data.modules.find((m) => m.slug === slug);
  if (!module) throw new Error(`Нет данных для модуля «${slug}» в src/data/modules.json`);

  // «Связанные модули» — остальные модули; на месте текущего стоит VMS (как в макете)
  const [vms, ...rest] = data.modules;
  const related = slug === vms.slug ? rest : rest.map((m) => (m.slug === slug ? vms : m));

  return { ...data, root: '../', home: '../index.html', module, related };
}

/** Собирает HTML-страницы из Handlebars-шаблонов (src/partials) и данных (src/data). */
function handlebarsPages() {
  return {
    name: 'handlebars-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        registerPartials();
        return Handlebars.compile(html)(pageContext(ctx.path));
      },
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith('.hbs') || DATA_FILES.includes(file)) server.ws.send({ type: 'full-reload' });
    },
  };
}

/**
 * PostCSS: px → rem (16px = 1rem), чтобы сайт масштабировался на экранах шире 1920
 * (размер корня задаётся в src/styles/base/reset.css). В CSS по-прежнему пишем px, как в макете.
 * Не трогаем: 1px-линии (должны оставаться тонкими), медиазапросы (это не свойства), url(...).
 */
function pxToRem() {
  const MIN_PX = 2;
  const PX = /(?<![\w-])(\d*\.?\d+)px\b/g;
  const toRem = (value) =>
    value.replace(PX, (match, n) => (Number(n) < MIN_PX ? match : `${Number((n / 16).toFixed(5))}rem`));

  return {
    postcssPlugin: 'px-to-rem',
    Declaration(decl) {
      if (!decl.value.includes('px')) return;
      // url(...) оставляем как есть, переводим только то, что вне него
      decl.value = decl.value
        .split(/(url\([^)]*\))/)
        .map((part) => (part.startsWith('url(') ? part : toRem(part)))
        .join('');
    },
  };
}
pxToRem.postcss = true;

const modulePages = Object.fromEntries(
  readData().modules.map(({ slug }) => [slug, resolve(ROOT, `modules/${slug}.html`)]),
);

const productPages = Object.fromEntries(
  readData().products.map(({ slug }) => [`product-${slug}`, resolve(ROOT, `products/${slug}.html`)]),
);

export default defineConfig({
  // Относительные пути: сайт работает и в корне домена, и в подпапке хостинга
  base: './',
  plugins: [handlebarsPages()],
  css: {
    postcss: { plugins: [pxToRem()] },
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 2048,
    rollupOptions: {
      input: {
        main: resolve(ROOT, 'index.html'),
        modules: resolve(ROOT, 'modules.html'),
        integration: resolve(ROOT, 'integration.html'),
        solutions: resolve(ROOT, 'solutions.html'),
        about: resolve(ROOT, 'about.html'),
        ...modulePages,
        ...productPages,
      },
    },
  },
});
