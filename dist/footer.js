(() => {
  // Shared rail: icons roam freely, leap over neighbours, and turn at the edges.
  const dock = document.querySelector('.dock');
  if (!dock) return;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const items = [...dock.querySelectorAll('.dock-item')].map((link, index) => ({
    link, glyph: link.querySelector('svg'), index, x: 0, y: 0,
    direction: index % 2 ? -1 : 1, speed: 22 + index * 3,
    hovered: false, focused: false, hop: null, nextHop: 2.5 + index * .8,
    readyAt: 0, lastLeap: -index,
  }));
  if (!items.length) return;
  const itemWidth = 42;
  const isHeld = item => item.hovered || item.focused;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let width = 0, frame = 0, lastTime = null, clock = 0, inView = false, leap = null;
  const bounds = () => ({left: 5, right: Math.max(5, width - itemWidth - 5)});

  function render() {
    for (const item of items) {
      // A crossing jump carries its hit target with it; hovering pauses the flight.
      const crossing = item === leap?.jumper;
      item.link.style.transform = `translate3d(${item.x.toFixed(2)}px, ${crossing ? item.y.toFixed(2) : 0}px, 0)`;
      const tilt = isHeld(item) ? 0 : item.direction * Math.min(5, -item.y * .09);
      item.glyph.style.transform = `translateY(${crossing ? 0 : item.y.toFixed(2)}px) rotate(${tilt.toFixed(2)}deg)`;
      item.link.style.zIndex = item === leap?.jumper ? '3' : '2';
      dock.style.setProperty(`--dock-light-${item.index}`, `${(item.x + itemWidth / 2).toFixed(2)}px`);
    }
  }
  function resize() {
    width = dock.clientWidth;
    leap = null;
    // Preserve the current visual order when the viewport changes.
    const sorted = [...items].sort((a, b) => a.x - b.x || a.index - b.index);
    const {left, right} = bounds();
    sorted.forEach((item, rank) => {
      item.x = clamp(width * (rank + .5) / items.length - itemWidth / 2, left, right);
      item.y = 0;
      item.hop = null;
      item.readyAt = clock + .4;
    });
    if (!motionPreference.matches) render();
  }
  function smallHop(item) {
    if (motionPreference.matches || item === leap?.jumper || item === leap?.obstacle) return;
    item.hop = {elapsed: 0, duration: .55, height: 17};
    item.nextHop = clock + 3 + Math.random() * 3;
  }
  function beginLeap(a, b) {
    if (leap || clock < a.readyAt || clock < b.readyAt) return false;
    const candidates = [a, b].sort((first, second) => first.lastLeap - second.lastLeap);
    const {left, right} = bounds();
    for (const jumper of candidates) {
      if (isHeld(jumper)) continue;
      const obstacle = jumper === a ? b : a;
      const direction = Math.sign(obstacle.x - jumper.x) || jumper.direction;
      const target = obstacle.x + direction * 52;
      if (target < left || target > right) continue;
      jumper.hop = null;
      obstacle.hop = null;
      obstacle.y = 0;
      leap = {jumper, obstacle, start: jumper.x, target, direction,
        elapsed: 0, duration: .82, height: 49};
      jumper.lastLeap = clock;
      return true;
    }
    return false;
  }
  function step(delta) {
    clock += delta;
    const {left, right} = bounds();
    for (const item of items) {
      if (item === leap?.jumper || item === leap?.obstacle) continue;
      if (!isHeld(item)) {
        item.x += item.direction * item.speed * delta;
        if (item.x <= left) { item.x = left; item.direction = 1; }
        if (item.x >= right) { item.x = right; item.direction = -1; }
      }
      if (!item.hop && clock >= item.nextHop && !isHeld(item)) smallHop(item);
      if (item.hop) {
        item.hop.elapsed += delta;
        const t = Math.min(1, item.hop.elapsed / item.hop.duration);
        item.y = -4 * item.hop.height * t * (1 - t);
        if (t === 1) { item.hop = null; item.y = 0; }
      }
    }
    if (leap) {
      const flight = leap;
      if (!isHeld(flight.jumper)) flight.elapsed += delta;
      const t = Math.min(1, flight.elapsed / flight.duration);
      flight.jumper.x = flight.start + (flight.target - flight.start) * t;
      flight.jumper.y = -4 * flight.height * t * (1 - t);
      if (t === 1) {
        flight.jumper.y = 0;
        flight.jumper.direction = flight.direction;
        flight.obstacle.direction = -flight.direction;
        for (const item of [flight.jumper, flight.obstacle]) {
          item.readyAt = clock + .75;
          item.nextHop = clock + 3 + Math.random() * 3;
        }
        leap = null;
      }
    }
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i], b = items[j];
        if (a === leap?.jumper || b === leap?.jumper) continue;
        const distance = Math.abs(a.x - b.x);
        const velocityX = item => isHeld(item) || item === leap?.obstacle ? 0 : item.direction * item.speed;
        const closing = (a.x - b.x) * (velocityX(a) - velocityX(b)) < 0;
        if (distance < 66 && closing && beginLeap(a, b)) continue;
        // Other pairs yield while one pair is jumping; they never pile up.
        if (distance < 43 && closing) {
          const direction = a.x < b.x ? -1 : 1;
          a.direction = direction;
          b.direction = -direction;
        }
      }
    }
  }
  function animate(time) {
    frame = 0;
    if (!inView || document.hidden || motionPreference.matches) return;
    const delta = lastTime === null ? 1 / 60 : Math.min(.04, (time - lastTime) / 1000);
    lastTime = time;
    step(delta);
    render();
    frame = requestAnimationFrame(animate);
  }
  function syncMotion() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (motionPreference.matches) {
      dock.classList.remove('is-animated');
      for (const item of items) {
        item.link.style.removeProperty('transform');
        item.link.style.removeProperty('z-index');
        item.glyph.style.removeProperty('transform');
        dock.style.removeProperty(`--dock-light-${item.index}`);
      }
      return;
    }
    dock.classList.add('is-animated');
    if (inView && !document.hidden) { lastTime = null; frame = requestAnimationFrame(animate); }
  }
  for (const item of items) {
    item.link.addEventListener('pointerenter', () => { item.hovered = true; smallHop(item); });
    item.link.addEventListener('pointerleave', () => { item.hovered = false; });
    item.link.addEventListener('focus', () => { item.focused = true; smallHop(item); });
    item.link.addEventListener('blur', () => { item.focused = false; });
  }
  new ResizeObserver(resize).observe(dock);
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncMotion(); }).observe(dock);
  document.addEventListener('visibilitychange', syncMotion);
  motionPreference.addEventListener('change', () => { resize(); syncMotion(); });
  resize();
  syncMotion();
})();
