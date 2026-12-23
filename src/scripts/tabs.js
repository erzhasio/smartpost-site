/**
 * Доступные табы по паттерну WAI-ARIA.
 * Разметка: [data-tabs] > [role=tablist] > [role=tab][aria-controls], и панели [role=tabpanel].
 * При смене таба блок получает событие tabs:change { from, to, direction } — на нём держатся анимации.
 */
export function initTabs(root) {
  const tabs = [...root.querySelectorAll('[role="tab"]')];

  const panelOf = (tab) => document.getElementById(tab.getAttribute('aria-controls'));

  const select = (nextTab, { focus = false } = {}) => {
    const prevTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');

    tabs.forEach((tab) => {
      const selected = tab === nextTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panelOf(tab).hidden = !selected;
    });

    if (focus) nextTab.focus();
    nextTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });

    if (prevTab && prevTab !== nextTab) {
      const direction = tabs.indexOf(nextTab) > tabs.indexOf(prevTab) ? 1 : -1;
      root.dispatchEvent(new CustomEvent('tabs:change', { detail: { from: panelOf(prevTab), to: panelOf(nextTab), direction } }));
    }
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
