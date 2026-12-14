/**
 * Стопка сертификатов: при наведении карточка «раскрывается» (становится плоской),
 * остальные раздвигаются. Смещения центров карточек (px от центра сцены) сняты
 * с вариантов компонента Block / Certificates в Figma: Active=None, 1…5.
 */
const OFFSETS = {
  none: [-500, -250, 0, 250, 500],
  0: [-535, -65, 135, 335, 535],
  1: [-615, -155, 315, 465, 615],
  2: [-615, -465, -5, 465, 615],
  3: [-620, -470, -320, 150, 620],
  4: [-535, -335, -135, 65, 535],
};

const DESKTOP = window.matchMedia('(min-width: 1101px)');

export function initCertStack(stage) {
  const cards = [...stage.querySelectorAll('.cert-card')];

  const apply = (activeIndex) => {
    const offsets = OFFSETS[activeIndex ?? 'none'];
    cards.forEach((card, index) => {
      // rem, а не px — чтобы смещения масштабировались вместе с сайтом на экранах шире 1920
      card.style.setProperty('--x', `${offsets[index] / 16}rem`);
      card.classList.toggle('is-active', index === activeIndex);
    });
  };

  cards.forEach((card, index) => {
    card.addEventListener('mouseenter', () => DESKTOP.matches && apply(index));
  });
  stage.addEventListener('mouseleave', () => apply(null));
  DESKTOP.addEventListener('change', () => apply(null));

  apply(null);
}
