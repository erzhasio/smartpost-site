/**
 * Карточки со «сканированием» (.scan-card): слой .scan-card__layer открывается с той стороны,
 * откуда зашёл курсор, и закрывается туда, куда он ушёл. По фокусу и тапу — снизу вверх.
 * Скрипт задаёт сторону (data-edge) и состояние (is-active), движение — в components/scan-card.css.
 */
const nearestEdge = (card, { clientX, clientY }) => {
  const { left, right, top, bottom } = card.getBoundingClientRect();
  const distances = { left: clientX - left, right: right - clientX, top: clientY - top, bottom: bottom - clientY };
  return Object.keys(distances).reduce((a, b) => (distances[b] < distances[a] ? b : a));
};

export function initScanCard(card) {
  const layer = card.querySelector('.scan-card__layer');
  let hovered = false;

  const open = (edge) => {
    if (card.classList.contains('is-active')) return;
    // Сторону меняем, только если карточка уже закрылась: иначе слой прыгнет посреди движения
    if (!layer.getAnimations().length) {
      card.classList.add('is-placing');
      card.dataset.edge = edge;
      layer.getBoundingClientRect(); // применить новую сторону без анимации
      card.classList.remove('is-placing');
    }
    card.classList.add('is-active');
  };

  const close = (edge) => {
    if (hovered || card.matches(':focus-within')) return;
    if (!layer.getAnimations().length) card.dataset.edge = edge;
    card.classList.remove('is-active');
  };

  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return; // тап открывает карточку через фокус
    hovered = true;
    open(nearestEdge(card, event));
  });
  card.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch') return;
    hovered = false;
    close(nearestEdge(card, event));
  });
  card.addEventListener('focusin', () => open('bottom'));
  card.addEventListener('focusout', () => requestAnimationFrame(() => close('bottom')));
}
