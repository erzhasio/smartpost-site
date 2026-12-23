import { EASE_OUT, EASE_SCAN, motionAllowed } from './motion.js';

/**
 * Плавная смена модуля на главной. Табами управляет tabs.js, здесь только движение по событию tabs:change:
 * старый текст гаснет, новый проявляется со сдвигом в сторону выбранного таба, скриншот растворяется,
 * высота блока меняется плавно. Уходящая карточка лежит поверх новой (.is-leaving в modules.css).
 */
const FADE_OUT_MS = 220;
const SWITCH_MS = 600;
const SHIFT_PX = 28;

export function initModulesSwitch(root) {
  // Последняя видимая высота блока: к моменту tabs:change старая карточка уже скрыта и её не измерить
  let lastHeight = 0;
  new ResizeObserver(() => {
    lastHeight = root.getBoundingClientRect().height;
  }).observe(root);

  // Скриншоты скрытых вкладок грузим, когда блок рядом с экраном, — иначе при первом переключении видна пустота
  const preload = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      root.querySelectorAll('.module-card__screen img').forEach((img) => (img.loading = 'eager'));
      preload.disconnect();
    },
    { rootMargin: '600px' },
  );
  preload.observe(root);

  let running = [];
  let leaving = null;
  const finish = () => {
    running.forEach((animation) => animation.cancel());
    running = [];
    leaving?.classList.remove('is-leaving');
    leaving = null;
  };

  root.addEventListener('tabs:change', ({ detail: { from, to, direction } }) => {
    const fromHeight = lastHeight;
    finish(); // быстрые клики: прошлое переключение сразу завершается
    if (!motionAllowed()) return;

    const toHeight = root.getBoundingClientRect().height;

    leaving = from;
    from.classList.add('is-leaving');

    const play = (element, keyframes, options) => {
      const animation = element.animate(keyframes, { fill: 'both', easing: EASE_OUT, ...options });
      running.push(animation);
      return animation;
    };

    play(root, { height: [`${fromHeight}px`, `${toHeight}px`] }, { duration: SWITCH_MS, easing: EASE_SCAN });

    // Старый текст гаснет. Новый скриншот уже лежит под старым, поэтому фон между ними не просвечивает
    from.querySelectorAll('.module-card__content > *').forEach((part) => {
      play(part, { opacity: [1, 0] }, { duration: FADE_OUT_MS, easing: 'ease-out' });
    });
    play(from.querySelector('.module-card__screen'), { opacity: [1, 0] }, { duration: SWITCH_MS, easing: 'ease-in-out' });

    // Новый текст проявляется по очереди сверху вниз
    const appear = (element, step) =>
      play(
        element,
        { opacity: [0, 1], transform: [`translateX(${SHIFT_PX * direction}px)`, 'none'] },
        { duration: SWITCH_MS, delay: FADE_OUT_MS / 2 + step * 50 },
      );
    [...to.querySelector('.module-card__head').children].forEach(appear);
    // У нижних блоков есть линия сверху: сам блок только проявляется, сдвигается его содержимое
    [...to.querySelector('.module-card__details').children].forEach((block, i) => {
      play(block, { opacity: [0, 1] }, { duration: SWITCH_MS, delay: FADE_OUT_MS / 2 });
      [...block.children].forEach((element) => appear(element, 3 + i));
    });

    Promise.all(running.map((animation) => animation.finished)).then(finish, () => {}); // отменено следующим переключением
  });
}
