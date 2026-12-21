/**
 * Декоративная шкала за картой проектов.
 * Порядок штрихов из макета: 4 — 80 px, 2 — 40 px, 1 — 20 px.
 */
const PATTERN = '421212121212142121212121212142121212121214212122121214212122121214212122121214212122121214';
const UNIT = 20;

export function initRuler(root) {
  const fragment = document.createDocumentFragment();

  for (const size of PATTERN) {
    const tick = document.createElement('span');
    // rem, а не px — чтобы шкала масштабировалась вместе с сайтом на экранах шире 1920
    tick.style.setProperty('--h', `${(Number(size) * UNIT) / 16}rem`);
    fragment.append(tick);
  }

  root.append(fragment);
}
