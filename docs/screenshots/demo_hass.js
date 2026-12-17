// Demo layer for the Cache stats card in a THROWAWAY test Home Assistant: the core Geocaching integration needs an
// account, so the card gets made-up sample entities, devices and history on top of the real hass object.
// Everything is fictional (account, numbers, cache names, owners); same data as demo/demo.js.
(() => {
  let seed = 20261215;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const DAY = 86400000, now = Date.now(), history = [];
  let finds = 412;
  for (let t = now - 400 * DAY; t < now - DAY; t += DAY) {
    const d = new Date(t), weekend = d.getDay() === 0 || d.getDay() === 6;
    if (rnd() < (weekend ? 0.32 : 0.07)) {
      finds += 1 + Math.floor(rnd() * (weekend ? 5 : 2));
      history.push({ s: String(finds), lu: (t + 15 * 3600000) / 1000 });
    }
  }
  finds += 2;
  history.push({ s: String(finds), lu: (now - 3600000) / 1000 });
  const day = (o) => new Date(now - o * DAY).toISOString().slice(0, 10);
  const D = "demo_profile", entities = {}, devices = {}, states = {};
  const add = (id, state, attrs, reg) => {
    states[id] = { entity_id: id, state: String(state), attributes: attrs, context: { id: "demo" },
      last_changed: new Date(now).toISOString(), last_updated: new Date(now).toISOString() };
    entities[id] = { entity_id: id, platform: "geocaching", ...reg };
  };
  devices[D] = { id: D, name: "Geocaching Sample account", name_by_user: null, manufacturer: "Groundspeak, Inc." };
  add("sensor.geocaching_total_finds", finds, { unit_of_measurement: "caches", friendly_name: "Geocaching Total finds" }, { device_id: D, translation_key: "find_count" });
  add("sensor.geocaching_total_hides", 6, { unit_of_measurement: "caches", friendly_name: "Geocaching Total hides" }, { device_id: D, translation_key: "hide_count" });
  add("sensor.geocaching_favorite_points", 23, { unit_of_measurement: "points", friendly_name: "Geocaching Favorite points" }, { device_id: D, translation_key: "favorite_points" });
  add("sensor.geocaching_total_souvenirs", 37, { unit_of_measurement: "souvenirs", friendly_name: "Geocaching Total souvenirs" }, { device_id: D, translation_key: "souvenir_count" });
  add("sensor.geocaching_awarded_favorite_points", 54, { unit_of_measurement: "points", friendly_name: "Geocaching Awarded favorite points" }, { device_id: D, translation_key: "awarded_favorite_points" });
  for (const [id, name, owner, found, hiddenAgo, fav] of [
    ["c1", "The Old Mill Riddle", "Sample Owner A", day(9), 1840, 48],
    ["c2", "Heron Pond Micro", "Sample Owner B", day(40), 900, 7],
    ["c3", "Seven Bolts Bridge", "Sample Owner C", null, 2600, 112],
    ["c4", "Lighthouse Night Cache", "Sample Owner A", null, 365, 19],
  ]) {
    devices[id] = { id, name: `Geocache ${name}`, name_by_user: null, manufacturer: owner };
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    add(`sensor.geocache_${slug}_found_date`, found || "unknown", { device_class: "date", friendly_name: `Geocache ${name} Found date` }, { device_id: id, translation_key: "cache_found_date" });
    add(`sensor.geocache_${slug}_favorite_points`, fav, { unit_of_measurement: "points", friendly_name: `Geocache ${name} Favorite points` }, { device_id: id, translation_key: "cache_favorite_points" });
    add(`sensor.geocache_${slug}_hidden_date`, day(hiddenAgo), { device_class: "date", friendly_name: `Geocache ${name} Hidden date` }, { device_id: id, translation_key: "cache_hidden_date" });
  }
  const cache = new WeakMap();
  const wrap = (h) => {
    if (!h) return h;
    if (cache.has(h)) return cache.get(h);
    const callWS = async (msg) => {
      if (msg.type === "history/history_during_period" && states[msg.entity_ids && msg.entity_ids[0]]) {
        const from = Date.parse(msg.start_time) / 1000;
        const before = history.filter((x) => x.lu < from).pop();
        return { [msg.entity_ids[0]]: [...(before ? [{ s: before.s, lu: from }] : []), ...history.filter((x) => x.lu >= from)] };
      }
      if (msg.type === "recorder/statistics_during_period" && (msg.statistic_ids || []).some((i) => states[i])) return {};
      return h.callWS(msg);
    };
    const w = { ...h, states: { ...h.states, ...states }, entities: { ...h.entities, ...entities }, devices: { ...h.devices, ...devices }, callWS };
    cache.set(h, w);
    return w;
  };
  customElements.whenDefined("cache-stats-card").then(() => {
    const C = customElements.get("cache-stats-card");
    const d = Object.getOwnPropertyDescriptor(C.prototype, "hass");
    Object.defineProperty(C.prototype, "hass", { configurable: true, get: d.get, set(h) { d.set.call(this, wrap(h)); } });
  });
})();
