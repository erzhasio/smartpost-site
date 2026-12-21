/**
 * Шапка:
 *  - мега-меню на десктопе: открывается при наведении/фокусе на пункт с data-menu
 *    (в макете — MOUSE_ENTER → вариант Navbar «Menu=…»);
 *  - бургер-меню на мобильных.
 */
import { backgroundAt, isLightColor } from './color.js';

const DESKTOP = window.matchMedia('(min-width: 1101px)');
const CLOSE_DELAY = 150; // мс — чтобы меню не схлопывалось, пока курсор переходит с пункта на панель

export function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  initMegaMenu(header);
  initBurger(header);
  initHideOnScroll(header);
}

/**
 * Как на anduril.com: при прокрутке вниз шапка уезжает вверх,
 * при любой прокрутке вверх — сразу возвращается.
 */
function initHideOnScroll(header) {
  const THRESHOLD = 4; // px — игнорируем дрожание тачпада
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    const delta = y - lastY;
    const menuOpen = header.classList.contains('is-menu-open') || header.classList.contains('is-open');

    // Наверху страницы шапка прозрачная, после прокрутки — с подложкой, чтобы текст читался поверх контента
    header.classList.toggle('is-scrolled', y > 0);
    updateTone(header);

    if (y <= header.offsetHeight) {
      header.classList.remove('is-hidden');
    } else if (delta > THRESHOLD && !menuOpen) {
      header.classList.add('is-hidden');
    } else if (delta < -THRESHOLD) {
      header.classList.remove('is-hidden');
    }

    if (Math.abs(delta) > THRESHOLD) lastY = y;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true },
  );

  // Страница могла открыться уже прокрученной (перезагрузка, якорь)
  update();
  window.addEventListener('resize', () => updateTone(header), { passive: true });

  // Фокус с клавиатуры внутри шапки всегда её показывает
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
}

/**
 * Тон шапки под фон страницы: над светлым — светлая подложка и тёмный текст (is-on-light),
 * над тёмным — тёмная подложка и светлый текст. Фон берём в пяти точках по ширине шапки,
 * побеждает большинство — чтобы просвет между карточками не перекрашивал шапку.
 */
function updateTone(header) {
  const y = header.offsetHeight / 2;
  const light = [0.1, 0.3, 0.5, 0.7, 0.9].filter((k) => isLightColor(backgroundAt(window.innerWidth * k, y, header))).length;
  header.classList.toggle('is-on-light', light >= 3);
}

function initMegaMenu(header) {
  const triggers = [...header.querySelectorAll('[data-menu]')];
  let closeTimer;

  const close = () => {
    clearTimeout(closeTimer);
    header.classList.remove('is-menu-open');
    triggers.forEach((trigger) => {
      trigger.setAttribute('aria-expanded', 'false');
      document.getElementById(trigger.getAttribute('aria-controls')).hidden = true;
    });
  };

  const open = (activeTrigger) => {
    if (!DESKTOP.matches) return;
    clearTimeout(closeTimer);
    alignToNav(header);
    header.classList.add('is-menu-open');
    triggers.forEach((trigger) => {
      const isActive = trigger === activeTrigger;
      trigger.setAttribute('aria-expanded', String(isActive));
      document.getElementById(trigger.getAttribute('aria-controls')).hidden = !isActive;
    });
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('mouseenter', () => open(trigger));
    trigger.addEventListener('focus', () => open(trigger));
  });

  // Наведение на пункт без меню (кнопка «Запросить демо») закрывает открытое меню
  header.querySelectorAll('.header__link:not([data-menu]), .header__cta').forEach((link) => {
    link.addEventListener('mouseenter', close);
  });

  header.addEventListener('mouseleave', () => {
    closeTimer = setTimeout(close, CLOSE_DELAY);
  });
  header.addEventListener('mouseenter', () => clearTimeout(closeTimer));

  header.addEventListener('click', (event) => {
    if (event.target.closest('.mega-panel__link')) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
  header.addEventListener('focusout', (event) => {
    if (!header.contains(event.relatedTarget)) close();
  });
  DESKTOP.addEventListener('change', close);
}

/**
 * Колонка ссылок мега-меню начинается ровно под первым пунктом навигации («Модули»).
 * Логотип в строке шапки сжимается вместе с окном, поэтому позицию меряем, а не задаём в CSS.
 */
function alignToNav(header) {
  const nav = header.querySelector('.header__nav');
  if (!nav) return;
  const x = nav.getBoundingClientRect().left - header.getBoundingClientRect().left;
  header.style.setProperty('--mega-links-x', `${x}px`);
}

function initBurger(header) {
  const burger = header.querySelector('.header__burger');
  if (!burger) return;

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  };

  burger.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));

  // Закрываем меню после перехода по ссылке
  header.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
}
