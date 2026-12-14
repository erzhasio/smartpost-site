/**
 * ASCII-логотип в подвале: символы под курсором перемешиваются
 * и через мгновение возвращаются к исходным.
 *
 * SVG из макета — сетка <text> с шагом CELL по обеим осям (x = col·CELL + CELL/2).
 * Буквы меняются на буквы, знаки — на знаки, чтобы не ломался рисунок.
 */
const CELL = 10;

const LETTERS = 'QYUJdZLwOm0xXCz';
const MARKS = '.~\'`;:^_,-[]/*|?=';

const RADIUS = 4; // радиус вокруг курсора, в символах
const HOLD = 450; // сколько мс символ мерцает после ухода курсора
const TICK = 60; // как часто меняется символ, мс

const random = (chars) => chars[Math.floor(Math.random() * chars.length)];
const key = (col, row) => `${col}:${row}`;

export function initAsciiScramble(svg) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cells = new Map();
  for (const node of svg.querySelectorAll('text')) {
    const base = node.textContent;
    const col = Math.floor(Number(node.getAttribute('x')) / CELL);
    const row = Math.floor(Number(node.getAttribute('y')) / CELL);
    const chars = /[a-z0-9]/i.test(base) ? LETTERS : MARKS;
    cells.set(key(col, row), { node, base, chars, until: 0, next: 0 });
  }

  const active = new Set();
  let frame = 0;

  const loop = (now) => {
    for (const cell of active) {
      if (now > cell.until) {
        cell.node.textContent = cell.base;
        active.delete(cell);
      } else if (now >= cell.next) {
        cell.node.textContent = random(cell.chars);
        cell.next = now + TICK + Math.random() * TICK;
      }
    }
    frame = active.size ? requestAnimationFrame(loop) : 0;
  };

  svg.addEventListener('pointermove', (event) => {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const col = Math.floor(point.x / CELL);
    const row = Math.floor(point.y / CELL);
    const now = performance.now();

    for (let r = row - RADIUS; r <= row + RADIUS; r += 1) {
      for (let c = col - RADIUS; c <= col + RADIUS; c += 1) {
        if ((r - row) ** 2 + (c - col) ** 2 > RADIUS ** 2) continue;
        const cell = cells.get(key(c, r));
        if (!cell) continue;
        // Разное время у соседних символов — затухание выглядит живым, а не одной волной
        cell.until = now + HOLD * (0.5 + Math.random());
        active.add(cell);
      }
    }

    if (!frame) frame = requestAnimationFrame(loop);
  });
}
