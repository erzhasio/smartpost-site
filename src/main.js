import './styles/main.css';

import { initHeader } from './scripts/header.js';
import { initHeroVideo } from './scripts/hero-video.js';
import { initTabs } from './scripts/tabs.js';
import { initRuler } from './scripts/ruler.js';
import { initProjectsMap } from './scripts/projects-map.js';
import { initRequestForm } from './scripts/request-form.js';
import { initCertStack } from './scripts/cert-stack.js';
import { initUsp } from './scripts/usp.js';
import { initPlatformSphere } from './scripts/platform-sphere.js';
import { initPlatformSteps } from './scripts/platform-steps.js';
import { initDrawers } from './scripts/drawer.js';
import { initAsciiScramble } from './scripts/ascii-scramble.js';
import { initCapabilities } from './scripts/capabilities.js';
import { initTechDrawers } from './scripts/tech-drawer.js';
import { initIntegrationSwitch } from './scripts/integration-switch.js';
import { initModulesSwitch } from './scripts/modules-switch.js';
import { initScanCard } from './scripts/scan-card.js';

initHeader();
document.querySelectorAll('[data-ascii-scramble]').forEach(initAsciiScramble);
document.querySelectorAll('[data-hero-video]').forEach(initHeroVideo);
document.querySelectorAll('[data-tabs]').forEach(initTabs);
document.querySelectorAll('[data-cert-stack]').forEach(initCertStack);

// Страницы модулей
document.querySelectorAll('[data-usp]').forEach(initUsp);

// Общая страница модулей
document.querySelectorAll('[data-platform-sphere]').forEach(initPlatformSphere);
document.querySelectorAll('[data-platform-steps]').forEach(initPlatformSteps);

// Страницы продуктов
document.querySelectorAll('[data-capabilities]').forEach(initCapabilities);

// Интеграция: переключение на главной, окна технологий на странице
document.querySelectorAll('.integration__block').forEach(initIntegrationSwitch);
initTechDrawers();

// Плавная смена модулей на главной
document.querySelectorAll('.modules__tabs').forEach(initModulesSwitch);

// Карточки со «сканированием» при наведении
document.querySelectorAll('.scan-card').forEach(initScanCard);

initDrawers();
document.querySelectorAll('[data-projects-map]').forEach(initProjectsMap);
document.querySelectorAll('[data-ruler]').forEach(initRuler);
document.querySelectorAll('[data-request-form]').forEach(initRequestForm);
