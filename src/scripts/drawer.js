import { isLightColor } from './color.js';

/**
 * Выезжающая панель (Figma: CTA-Overlay). Кнопка с data-drawer-open="id" открывает <dialog id="id">.
 * Закрытие: крестик [data-drawer-close], Esc (делает сам <dialog>) или клик по затемнению.
 *
 * Панель с data-drawer-themed открывается в теме фона, на котором нажали кнопку:
 * у кнопки на тёмном фоне светлый текст → тёмная панель, и наоборот.
 */

const applyTheme = (dialog, opener) => {
  const theme = isLightColor(getComputedStyle(opener).color) ? 'dark' : 'light';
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
