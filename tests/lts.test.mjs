// Long-term statistics: the card reads max (measurement) or state (total_increasing) per day (hacs/default#16941 review).
import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
const code = fs.readFileSync(new URL("../src/cache-stats-card.js", import.meta.url), "utf8");
const defs = {};
globalThis.HTMLElement = class { attachShadow() { return { innerHTML: "", querySelector() { return null; }, querySelectorAll() { return []; } }; } };
globalThis.customElements = { define(n, c) { defs[n] = c; }, get(n) { return defs[n]; } };
globalThis.window = globalThis; window.customCards = [];
globalThis.document = { documentElement: { lang: "en" }, createElement() { return {}; } };
new Function(code)();
const Card = defs["cache-stats-card"];
for (const [name, rows] of [["total_increasing", [{ end: Date.now() - 86400000, state: 70, sum: 5 }]], ["measurement", [{ end: Date.now() - 86400000, max: 70 }]]]) {
  test(name, async () => {
    const c = Object.create(Card.prototype);
    c._config = { chart_weeks: 4 }; c._update = () => {};
    let asked;
    c._hass = { language: "en", locale: { language: "en" }, config: {}, callWS: async (m) => {
      if (m.type === "recorder/statistics_during_period") { asked = m.types; return { "sensor.x": rows }; }
      return {}; } };
    await c._loadHistory("sensor.x");
    assert.deepEqual(asked, ["max", "state"]);
    assert.equal(c._points.length, 1);
    assert.equal(c._points[0][1], 70);
  });
}
