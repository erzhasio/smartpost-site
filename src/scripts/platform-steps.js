/**
 * Общая страница модулей: бирюзовая линия над шагом, который сейчас читают (остальные шаги без линии).
 *  - строки прилипают (platform.css): линия растёт, пока на строку не наехала следующая;
 *    а сама строка в это время уходит в тень (--covered);
 *  - обычный список (телефон, низкое окно): пока строка проходит середину экрана.
 */
export function initPlatformSteps(section) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const steps = [...section.querySelectorAll('[data-platform-step]')];
  const list = steps[0]?.parentElement;
  if (!list) return;
  let ticking = false;

  const listProgress = () => {
    const middle = window.innerHeight / 2;
    return steps.map((step) => {
      const { top, height } = step.getBoundingClientRect();
      return (middle - top) / height;
    });
  };

  // Положение прилипшей строки не меняется, поэтому считаем от списка: сколько прокручено с момента прилипания
  const stackProgress = () => {
    let flowTop = list.getBoundingClientRect().top;
    const passed = steps.map((step) => {
      const { top, marginTop, marginBottom } = getComputedStyle(step);
      flowTop += parseFloat(marginTop);
      const value = parseFloat(top) - flowTop;
      flowTop += step.offsetHeight + parseFloat(marginBottom);
      return value;
    });
    // Последняя строка держится, пока прокручивается запас под списком (.platform-steps__list::after)
    const hold = parseFloat(getComputedStyle(list, '::after').height);
    return passed.map((value, i) => value / (i < steps.length - 1 ? value - passed[i + 1] : hold));
  };

  const update = () => {
    ticking = false;
    const isStack = getComputedStyle(steps[0]).position === 'sticky';
    (isStack ? stackProgress() : listProgress()).forEach((progress, i) => {
      const isCurrent = progress > 0 && progress < 1 && !reduced.matches;
      steps[i].style.setProperty('--progress', isCurrent ? progress.toFixed(3) : 0);
      // Последнюю строку никто не накрывает
      const covered = isStack && i < steps.length - 1 ? Math.min(1, Math.max(0, progress)) : 0;
      steps[i].style.setProperty('--covered', covered.toFixed(3));
    });
  };

  const schedule = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  // Следим за прокруткой, только пока блок на экране
  new IntersectionObserver(([entry]) => {
    const method = entry.isIntersecting ? 'addEventListener' : 'removeEventListener';
    window[method]('scroll', schedule, { passive: true });
    window[method]('resize', schedule);
    schedule();
  }).observe(section);
}
