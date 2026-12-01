import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const script = readFileSync(new URL('../dist/theme.js', import.meta.url), 'utf8');

function visit(instant, zone) {
  const previousZone = process.env.TZ;
  process.env.TZ = zone;
  try {
    let now = instant, reads = 0, ready = false, connect;
    const root = {dataset: {}};
    const attributes = {};
    const handlers = {};
    const button = {
      hidden: true,
      setAttribute: (key, value) => { attributes[key] = value; },
      addEventListener: (event, handler) => { handlers[event] = handler; },
    };
    runInNewContext(script, {
      Date: class extends Date {
        constructor() { super(now); reads++; }
      },
      document: {
        documentElement: root,
        readyState: 'loading',
        querySelector: selector => selector === '.theme-toggle' ? (ready ? button : null) : null,
        addEventListener: (event, handler) => { assert.equal(event, 'DOMContentLoaded'); connect = handler; },
      },
    });
    const initial = root.dataset.theme;
    // Cross a day/night boundary before the button connects: do not recalculate.
    now = new Date(instant).getTime() + 12 * 60 * 60 * 1000;
    ready = true;
    connect();
    assert.equal(root.dataset.theme, initial);
    assert.equal(reads, 1, 'Sample the local clock only once per visit');
    assert.equal(button.hidden, false);
    handlers.click();
    assert.equal(root.dataset.theme, initial === 'dark' ? 'light' : 'dark');
    assert.equal(attributes['aria-pressed'], String(root.dataset.theme === 'dark'));
    handlers.click();
    assert.equal(root.dataset.theme, initial);
    assert.equal(reads, 1, 'Manual toggles must not resample the clock');
    return initial;
  } finally {
    if (previousZone === undefined) delete process.env.TZ;
    else process.env.TZ = previousZone;
  }
}

for (const [time, expected] of [['00:00:00', 'dark'], ['06:59:59', 'dark'], ['07:00:00', 'light'], ['18:59:59', 'light'], ['19:00:00', 'dark'], ['23:59:59', 'dark']]) {
  assert.equal(visit(`2026-12-01T${time}+08:00`, 'Asia/Singapore'), expected);
}
const instant = '2026-12-01T04:30:00Z';
assert.equal(visit(instant, 'Asia/Singapore'), 'light');
assert.equal(visit(instant, 'America/New_York'), 'dark');
assert.equal(visit(instant, 'Europe/London'), 'dark');
console.log('Verified local-time theme boundaries, visitor timezones, one-time initialization, and manual toggles.');
