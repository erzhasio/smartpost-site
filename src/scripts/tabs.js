/**
 * Доступные табы по паттерну WAI-ARIA.
 * Разметка: [data-tabs] > [role=tablist] > [role=tab][aria-controls], и панели [role=tabpanel].
 */
export function initTabs(root) {
  const tabs = [...root.querySelectorAll('[role="tab"]')];

  const select = (nextTab, { focus = false } = {}) => {
    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    });

    if (focus) nextTab.focus();
    nextTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab));

    // Стрелки, Home и End переключают табы с клавиатуры
    tab.addEventListener('keydown', (event) => {
      const keys = {
        ArrowRight: index + 1,
        ArrowLeft: index - 1,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!(event.key in keys)) return;

      event.preventDefault();
      const nextIndex = (keys[event.key] + tabs.length) % tabs.length;
      select(tabs[nextIndex], { focus: true });
    });
  });
}
