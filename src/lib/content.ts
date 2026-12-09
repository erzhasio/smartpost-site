import { getEntry, type CollectionEntry } from 'astro:content';

/** Достаёт «одиночный» YAML-файл из src/content/site. */
function must<T>(entry: T | undefined, file: string): T {
  if (!entry) throw new Error(`Не найден контент: src/content/site/${file}.yaml`);
  return entry;
}

export const getSettings = async (): Promise<CollectionEntry<'settings'>['data']> =>
  must(await getEntry('settings', 'settings'), 'settings').data;
export const getNavigation = async (): Promise<CollectionEntry<'navigation'>['data']> =>
  must(await getEntry('navigation', 'navigation'), 'navigation').data;
export const getFooter = async (): Promise<CollectionEntry<'footer'>['data']> =>
  must(await getEntry('footer', 'footer'), 'footer').data;
export const getDemoForm = async (): Promise<CollectionEntry<'demoForm'>['data']> =>
  must(await getEntry('demoForm', 'demo-form'), 'demo-form').data;

/** Добавляет base-путь (если сайт лежит в подпапке) к внутренним ссылкам. */
export function url(href: string): string {
  if (!href.startsWith('/')) return href;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${href}`;
}
