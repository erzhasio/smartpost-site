/**
 * Сфера модулей на общей странице. За основу взят прототип sphere/index.html:
 * частицы, цвета, перспектива и вращение мышью — оттуда. Отличия от прототипа:
 *  - пять осей вместо одной, на каждой свой модуль; модуль — ссылка на его страницу;
 *  - при прокрутке (экран закреплён, см. platform.css) заголовок гаснет, сфера встаёт по центру и растёт,
 *    оставляя воздух по краям;
 *  - вне экрана ничего не считается; при системном «уменьшить движение» сфера стоит на месте.
 */
const TAU = Math.PI * 2;
const PERSPECTIVE = 3.2;
const ORBIT_RADIUS = 1.12; // в радиусах сферы: кольца идут через середину, их края — рядом с краем сферы
const SPIN = 0.096; // рад/с, вращение сферы
const ORBIT_SPEED = 0.16; // рад/с, движение модулей (в прототипе 0,21: с пятью осями спокойнее)
const BASE_RADIUS = 320; // радиус сферы в макете 1920, px
const REST_TILT = -0.25;

// Пять осей: open — насколько раскрыто кольцо, roll — его наклон на экране, start — где на нём стоит модуль (рад).
// Углы подобраны расчётом так, чтобы плашки модулей не наезжали друг на друга: меняя их, проверьте весь оборот.
const AXES_WIDE = [
  { open: 0.37, roll: -0.42, start: 5.64 },
  { open: 0.5, roll: 0.22, start: 0.62 },
  { open: 0.48, roll: 0.42, start: 3.4 },
  { open: 0.5, roll: -0.08, start: 2.67 },
  { open: 0.32, roll: 0.06, start: 6.05 },
];
// Для телефона: плашки занимают больше места, поэтому кольца раскрыты сильнее
const AXES_NARROW = [
  { open: 0.44, roll: 0.4, start: 3.27 },
  { open: 0.34, roll: -0.08, start: 2.78 },
  { open: 0.66, roll: -0.27, start: 1.97 },
  { open: 0.55, roll: -0.4, start: 5.85 },
  { open: 0.43, roll: 0.06, start: 0.33 },
];

// Цвета частиц: синий (верх и справа) → бирюзовый (слева) → оранжевый (низ)
const BLUE = [96, 140, 255];
const TEAL = [80, 210, 190];
const ORANGE = [255, 110, 50];
const HUES = 24;
const ALPHAS = 8;

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smooth = (v) => v * v * (3 - 2 * v);

const FILLS = Array.from({ length: HUES * ALPHAS }, (_, n) => {
  const t = Math.floor(n / ALPHAS) / (HUES - 1);
  const [from, to, k] = t < 0.5 ? [BLUE, TEAL, t * 2] : [TEAL, ORANGE, (t - 0.5) * 2];
  const rgb = from.map((v, i) => Math.round(lerp(v, to[i], k)));
  return `rgb(${rgb.join(' ')} / ${(((n % ALPHAS) + 0.5) / ALPHAS).toFixed(3)})`;
});

/** Точки равномерно по сфере (спираль Фибоначчи + лёгкий разброс) */
function buildParticles(count) {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + Math.random() * 0.9)) / count;
    const ring = Math.sqrt(1 - y * y);
    const angle = i * 2.39996 + Math.random() * 0.08;
    const jitter = 1 + (Math.random() - 0.5) * 0.025;
    return { x: Math.cos(angle) * ring * jitter, y: y * jitter, z: Math.sin(angle) * ring * jitter, seed: Math.random() };
  });
}

/** Точка на кольце с перспективой; x, y — в радиусах сферы */
function ringPoint({ open, roll }, angle) {
  const x = Math.cos(angle) * ORBIT_RADIUS;
  const z = Math.sin(angle) * ORBIT_RADIUS;
  const y = z * Math.sin(open);
  const depth = z * Math.cos(open);
  const scale = PERSPECTIVE / (PERSPECTIVE - depth);
  return {
    x: (x * Math.cos(roll) - y * Math.sin(roll)) * scale,
    y: (x * Math.sin(roll) + y * Math.cos(roll)) * scale,
    depth,
    scale,
  };
}

