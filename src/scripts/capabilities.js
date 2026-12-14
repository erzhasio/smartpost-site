/**
 * «Возможности» на странице продукта (Figma: Capabilities / Hover list):
 * наведение на пункт делает его активным и меняет картинку слева (crossfade — в CSS).
 * В прототипе — MOUSE_ENTER → вариант с активным пунктом; уход курсора состояние не сбрасывает.
 * На телефоне и с клавиатуры пункт открывается нажатием на заголовок (аккордеон).
 */
export function initCapabilities(root) {
  const items = [...root.querySelectorAll('[data-capability]')];
  const images = [...root.querySelectorAll('[data-capability-image]')];

  const activate = (index) => {
    items.forEach((item, i) => {
      item.classList.toggle('is-active', i === index);
      item.querySelector('.capability__trigger').setAttribute('aria-expanded', String(i === index));
    });
    images.forEach((image, i) => image.classList.toggle('is-active', i === index));
  };

  items.forEach((item, index) => {
    item.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') activate(index);
    });
    item.querySelector('.capability__trigger').addEventListener('click', () => activate(index));
  });
}
