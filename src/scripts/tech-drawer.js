/**
 * Окна технологий на странице «Интеграция и управление».
 * Открытие по карточке и закрытие делает общий drawer.js; здесь — ссылки из мега-меню:
 * integration.html#tech-<slug> открывает окно нужного направления.
 */
export function initTechDrawers() {
  const openFromHash = () => {
    const dialog = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (dialog?.classList.contains('drawer--tech') && !dialog.open) dialog.showModal();
  };

  // Закрыли окно — убираем #tech-… из адреса, чтобы ссылка из меню сработала снова
  document.querySelectorAll('.drawer--tech').forEach((dialog) => {
    dialog.addEventListener('close', () => {
      if (location.hash === `#${dialog.id}`) history.replaceState(null, '', location.pathname + location.search);
    });
  });

  openFromHash();
  window.addEventListener('hashchange', openFromHash);
}
