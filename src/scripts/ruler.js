/**
 * Декоративная шкала за картой проектов.
 * Штрихи через один 40 и 20 px, каждый 13-й — длинный (80 px), как в макете.
 */
const TICKS = 89;
const LONG_EVERY = 13;

export function initRuler(root) {
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < TICKS; i += 1) {
    const tick = document.createElement('span');
    const height = i % LONG_EVERY === 0 ? 80 : i % 2 ? 40 : 20;
    // rem, а не px — чтобы шкала масштабировалась вместе с сайтом на экранах шире 1920
    tick.style.setProperty('--h', `${height / 16}rem`);
    fragment.append(tick);
  }

  root.append(fragment);
}
