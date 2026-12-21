import { isLightColor } from './color.js';

/**
 * Выезжающая панель (Figma: CTA-Overlay). Кнопка с data-drawer-open="id" открывает <dialog id="id">.
 * Закрытие: крестик [data-drawer-close], Esc (делает сам <dialog>) или клик по затемнению.
 *
 * Панель с data-drawer-themed открывается в теме фона, на котором нажали кнопку.
 * Смотрим цвет текста вокруг кнопки (у родителя), а не у самой кнопки: у «Запросить демо»
 * текст всегда белый на бирюзе. Светлый текст вокруг → фон тёмный → тёмная панель, и наоборот.
 * В шапке цвет текста меняется под фон страницы под ней (header.js), так что на светлых
 * страницах («Интеграция», «Решения», «О компании») панель светлая, на тёмных — тёмная.
 */

const applyTheme = (dialog, opener) => {
  const context = opener.parentElement ?? opener;
  const theme = isLightColor(getComputedStyle(context).color) ? 'dark' : 'light';
  dialog.dataset.theme = theme;
  // Форма: светлый вариант — модификатор request-form--light, тёмный — базовый (как в блоке CTA)
  dialog.querySelectorAll('.request-form').forEach((form) => form.classList.toggle('request-form--light', theme === 'light'));
};

export function initDrawers() {
  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-drawer-open]');
    if (opener) {
      const dialog = document.getElementById(opener.dataset.drawerOpen);
      if (!dialog) return;
      if (dialog.hasAttribute('data-drawer-themed')) applyTheme(dialog, opener);
      dialog.showModal();
      return;
    }

    if (event.target.closest('[data-drawer-close]')) {
      event.target.closest('dialog')?.close();
      return;
    }

    // Клик мимо панели — по самому <dialog>, то есть по затемнённой области
    if (event.target instanceof HTMLDialogElement && event.target.classList.contains('drawer')) {
      event.target.close();
    }
  });
}
