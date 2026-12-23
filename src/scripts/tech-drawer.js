import { EASE_OUT, EASE_SCAN, motionAllowed } from './motion.js';

/**
 * Окна технологий на странице «Интеграция и управление».
 * Открытие по карточке и закрытие делает общий drawer.js; здесь:
 * — ссылки из мега-меню и с главной: integration.html#tech-<slug> открывает окно нужного направления;
 * — движение: окно раскрывается из картинки нажатой карточки и сворачивается обратно в неё.
 */

/** Отступы clip-path, при которых от окна видна только область картинки карточки */
const insetsToCard = (panel, card) => {
  const from = card.querySelector('.catalog-card__image').getBoundingClientRect();
  const to = panel.getBoundingClientRect();
  // Карточка может быть частично за краем окна — тогда раскрываемся от этого края
  const inset = (value, size) => Math.min(Math.max(value, 0), size);
  return [
    inset(from.top - to.top, to.height),
    inset(to.right - from.right, to.width),
    inset(to.bottom - from.bottom, to.height),
    inset(from.left - to.left, to.width),
  ];
};

const clipToCard = (panel, card) => `inset(${insetsToCard(panel, card).map((value) => `${value}px`).join(' ')})`;

/** Бирюзовая рамка на краю раскрывающегося окна — та же линия сканирования, что в карточках и на главной */
const playFrame = (dialog, panel, card, timing) => {
  const frame = document.createElement('span');
  frame.className = 'tech-frame';
  frame.setAttribute('aria-hidden', 'true');
  const { top, right, bottom, left } = panel.getBoundingClientRect();
  const edges = [top, dialog.clientWidth - right, dialog.clientHeight - bottom, left];
  const px = (values) => values.map((value) => `${value}px`).join(' ');
  dialog.append(frame);
  frame.animate({ inset: [px(insetsToCard(panel, card).map((value, i) => value + edges[i])), px(edges)] }, { ...timing, fill: 'forwards' });
  frame
    .animate({ opacity: [1, 1, 0], offset: [0, 0.7, 1] }, { duration: timing.duration + 200, fill: 'forwards' })
    .finished.catch(() => {})
    .finally(() => frame.remove());
};

const initMotion = (dialog) => {
  const panel = dialog.querySelector('.drawer__panel');
  const content = dialog.querySelectorAll('.tech__top, .tech__title, .tech__meta, .tech__text, .tech__note, .tech__photo');
  let card = null;

  dialog.addEventListener('drawer:open', ({ detail: { opener } }) => {
    card = opener.closest('.catalog-card');
    panel.scrollTop = 0;
    if (!card || !motionAllowed()) return;

    dialog.classList.add('is-from-card'); // вместо обычного растворения
    const timing = { duration: 750, easing: EASE_SCAN };
    panel.animate({ clipPath: [clipToCard(panel, card), 'inset(0)'] }, timing);
    playFrame(dialog, panel, card, timing);
    content.forEach((element, i) => {
      element.animate(
        { opacity: [0, 1], transform: ['translateY(40px)', 'none'] },
        { duration: 900, delay: 280 + i * 60, easing: EASE_OUT, fill: 'backwards' },
      );
    });
  });

  dialog.addEventListener('drawer:close', (event) => {
    if (!motionAllowed()) return;
    event.preventDefault(); // закроем сами, когда окно свернётся
    if (dialog.classList.contains('is-closing')) return;
    dialog.classList.add('is-closing');
    dialog.querySelector('.tech-frame')?.remove();

    const options = { duration: 450, easing: EASE_SCAN, fill: 'forwards' };
    const animation = card
      ? panel.animate({ clipPath: ['inset(0)', clipToCard(panel, card)], opacity: [1, 1, 0] }, options)
      : panel.animate({ opacity: [1, 0] }, { ...options, duration: 250 });
    // finally: окно закроется, даже если анимацию прервут
    animation.finished.catch(() => {}).finally(() => {
      dialog.close();
      animation.cancel();
    });
  });

  dialog.addEventListener('close', () => {
    dialog.classList.remove('is-from-card', 'is-closing');
    dialog.querySelector('.tech-frame')?.remove();
    card = null;
    // Закрыли окно — убираем #tech-… из адреса, чтобы ссылка из меню сработала снова
    if (location.hash === `#${dialog.id}`) history.replaceState(null, '', location.pathname + location.search);
  });
};

export function initTechDrawers() {
  const openFromHash = () => {
    const dialog = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (dialog?.classList.contains('drawer--tech') && !dialog.open) dialog.showModal();
  };

  document.querySelectorAll('.drawer--tech').forEach(initMotion);

  openFromHash();
  window.addEventListener('hashchange', openFromHash);
}
