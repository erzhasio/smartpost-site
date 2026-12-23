import { motionAllowed } from './motion.js';

/**
 * «Возможности» на странице продукта (Figma: Capabilities / Hover list).
 * Пункты переключаются сами: бирюзовая линия над активным пунктом заполняется за STEP_MS, и открывается следующий.
 * Линия и есть таймер — это одна анимация, поэтому время и длина линии всегда совпадают.
 * — наведение или нажатие на пункт открывает его, отсчёт начинается заново;
 * — пока курсор (или фокус с клавиатуры) на списке, линия дойдёт до конца и подождёт: текст не уйдёт из-под рук;
 * — вне экрана и на неактивной вкладке отсчёт стоит;
 * — при настройке «меньше движения» пункты сами не переключаются.
 * На телефоне это аккордеон, картинка (crossfade — в CSS) выводится под активным пунктом.
 */
const STEP_MS = 6000;

export function initCapabilities(root) {
  const list = root.querySelector('.capabilities__list');
  const items = [...root.querySelectorAll('[data-capability]')];
  const images = [...root.querySelectorAll('[data-capability-image]')];

  let current = 0;
  let timer = null;
  let inView = false;
  let hovered = false;

  const isHeld = () => hovered || Boolean(list.querySelector(':focus-visible'));
  const isRunning = () => inView && !document.hidden;

  const next = () => activate((current + 1) % items.length);

  const startTimer = () => {
    if (!motionAllowed()) return;
    const line = items[current].querySelector('.capability__progress');
    line.getAnimations().forEach((animation) => animation.id === 'step' && animation.cancel());
    // fill: forwards — заполненная линия прошлого пункта плавно гаснет (CSS), а не пропадает
    const animation = line.animate({ transform: ['scaleX(0)', 'scaleX(1)'] }, { id: 'step', duration: STEP_MS, fill: 'forwards' });
    timer = animation;
    if (!isRunning()) animation.pause();
    animation.onfinish = () => {
      if (timer === animation && !isHeld()) next();
    };
  };

  function activate(index) {
    timer?.pause();
    current = index;
    items.forEach((item, i) => {
      item.classList.toggle('is-active', i === index);
      item.querySelector('.capability__trigger').setAttribute('aria-expanded', String(i === index));
    });
    images.forEach((image, i) => image.classList.toggle('is-active', i === index));
    startTimer();
  }

  /** Блок ушёл с экрана или вернулся */
  const sync = () => {
    if (!timer || timer.playState === 'finished') return;
    if (isRunning()) timer.play();
    else timer.pause();
  };

  /** Курсор или фокус ушёл: если линия уже заполнилась, идём дальше */
  const release = () => {
    if (timer?.playState === 'finished' && !isHeld()) next();
  };

  items.forEach((item, index) => {
    item.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse' && index !== current) activate(index);
    });
    item.querySelector('.capability__trigger').addEventListener('click', () => {
      if (index !== current) activate(index);
    });
  });

  list.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') hovered = true;
  });
  list.addEventListener('pointerleave', () => {
    hovered = false;
    release();
  });
  list.addEventListener('focusout', () => requestAnimationFrame(release)); // фокус мог перейти на соседний пункт

  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting;
      // Картинки следующих пунктов — заранее, чтобы при переключении не мелькала пустота
      if (inView) root.querySelectorAll('.capability-art__image').forEach((image) => (image.loading = 'eager'));
      sync();
    },
    { threshold: 0.35 },
  ).observe(root.querySelector('.capabilities__body'));

  startTimer();
}
