/**
 * Карта проектов: наведение на название проекта (или фокус, или касание) выделяет его,
 * подсвечивает область и открывает рядом окно с описанием.
 *
 * Название связано с окном через aria-describedby, с областью — через data-region.
 * На узких экранах окно стоит под картой (projects.css), координаты там не нужны.
 */
const GAP = 16; // минимальный отступ окна от краёв экрана
const OFFSET_Y = 6; // верх окна чуть ниже верха названия, как в макете

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

/** Ставит окно справа от названия, а если там нет места — слева. */
function place(info, tag, map) {
  if (getComputedStyle(info).position !== 'absolute') return;

  const tagRect = tag.getBoundingClientRect();
  const mapRect = map.getBoundingClientRect();
  const parentRect = info.offsetParent.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = info;

  const parentStyle = getComputedStyle(info.offsetParent);
  const minX = parentRect.left + parseFloat(parentStyle.paddingLeft);
  const maxX = parentRect.right - parseFloat(parentStyle.paddingRight) - width;
  const fitsRight = tagRect.right <= maxX;
  const x = clamp(fitsRight ? tagRect.right : tagRect.left - width, minX, maxX);

  // Не ниже карты и не за краем экрана (сверху — под шапкой)
  const header = document.querySelector('.header__bar')?.getBoundingClientRect().bottom ?? 0;
  const minY = Math.max(header, 0) + GAP;
  const maxY = Math.min(mapRect.bottom, window.innerHeight - GAP) - height;
  const y = Math.max(Math.min(tagRect.top + OFFSET_Y, maxY), minY);

  info.style.left = `${x - parentRect.left}px`;
  info.style.top = `${y - parentRect.top}px`;
}

export function initProjectsMap(map) {
  const regions = [...map.querySelectorAll('.map__region')];
  const tags = [...map.querySelectorAll('.map-point__tag')];
  const infoOf = (tag) => document.getElementById(tag.getAttribute('aria-describedby'));

  let active = null;

  const select = (tag) => {
    if (tag === active) return;
    if (active) {
      active.classList.remove('is-active');
      infoOf(active).hidden = true;
    }

    active = tag;
    regions.forEach((region) => region.classList.toggle('is-active', region.dataset.region === tag?.dataset.region));
    if (!tag) return;

    tag.classList.add('is-active');
    const info = infoOf(tag);
    info.hidden = false;
    place(info, tag, map);
  };

  tags.forEach((tag) => {
    // Касание тоже порождает pointerenter/leave — для него работает click
    tag.addEventListener('pointerenter', (event) => event.pointerType === 'mouse' && select(tag));
    tag.addEventListener('pointerleave', (event) => event.pointerType === 'mouse' && select(null));
    tag.addEventListener('focus', () => tag.matches(':focus-visible') && select(tag));
    tag.addEventListener('blur', (event) => event.relatedTarget && select(null));
    tag.addEventListener('click', () => select(tag));
  });

  document.addEventListener('keydown', (event) => event.key === 'Escape' && select(null));
  document.addEventListener('pointerdown', (event) => {
    if (active && !event.target.closest('.map-point__tag, .project-info')) select(null);
  });
  window.addEventListener('resize', () => active && place(infoOf(active), active, map));
}
