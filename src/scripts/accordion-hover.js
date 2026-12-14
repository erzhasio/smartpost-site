/**
 * Accordion Item в блоке модулей: в прототипе Figma — ON_HOVER → вариант «открыт» (120:1307).
 * Пока курсор над пунктом, он раскрыт; ушёл — свернулся.
 * На устройствах без hover (телефоны) работает обычное раскрытие по нажатию — это делает сам <details>.
 */
const CAN_HOVER = window.matchMedia('(hover: hover) and (pointer: fine)');

export function initAccordionHover(details) {
  const summary = details.querySelector('summary');

  details.addEventListener('pointerenter', () => {
    if (CAN_HOVER.matches) details.open = true;
  });

  details.addEventListener('pointerleave', () => {
    if (CAN_HOVER.matches) details.open = false;
  });

  // Клик мышью не должен закрывать пункт, раскрытый наведением.
  // Клавиатура (Enter/Space даёт click с detail = 0) по-прежнему переключает пункт.
  summary.addEventListener('click', (event) => {
    if (CAN_HOVER.matches && event.detail > 0) event.preventDefault();
  });
}
