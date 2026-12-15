// Live demo of the Cache stats card with made-up sample data (see index.html). Uses demo-kit.js.
// Everything here is fictional: the account name, the numbers, the cache names and their owners.
(() => {
  "use strict";
  const kit = window.demoKit;
  const q = new URLSearchParams(location.search);
  kit.installFetchShim(null);   // the card makes no requests; block any just in case

  let dark = q.get("theme") === "dark" || (q.get("theme") !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  let lang = ["en", "nl", "de", "fr"].includes(q.get("lang")) ? q.get("lang") : "en";

  // ---------- sample history of the total finds (seeded, about one year) ----------
  let seed = 20261215;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const DAY = 86400000;
  const now = Date.now();
  const history = [];
  let finds = 412;
  for (let t = now - 400 * DAY; t < now - DAY; t += DAY) {
    const d = new Date(t);
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    if (rnd() < (weekend ? 0.32 : 0.07)) {
      finds += 1 + Math.floor(rnd() * (weekend ? 5 : 2));
      history.push({ s: String(finds), lu: (t + 15 * 3600000) / 1000 });
    }
  }
  finds += 2;   // two finds today
  history.push({ s: String(finds), lu: (now - 3600000) / 1000 });

  const day = (offset) => new Date(now - offset * DAY).toISOString().slice(0, 10);
  const D = "demo_profile";
  const entities = {}, devices = {}, states = {};
  const add = (id, state, attrs, reg) => {
    states[id] = { entity_id: id, state: String(state), attributes: attrs, last_changed: new Date(now).toISOString(), last_updated: new Date(now).toISOString() };
    entities[id] = { entity_id: id, platform: "geocaching", ...reg };
  };
  devices[D] = { id: D, name: "Geocaching Sample account", name_by_user: null, manufacturer: "Groundspeak, Inc." };
  add("sensor.geocaching_total_finds", finds, { unit_of_measurement: "caches", friendly_name: "Geocaching Total finds" }, { device_id: D, translation_key: "find_count" });
  add("sensor.geocaching_total_hides", 6, { unit_of_measurement: "caches", friendly_name: "Geocaching Total hides" }, { device_id: D, translation_key: "hide_count" });
  add("sensor.geocaching_favorite_points", 23, { unit_of_measurement: "points", friendly_name: "Geocaching Favorite points" }, { device_id: D, translation_key: "favorite_points" });
  add("sensor.geocaching_total_souvenirs", 37, { unit_of_measurement: "souvenirs", friendly_name: "Geocaching Total souvenirs" }, { device_id: D, translation_key: "souvenir_count" });
  add("sensor.geocaching_awarded_favorite_points", 54, { unit_of_measurement: "points", friendly_name: "Geocaching Awarded favorite points" }, { device_id: D, translation_key: "awarded_favorite_points" });
  const caches = [
    ["c1", "The Old Mill Riddle", "Sample Owner A", day(9), 1840, 48],
    ["c2", "Heron Pond Micro", "Sample Owner B", day(40), 900, 7],
    ["c3", "Seven Bolts Bridge", "Sample Owner C", null, 2600, 112],
    ["c4", "Lighthouse Night Cache", "Sample Owner A", null, 365, 19],
  ];
  for (const [id, name, owner, found, hiddenAgo, fav] of caches) {
    devices[id] = { id, name: `Geocache ${name}`, name_by_user: null, manufacturer: owner };
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    add(`sensor.geocache_${slug}_found_date`, found || "unknown", { device_class: "date", friendly_name: `Geocache ${name} Found date` }, { device_id: id, translation_key: "cache_found_date" });
    add(`sensor.geocache_${slug}_favorite_points`, fav, { unit_of_measurement: "points", friendly_name: `Geocache ${name} Favorite points` }, { device_id: id, translation_key: "cache_favorite_points" });
    add(`sensor.geocache_${slug}_hidden_date`, day(hiddenAgo), { device_class: "date", friendly_name: `Geocache ${name} Hidden date` }, { device_id: id, translation_key: "cache_hidden_date" });
  }

  const callWS = async (msg) => {
    if (msg.type === "history/history_during_period") {
      const from = Date.parse(msg.start_time) / 1000;
      const before = history.filter((h) => h.lu < from).pop();
      return { [msg.entity_ids[0]]: [...(before ? [{ s: before.s, lu: from }] : []), ...history.filter((h) => h.lu >= from)] };
    }
    if (msg.type === "recorder/statistics_during_period") return {};
    throw new Error("not in the demo");
  };
  const makeHass = () => ({ states, entities, devices, callWS, language: lang, locale: { language: lang },
    themes: { darkMode: dark }, user: { name: "Demo" }, config: { time_zone: "UTC" } });
  let hass = makeHass();

  const configs = [
    { type: "custom:cache-stats-card", year_goal: 120 },
    { type: "custom:cache-stats-card", year_goal: 120, show_caches: false, show_profile: false, chart_weeks: 26 },
  ];
  const cards = [];
  const applyTheme = () => {
    kit.applyTheme(dark);
    document.getElementById("dark").checked = dark;
    document.querySelector(".dk-logo").src = dark ? "icon-dark.png" : "icon-light.png";
  };
  const push = () => { hass = makeHass(); for (const c of cards) c.hass = hass; };
  const label = (c, i) => `${i + 1}. ${c.show_profile === false ? "goal and chart" : "full card"}`;

  const showEditor = (i) => {
    const { type, ...rest } = configs[i];
    kit.editor(document.getElementById("form"), customElements.get("cache-stats-card"), rest, {
      hass,
      onChange: (c) => {
        configs[i] = { type, ...c };
        try { cards[i].setConfig(configs[i]); cards[i].hass = hass; } catch (e) { console.warn(e); }
        document.getElementById("yaml").textContent = kit.toYaml(configs[i]);
      },
    });
    document.getElementById("yaml").textContent = kit.toYaml(configs[i]);
  };

  const start = () => {
    applyTheme();
    document.getElementById("lang").value = lang;
    const grid = document.getElementById("cards"), pick = document.getElementById("pick");
    configs.forEach((cfg, i) => {
      const el = document.createElement("cache-stats-card");
      el.setConfig(cfg);
      el.hass = hass;
      grid.appendChild(el);
      cards.push(el);
      pick.add(new Option(label(cfg, i), String(i)));
    });
    pick.addEventListener("change", () => showEditor(Number(pick.value)));
    showEditor(0);
    document.getElementById("dark").addEventListener("change", (e) => { dark = e.target.checked; applyTheme(); push(); });
    document.getElementById("lang").addEventListener("change", (e) => { lang = e.target.value; push(); showEditor(Number(pick.value)); });
  };

  const s = document.createElement("script");
  s.src = "cache-stats-card.js";
  s.onload = start;
  document.head.appendChild(s);
})();
