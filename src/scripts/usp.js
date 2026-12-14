/**
 * Блок «Ключевые преимущества» (Figma: USP / Sticky scroll).
 * Секция высотой в N экранов, контент прилипает к экрану; прокрутка переключает шаги 1 → N.
 * Клик по метке [0X] прокручивает к нужному шагу. На телефоне (≤900px) шаги идут подряд — скрипт не нужен.
 */
const DESKTOP = window.matchMedia('(min-width: 901px)');

export function initUsp(section) {
  const labels = [...section.querySelectorAll('[data-usp-label]')];
  const steps = [...section.querySelectorAll('[data-usp-step]')];
  const count = steps.length;
  section.style.setProperty('--usp-steps', count);

  let current = -1;

  const setStep = (index) => {
    if (index === current) return;
    current = index;
    labels.forEach((label, i) => {
      label.classList.toggle('is-active', i === index);
      label.toggleAttribute('aria-current', i === index);
    });
    steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
  };

  // Доля пройденного пути внутри секции: 0 — начало, 1 — конец
  const progress = () => {
    const rect = section.getBoundingClientRect();
    const range = section.offsetHeight - window.innerHeight;
    return range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    if (!DESKTOP.matches) return;
    setStep(Math.min(count - 1, Math.floor(progress() * count)));
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  window.addEventListener('resize', update);

  labels.forEach((label, index) => {
    label.addEventListener('click', () => {
      const range = section.offsetHeight - window.innerHeight;
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      // середина отрезка прокрутки, отведённого под шаг
      window.scrollTo({ top: sectionTop + (range * (index + 0.5)) / count, behavior: 'smooth' });
    });
  });

  setStep(0);
  update();
}
