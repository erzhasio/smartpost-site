/** Светлый ли цвет CSS (rgb/rgba из getComputedStyle): относительная яркость по формуле WCAG */
export function isLightColor(color) {
  const [r, g, b] = (color.match(/[\d.]+/g) || []).slice(0, 3).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4;
}

/** Альфа-канал цвета: 0 — прозрачный */
export function alphaOf(color) {
  if (color === 'transparent') return 0;
  const parts = color.match(/[\d.]+/g) || [];
  return parts.length > 3 ? Number(parts[3]) : 1;
}

/**
 * Фон, который виден в точке (x, y) под элементом `skip` (например, под фиксированной шапкой):
 * первый непрозрачный background-color у элемента в этой точке или его предков.
 */
export function backgroundAt(x, y, skip) {
  const el = document.elementsFromPoint(x, y).find((node) => !skip?.contains(node));
  for (let node = el; node; node = node.parentElement) {
    const bg = getComputedStyle(node).backgroundColor;
    if (alphaOf(bg) > 0.5) return bg;
  }
  return getComputedStyle(document.body).backgroundColor;
}
