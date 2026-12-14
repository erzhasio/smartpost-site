import './styles/main.css';

import { initHeader } from './scripts/header.js';
import { initTabs } from './scripts/tabs.js';
import { initRuler } from './scripts/ruler.js';
import { initRequestForm } from './scripts/request-form.js';
import { initCertStack } from './scripts/cert-stack.js';
import { initAccordionHover } from './scripts/accordion-hover.js';
import { initUsp } from './scripts/usp.js';
import { initDrawers } from './scripts/drawer.js';
import { initAsciiScramble } from './scripts/ascii-scramble.js';
import { initCapabilities } from './scripts/capabilities.js';
import { initTechDrawers } from './scripts/tech-drawer.js';

initHeader();
document.querySelectorAll('[data-ascii-scramble]').forEach(initAsciiScramble);
document.querySelectorAll('[data-tabs]').forEach(initTabs);
document.querySelectorAll('[data-cert-stack]').forEach(initCertStack);
document.querySelectorAll('.module-card .accordion').forEach(initAccordionHover);

// Страницы модулей
document.querySelectorAll('[data-usp]').forEach(initUsp);

// Страницы продуктов
document.querySelectorAll('[data-capabilities]').forEach(initCapabilities);

// Интеграция и управление
initTechDrawers();

initDrawers();
document.querySelectorAll('[data-ruler]').forEach(initRuler);
document.querySelectorAll('[data-request-form]').forEach(initRequestForm);
