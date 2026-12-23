import { EASE_OUT, EASE_SCAN, motionAllowed } from './motion.js';

/**
 * Переключение оборудования на главной. Табами управляет tabs.js, здесь только движение по событию tabs:change:
 * новая панель открывается за линией сканирования в сторону выбранного таба, цифра прокручивается, текст поднимается по строкам.
 */
const SCAN_MS = 800;

/** Делит текст на слова-обёртки, чтобы строки поднимались по очереди. Пробелы остаются текстом. */
const splitWords = (element) => {
  const parts = element.textContent.trim().split(/\s+/);
  element.replaceChildren(
    ...parts.flatMap((part, i) => {
      const word = document.createElement('span');
      word.className = 'integration-panel__word';
      word.textContent = part;
      return i ? [' ', word] : [word];
    }),
  );
};

export function initIntegrationSwitch(root) {
  const tablist = root.querySelector('[role="tablist"]');
  const stage = root.querySelector('.integration__stage');
  const indicator = root.querySelector('.integration__indicator');
  const scan = root.querySelector('.integration__scan');
  root.querySelectorAll('.integration-panel__desc').forEach(splitWords);

  const placeIndicator = () => {
    const tab = tablist.querySelector('[aria-selected="true"]');
    indicator.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth})`;
  };
  new ResizeObserver(placeIndicator).observe(tablist);
  document.fonts?.ready.then(placeIndicator);

  // Пока панель открывается, её ещё не видимая часть не ловит клики — передаём их ссылке панели
  stage.addEventListener('click', (event) => {
    if (event.target.closest('a')) return;
    stage.querySelector('.integration-panel:not([hidden]) a')?.click();
  });

  let running = [];
  let leaving = null;
  const finish = () => {
    running.forEach((animation) => animation.cancel());
    running = [];
    leaving?.classList.remove('is-leaving');
    leaving = null;
  };

  root.addEventListener('tabs:change', ({ detail: { from, to, direction } }) => {
    placeIndicator();
    finish(); // быстрые клики: прошлое переключение сразу завершается
    if (!motionAllowed()) return;

    leaving = from;
    from.classList.add('is-leaving');

    const play = (element, keyframes, options) => {
      const animation = element.animate(keyframes, { fill: 'backwards', easing: EASE_OUT, ...options });
      running.push(animation);
      return animation;
    };
    const scanning = { duration: SCAN_MS, easing: EASE_SCAN };
    const forward = direction > 0;

    // Линия и край новой панели идут вместе: одинаковые длительность и кривая
    const reveal = play(
      to,
      { clipPath: [forward ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', 'inset(0)'] },
      scanning,
    );
    const width = stage.clientWidth;
    play(scan, { transform: [`translateX(${forward ? width : 0}px)`, `translateX(${forward ? 0 : width}px)`] }, scanning);
    play(scan, { opacity: [0, 1, 1, 0], offset: [0, 0.1, 0.85, 1] }, { duration: SCAN_MS, easing: 'linear' });

    // Рисунки сдвигаются медленнее края — появляется глубина
    play(from.querySelector('.integration-panel__image'), { transform: ['none', `translateX(${-80 * direction}px)`] }, scanning);
    play(
      to.querySelector('.integration-panel__image'),
      { transform: [`translateX(${140 * direction}px) scale(1.08)`, 'none'] },
      { duration: 1100 },
    );

    play(
      to.querySelector('.integration-panel__digit'),
      { transform: [`translateY(${110 * direction}%)`, 'none'] },
      { duration: 900, delay: forward ? 350 : 100 },
    );

    const words = [...to.querySelectorAll('.integration-panel__word')];
    const lines = [...new Set(words.map((word) => word.offsetTop))];
    const textDelay = 300;
    play(to.querySelector('.integration-panel__label'), { opacity: [0, 1] }, { duration: 500, delay: textDelay });
    words.forEach((word) => {
      play(
        word,
        { opacity: [0, 1], transform: ['translateY(70%)', 'none'] },
        { duration: 800, delay: textDelay + lines.indexOf(word.offsetTop) * 70 },
      );
    });

    reveal.finished.then(
      () => {
        if (leaving === from) {
          from.classList.remove('is-leaving');
          leaving = null;
        }
      },
      () => {}, // отменено следующим переключением
    );
  });
}
