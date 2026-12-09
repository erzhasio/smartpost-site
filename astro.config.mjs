// @ts-check
import { defineConfig } from 'astro/config';

// Сайт собирается в статический HTML (папка dist/) — её можно залить на любой хостинг.
// SITE_URL и BASE_PATH можно переопределить переменными окружения при сборке,
// например для превью в подпапке: BASE_PATH=/preview/ npm run build
export default defineConfig({
  site: process.env.SITE_URL || 'https://smartpost.kz',
  base: process.env.BASE_PATH || '/',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  devToolbar: { enabled: false },
  vite: {
    // Поддержка браузеров: CSS получает нужные префиксы (например -webkit-backdrop-filter
    // для «стекла» навбара в Safari/iOS 14+).
    build: { cssTarget: ['safari14', 'ios14', 'chrome100', 'firefox100', 'edge100'] },
  },
});