/** Насколько кольца выступают от центра по горизонтали и вертикали */
function extents(axes) {
  const max = { x: 0, y: 0 };
  axes.forEach((axis) => {
    for (let a = 0; a < TAU; a += 0.1) {
      const point = ringPoint(axis, a);
      max.x = Math.max(max.x, Math.abs(point.x));
      max.y = Math.max(max.y, Math.abs(point.y));
    }
  });
  return max;
}

export function initPlatformSphere(section) {
  const pin = section.querySelector('[data-sphere-pin]');
  const heading = section.querySelector('[data-sphere-heading]');
  const center = section.querySelector('[data-sphere-center]');
  const modules = [...section.querySelectorAll('[data-sphere-module]')];
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const particles = buildParticles(window.innerWidth < 700 ? 5000 : 9000);
  const buckets = FILLS.map(() => []);

  let width, height, rem, headingBottom, axes, reach, pillHalves;
  let turn = 0; // поворот сферы вокруг вертикальной оси
  let tilt = REST_TILT;
  let turnSpeed = SPIN;
  let tiltSpeed = 0;
  let travel = 0.55; // положение модулей на орбитах
  let travelSpeed = ORBIT_SPEED;
  let held = false;
  let drag = null;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let visible = false;
  let frame = 0;
  let last = 0;

  const measure = () => {
    width = pin.clientWidth;
    height = pin.clientHeight;
    rem = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    headingBottom = heading.offsetTop + heading.offsetHeight;
    pillHalves = modules.map((el) => el.offsetWidth / 2);
    axes = width > 768 ? AXES_WIDE : AXES_NARROW;
    reach = extents(axes);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  /** Доля прокрутки закреплённого экрана: 1 — сфера по центру (последние 15% она просто стоит) */
  const progress = () => {
    const range = section.offsetHeight - height;
    return range > 1 ? clamp(-section.getBoundingClientRect().top / range / 0.85) : 0;
  };

  const drawRings = (cx, cy, radius, front) => {
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgb(160 185 255 / ${front ? 0.28 : 0.1})`;
    axes.forEach((axis) => {
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const point = ringPoint(axis, (front ? 0 : Math.PI) + (i / 60) * Math.PI);
        ctx.lineTo(cx + point.x * radius, cy + point.y * radius);
      }
      ctx.stroke();
    });
  };

  const drawParticles = (cx, cy, radius) => {
    const cosTurn = Math.cos(turn);
    const sinTurn = Math.sin(turn);
    const cosTilt = Math.cos(tilt + mouse.sy * 0.4);
    const sinTilt = Math.sin(tilt + mouse.sy * 0.4);
    const inner = 0.06; // яркость середины сферы
    buckets.forEach((bucket) => (bucket.length = 0));

    for (const dot of particles) {
      const x = dot.x * cosTurn + dot.z * sinTurn;
      const z1 = dot.z * cosTurn - dot.x * sinTurn;
      const y = dot.y * cosTilt - z1 * sinTilt;
      const z = dot.y * sinTilt + z1 * cosTilt;
      const scale = PERSPECTIVE / (PERSPECTIVE - z);
      const px = cx + (x + mouse.sx * 0.06) * radius * scale;
      const py = cy + y * radius * scale;
      if (px < -4 || py < -4 || px > width + 4 || py > height + 4) continue;
      const rim = 1 - Math.min(1, Math.abs(z));
      const alpha = (inner + (1 - inner) * rim ** 2.4) * (z < 0 ? 0.45 : 1) * (0.55 + 0.45 * dot.seed);
      const hue = Math.floor(clamp(y * 0.75 - x * 0.45 + 0.55) * (HUES - 1));
      const size = (dot.seed > 0.93 ? 1.9 : 1.15) * scale * rem;
      buckets[hue * ALPHAS + Math.min(ALPHAS - 1, Math.floor(alpha * ALPHAS))].push(px, py, size);
    }

    buckets.forEach((bucket, n) => {
      if (!bucket.length) return;
      ctx.fillStyle = FILLS[n];
      ctx.beginPath();
      for (let i = 0; i < bucket.length; i += 3) ctx.rect(bucket[i], bucket[i + 1], bucket[i + 2], bucket[i + 2]);
      ctx.fill();
    });
  };

  const draw = () => {
    const raw = progress();
    const p = smooth(raw);
    const free = height - headingBottom;
    // Под сферой остаётся воздух: она занимает ~84% места под заголовком и сдвинута к нему
    const startRadius = Math.min(free * 0.4, width * 0.4, BASE_RADIUS * rem);
    // В конце сфера целиком на экране: воздух сверху и снизу ~6% высоты, по бокам — не меньше, чем на старте
    const endRadius = Math.max(startRadius, Math.min(height * 0.42, width * 0.4));
    const radius = lerp(startRadius, endRadius, p);
    const cx = width / 2;
    const startY = headingBottom + free * 0.47;
    const cy = lerp(startY, height / 2, p);
    // Кольца растут вместе со сферой, но не выходят за край экрана
    const ringRadius = Math.min(radius, (width / 2 - 8) / reach.x);

    ctx.clearRect(0, 0, width, height);
    drawRings(cx, cy, ringRadius, false);
    drawParticles(cx, cy, radius);
    drawRings(cx, cy, ringRadius, true);

    modules.forEach((el, i) => {
      const point = ringPoint(axes[i], travel + axes[i].start);
      const near = (point.depth / ORBIT_RADIUS + 1) / 2; // 0 — дальняя точка кольца, 1 — ближняя
      const scale = lerp(0.65, 1, near);
      // На телефоне у края кольца плашка прижимается к краю экрана, а не обрезается
      const room = width / 2 - pillHalves[i] * scale - 6;
      const x = cx + clamp(point.x * ringRadius, -room, room);
      const y = cy + point.y * ringRadius;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      el.style.setProperty('--near', lerp(0.3, 1, clamp(near * 1.6)).toFixed(3));
      el.style.zIndex = point.depth > 0 ? 3 : 1; // логотип в центре — слой 2
    });

    const logo = Math.max(0.6, radius / BASE_RADIUS / rem);
    center.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%) scale(${logo.toFixed(3)})`;
    const fade = clamp(raw / 0.35);
    heading.style.opacity = 1 - fade;
    heading.style.transform = `translateY(${(-60 * fade).toFixed(1)}px)`;
  };

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!drag) {
      turnSpeed += (SPIN - turnSpeed) * Math.min(1, dt * 1.2);
      tiltSpeed *= Math.max(0, 1 - dt * 3.6);
      turn += turnSpeed * dt;
      tilt += tiltSpeed * dt + (REST_TILT - tilt) * dt * 0.6;
    }
    // Под курсором модули останавливаются, чтобы по ссылке было легко попасть
    travelSpeed += ((held ? 0 : ORBIT_SPEED) - travelSpeed) * Math.min(1, dt * 6);
    travel += travelSpeed * dt;
    mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 3);
    mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 3);
    draw();
    frame = requestAnimationFrame(tick);
  };

  const refresh = () => {
    cancelAnimationFrame(frame);
    if (!visible) return;
    if (REDUCED.matches) {
      draw();
    } else {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  // Сферу можно повернуть мышью; пальцем — вбок, вертикальное движение остаётся прокруткой (touch-action: pan-y)
  pin.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target.closest('a, [data-sphere-heading]')) return;
    drag = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    pin.classList.add('is-dragging');
    pin.setPointerCapture(event.pointerId);
  });
  pin.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'mouse') {
      mouse.x = event.clientX / width - 0.5;
      mouse.y = event.clientY / height - 0.5;
    }
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.pointerType === 'mouse' ? event.clientY - drag.y : 0;
    const dt = Math.max(0.008, (event.timeStamp - drag.time) / 1000);
    turn += dx * 0.006;
    tilt = clamp(tilt + dy * 0.006, -1.2, 1.2);
    travel -= dx * 0.004; // модули едут туда же, куда тянут передний край
    turnSpeed = clamp((dx * 0.006) / dt, -3, 3);
    tiltSpeed = clamp((dy * 0.006) / dt, -2, 2);
    drag = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    if (REDUCED.matches) draw();
  });
  const release = () => {
    drag = null;
    pin.classList.remove('is-dragging');
  };
  pin.addEventListener('pointerup', release);
  pin.addEventListener('pointercancel', release);

  modules.forEach((el) => {
    el.addEventListener('mouseenter', () => (held = true));
    el.addEventListener('mouseleave', () => (held = false));
    el.addEventListener('focusin', () => (held = true));
    el.addEventListener('focusout', () => (held = false));
  });

  const layout = () => {
    measure();
    draw();
  };
  layout();
  section.classList.add('is-live');
  new ResizeObserver(layout).observe(pin);
  document.fonts?.ready.then(layout);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(section);
  REDUCED.addEventListener('change', refresh);
}
