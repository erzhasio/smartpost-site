/** Общее для анимаций переключения: кривые и проверка «меньше движения» в настройках системы. */
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

export const motionAllowed = () => !REDUCED.matches;

export const EASE_SCAN = 'cubic-bezier(0.65, 0, 0.15, 1)'; // то же, что --ease-scan в tokens.css
export const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)'; // то же, что --ease-out в tokens.css
