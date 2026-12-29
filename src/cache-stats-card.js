/*
 * Cache stats card — dashboard card for the Geocaching integration of Home Assistant
 * (https://www.home-assistant.io/integrations/geocaching).
 * Shows the profile, a yearly goal ring, the next milestone, finds per period and per week,
 * and the tracked caches, from the sensors that the integration already provides.
 * It makes no network requests of its own: it only reads Home Assistant states, and the
 * history or long-term statistics of the total finds sensor through Home Assistant.
 * Not affiliated with or endorsed by Geocaching HQ. MIT licence. No third-party code.
 */
(() => {
  const CSC_VERSION = "0.3.3";
  const TAG = "cache-stats-card";
  if (customElements.get(TAG)) return;

  const PROFILE = ["find_count", "hide_count", "souvenir_count", "favorite_points", "awarded_favorite_points"];
  const MILESTONES = [1, 10, 25, 50, 75, 100, 150, 200, 250, 300, 400, 500, 600, 700, 800, 900, 1000, 1250, 1500, 2000,
    2500, 3000, 4000, 5000, 6000, 7500, 10000, 12500, 15000, 20000, 25000, 30000, 40000, 50000, 75000, 100000];
  const DAY = 86400000;

  const I18N = {
    en: {
      name: "Cache stats",
      description: "Profile, yearly goal, milestones, finds per period and tracked caches from the Home Assistant Geocaching integration.",
      finds_one: "{n} find", finds_other: "{n} finds",
      finds: "Finds", hides: "Hides", souvenirs: "Souvenirs", favorite_points: "Favorite points", awarded: "Favorites received", awarded_title: "Favorite points that others gave to your caches",
      year_goal: "Goal {y}", of_goal: "of {g}", ahead_one: "{n} find ahead of schedule", ahead_other: "{n} finds ahead of schedule",
      behind_one: "{n} find behind schedule", behind_other: "{n} finds behind schedule", on_track: "Right on schedule",
      goal_reached: "Goal reached", no_goal: "Set a yearly goal in the card options.",
      milestone: "Next milestone", to_go_one: "{n} to go", to_go_other: "{n} to go",
      today: "Today", week: "This week", month: "This month", year: "This year",
      per_week: "Finds per week", week_of: "Week of {d}", since: "* Counted from {d}, when the history in Home Assistant starts.",
      goal_since: "Counted from {d}", no_finds_since: "No finds since {d}.",
      no_history: "No history of the total finds yet.", loading: "Loading history…",
      no_finds_weeks_one: "No finds in the last week.", no_finds_weeks_other: "No finds in the last {n} weeks.",
      caches: "Tracked caches", found_on: "Found {d}", not_found: "Not found yet", hidden_on: "hidden {d}", by: "by {o}",
      no_caches: "No tracked caches. Add one in the Geocaching integration with “Add tracked cache”.",
      fav_one: "{n} favorite point", fav_other: "{n} favorite points",
      no_integration: "No Geocaching sensors found. Set up the Geocaching integration first, or choose the Total finds sensor in the card options.",
      not_found_entity: "Entity not found: {e}", unavailable: "unavailable",
      f_entity: "Total finds sensor", f_name: "Name", f_icon: "Icon", f_year_goal: "Yearly goal (finds)", f_year_goal_entity: "Yearly goal from an entity",
      f_show_profile: "Show profile", f_show_goal: "Show yearly goal", f_show_milestone: "Show next milestone",
      f_show_periods: "Show finds per period", f_show_chart: "Show finds per week", f_show_caches: "Show tracked caches",
      f_chart_weeks: "Weeks in the chart", f_max_caches: "Maximum caches", f_periods: "Period sensors (optional)",
      f_finds_today_entity: "Finds today", f_finds_week_entity: "Finds this week", f_finds_month_entity: "Finds this month",
      f_finds_year_entity: "Finds this year", f_history_entity: "Sensor with long-term statistics of the total finds",
      f_entities: "Profile sensors (optional)", f_hide_count: "Total hides", f_souvenir_count: "Total souvenirs",
      f_favorite_points: "Favorite points", f_awarded_favorite_points: "Favorite points received", f_language: "Language",
      auto: "Automatic",
      err_config: "Invalid configuration.", err_entity: "{k} must be an entity ID, for example sensor.total_finds.",
      err_number: "{k} must be a number of 0 or more.",
    },
    nl: {
      name: "Cachestatistiek",
      description: "Profiel, jaardoel, mijlpalen, vondsten per periode en gevolgde caches uit de Geocaching-integratie van Home Assistant.",
      finds_one: "{n} vondst", finds_other: "{n} vondsten",
      finds: "Vondsten", hides: "Verstopplekken", souvenirs: "Souvenirs", favorite_points: "Favorietenpunten", awarded: "Ontvangen favorieten", awarded_title: "Favorietenpunten die anderen aan jouw caches gaven",
      year_goal: "Doel {y}", of_goal: "van {g}", ahead_one: "{n} vondst voor op schema", ahead_other: "{n} vondsten voor op schema",
      behind_one: "{n} vondst achter op schema", behind_other: "{n} vondsten achter op schema", on_track: "Precies op schema",
      goal_reached: "Doel gehaald", no_goal: "Stel een jaardoel in bij de kaartopties.",
      milestone: "Volgende mijlpaal", to_go_one: "nog {n}", to_go_other: "nog {n}",
      today: "Vandaag", week: "Deze week", month: "Deze maand", year: "Dit jaar",
      per_week: "Vondsten per week", week_of: "Week van {d}", since: "* Telt vanaf {d}, het begin van de geschiedenis in Home Assistant.",
      goal_since: "Telt vanaf {d}", no_finds_since: "Nog geen vondsten sinds {d}.",
      no_history: "Nog geen geschiedenis van het totaal aantal vondsten.", loading: "Geschiedenis laden…",
      no_finds_weeks_one: "Geen vondsten in de afgelopen week.", no_finds_weeks_other: "Geen vondsten in de afgelopen {n} weken.",
      caches: "Gevolgde caches", found_on: "Gevonden {d}", not_found: "Nog niet gevonden", hidden_on: "verstopt {d}", by: "door {o}",
      no_caches: "Geen gevolgde caches. Voeg er een toe in de Geocaching-integratie met “Gevolgde cache toevoegen”.",
      fav_one: "{n} favorietenpunt", fav_other: "{n} favorietenpunten",
      no_integration: "Geen Geocaching-sensoren gevonden. Stel eerst de Geocaching-integratie in, of kies de sensor Totaal aantal vondsten bij de kaartopties.",
      not_found_entity: "Entiteit niet gevonden: {e}", unavailable: "niet beschikbaar",
      f_entity: "Sensor totaal aantal vondsten", f_name: "Naam", f_icon: "Icoon", f_year_goal: "Jaardoel (vondsten)", f_year_goal_entity: "Jaardoel uit een entiteit",
      f_show_profile: "Profiel tonen", f_show_goal: "Jaardoel tonen", f_show_milestone: "Volgende mijlpaal tonen",
      f_show_periods: "Vondsten per periode tonen", f_show_chart: "Vondsten per week tonen", f_show_caches: "Gevolgde caches tonen",
      f_chart_weeks: "Weken in de grafiek", f_max_caches: "Maximaal aantal caches", f_periods: "Periodesensoren (optioneel)",
      f_finds_today_entity: "Vondsten vandaag", f_finds_week_entity: "Vondsten deze week", f_finds_month_entity: "Vondsten deze maand",
      f_finds_year_entity: "Vondsten dit jaar", f_history_entity: "Sensor met langetermijnstatistiek van het totaal aantal vondsten",
      f_entities: "Profielsensoren (optioneel)", f_hide_count: "Totaal aantal verstopplekken", f_souvenir_count: "Totaal aantal souvenirs",
      f_favorite_points: "Favorietenpunten", f_awarded_favorite_points: "Ontvangen favorietenpunten", f_language: "Taal",
      auto: "Automatisch",
      err_config: "Ongeldige configuratie.", err_entity: "{k} moet een entiteit-ID zijn, bijvoorbeeld sensor.total_finds.",
      err_number: "{k} moet een getal van 0 of meer zijn.",
    },
    de: {
      name: "Cache-Statistik",
      description: "Profil, Jahresziel, Meilensteine, Funde pro Zeitraum und verfolgte Caches aus der Geocaching-Integration von Home Assistant.",
      finds_one: "{n} Fund", finds_other: "{n} Funde",
      finds: "Funde", hides: "Verstecke", souvenirs: "Souvenirs", favorite_points: "Lieblingspunkte", awarded: "Erhaltene Favoriten", awarded_title: "Lieblingspunkte, die andere für deine Caches vergeben haben",
      year_goal: "Ziel {y}", of_goal: "von {g}", ahead_one: "{n} Fund vor dem Plan", ahead_other: "{n} Funde vor dem Plan",
      behind_one: "{n} Fund hinter dem Plan", behind_other: "{n} Funde hinter dem Plan", on_track: "Genau im Plan",
      goal_reached: "Ziel erreicht", no_goal: "Lege in den Kartenoptionen ein Jahresziel fest.",
      milestone: "Nächster Meilenstein", to_go_one: "noch {n}", to_go_other: "noch {n}",
      today: "Heute", week: "Diese Woche", month: "Dieser Monat", year: "Dieses Jahr",
      per_week: "Funde pro Woche", week_of: "Woche vom {d}", since: "* Gezählt ab {d}, dem Beginn des Verlaufs in Home Assistant.",
      goal_since: "Gezählt ab {d}", no_finds_since: "Keine Funde seit {d}.",
      no_history: "Noch kein Verlauf der Funde gesamt.", loading: "Verlauf wird geladen…",
      no_finds_weeks_one: "Keine Funde in der letzten Woche.", no_finds_weeks_other: "Keine Funde in den letzten {n} Wochen.",
      caches: "Verfolgte Caches", found_on: "Gefunden am {d}", not_found: "Noch nicht gefunden", hidden_on: "versteckt am {d}", by: "von {o}",
      no_caches: "Keine verfolgten Caches. Füge in der Geocaching-Integration einen mit „Verfolgten Cache hinzufügen“ hinzu.",
      fav_one: "{n} Lieblingspunkt", fav_other: "{n} Lieblingspunkte",
      no_integration: "Keine Geocaching-Sensoren gefunden. Richte zuerst die Geocaching-Integration ein oder wähle in den Kartenoptionen den Sensor Funde gesamt.",
      not_found_entity: "Entität nicht gefunden: {e}", unavailable: "nicht verfügbar",
      f_entity: "Sensor Funde gesamt", f_name: "Name", f_icon: "Symbol", f_year_goal: "Jahresziel (Funde)", f_year_goal_entity: "Jahresziel aus einer Entität",
      f_show_profile: "Profil anzeigen", f_show_goal: "Jahresziel anzeigen", f_show_milestone: "Nächsten Meilenstein anzeigen",
      f_show_periods: "Funde pro Zeitraum anzeigen", f_show_chart: "Funde pro Woche anzeigen", f_show_caches: "Verfolgte Caches anzeigen",
      f_chart_weeks: "Wochen im Diagramm", f_max_caches: "Maximale Anzahl Caches", f_periods: "Zeitraum-Sensoren (optional)",
      f_finds_today_entity: "Funde heute", f_finds_week_entity: "Funde diese Woche", f_finds_month_entity: "Funde diesen Monat",
      f_finds_year_entity: "Funde dieses Jahr", f_history_entity: "Sensor mit Langzeitstatistik der Funde gesamt",
      f_entities: "Profil-Sensoren (optional)", f_hide_count: "Verstecke gesamt", f_souvenir_count: "Souvenirs insgesamt",
      f_favorite_points: "Lieblingspunkte", f_awarded_favorite_points: "Erhaltene Lieblingspunkte", f_language: "Sprache",
      auto: "Automatisch",
      err_config: "Ungültige Konfiguration.", err_entity: "{k} muss eine Entitäts-ID sein, zum Beispiel sensor.total_finds.",
      err_number: "{k} muss eine Zahl von 0 oder mehr sein.",
    },
    fr: {
      name: "Statistiques de caches",
      description: "Profil, objectif annuel, paliers, découvertes par période et caches suivies depuis l’intégration Geocaching de Home Assistant.",
      finds_one: "{n} découverte", finds_other: "{n} découvertes",
      finds: "Découvertes", hides: "Caches placées", souvenirs: "Souvenirs", favorite_points: "Points favoris", awarded: "Favoris reçus", awarded_title: "Points favoris que d’autres ont donnés à vos caches",
      year_goal: "Objectif {y}", of_goal: "sur {g}", ahead_one: "{n} découverte d’avance", ahead_other: "{n} découvertes d’avance",
      behind_one: "{n} découverte de retard", behind_other: "{n} découvertes de retard", on_track: "Pile dans les temps",
      goal_reached: "Objectif atteint", no_goal: "Définissez un objectif annuel dans les options de la carte.",
      milestone: "Prochain palier", to_go_one: "encore {n}", to_go_other: "encore {n}",
      today: "Aujourd’hui", week: "Cette semaine", month: "Ce mois-ci", year: "Cette année",
      per_week: "Découvertes par semaine", week_of: "Semaine du {d}", since: "* Compté depuis le {d}, début de l’historique dans Home Assistant.",
      goal_since: "Compté depuis le {d}", no_finds_since: "Aucune découverte depuis le {d}.",
      no_history: "Pas encore d’historique du total des découvertes.", loading: "Chargement de l’historique…",
      no_finds_weeks_one: "Aucune découverte la semaine dernière.", no_finds_weeks_other: "Aucune découverte ces {n} dernières semaines.",
      caches: "Caches suivies", found_on: "Trouvée le {d}", not_found: "Pas encore trouvée", hidden_on: "placée le {d}", by: "par {o}",
      no_caches: "Aucune cache suivie. Ajoutez-en une dans l’intégration Geocaching avec « Ajouter une cache suivie ».",
      fav_one: "{n} point favori", fav_other: "{n} points favoris",
      no_integration: "Aucun capteur Geocaching trouvé. Configurez d’abord l’intégration Geocaching, ou choisissez le capteur Total des découvertes dans les options de la carte.",
      not_found_entity: "Entité introuvable : {e}", unavailable: "indisponible",
      f_entity: "Capteur total des découvertes", f_name: "Nom", f_icon: "Icône", f_year_goal: "Objectif annuel (découvertes)", f_year_goal_entity: "Objectif annuel depuis une entité",
      f_show_profile: "Afficher le profil", f_show_goal: "Afficher l’objectif annuel", f_show_milestone: "Afficher le prochain palier",
      f_show_periods: "Afficher les découvertes par période", f_show_chart: "Afficher les découvertes par semaine", f_show_caches: "Afficher les caches suivies",
      f_chart_weeks: "Semaines dans le graphique", f_max_caches: "Nombre maximal de caches", f_periods: "Capteurs de période (facultatif)",
      f_finds_today_entity: "Découvertes aujourd’hui", f_finds_week_entity: "Découvertes cette semaine", f_finds_month_entity: "Découvertes ce mois-ci",
      f_finds_year_entity: "Découvertes cette année", f_history_entity: "Capteur avec statistiques à long terme du total des découvertes",
      f_entities: "Capteurs du profil (facultatif)", f_hide_count: "Total des caches placées", f_souvenir_count: "Total des souvenirs",
      f_favorite_points: "Points favoris", f_awarded_favorite_points: "Points favoris reçus", f_language: "Langue",
      auto: "Automatique",
      err_config: "Configuration non valide.", err_entity: "{k} doit être un identifiant d’entité, par exemple sensor.total_finds.",
      err_number: "{k} doit être un nombre supérieur ou égal à 0.",
    },
  };

  const tr = (l, key, params = {}) => {
    let s = (I18N[l] && I18N[l][key]) || I18N.en[key] || key;
    for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
  const lang = (hass, config) => {
    const pick = (x) => (x ? String(x).toLowerCase().split(/[-_]/)[0] : "");
    // the visual editor calls computeLabel without hass: then use the page language (HA sets <html lang>;
    // HA 2027.1 no longer wants hass to be read from DOM elements)
    if (!hass || !hass.locale) hass = { language: document.documentElement.lang || navigator.language };
    for (const c of [config && config.language, hass && hass.locale && hass.locale.language, hass && hass.language, navigator.language]) {
      if (I18N[pick(c)]) return pick(c);
    }
    return "en";
  };
  const fmt = (l, n) => new Intl.NumberFormat(l, { maximumFractionDigits: 0 }).format(n);
  const plural = (l, base, n) => {
    let form = "other";
    try { form = new Intl.PluralRules(l).select(n) === "one" ? "one" : "other"; } catch (e) { /* old browser */ }
    return tr(l, `${base}_${form}`, { n: fmt(l, n) });
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const isId = (v) => typeof v === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(v);

  // the Geocaching sensors, found through the entity registry (platform + translation key), so the card also works
  // with renamed entities and in every Home Assistant language
  const discover = (hass, config) => {
    const ents = (hass && hass.entities) || {};
    const geo = Object.values(ents).filter((e) => e && e.platform === "geocaching");
    const finds = config.entity || (geo.find((e) => e.translation_key === "find_count") || {}).entity_id;
    const device = finds && ents[finds] ? ents[finds].device_id : undefined;
    const profile = { find_count: finds };
    for (const key of PROFILE.slice(1)) {
      const own = config.entities && config.entities[key];
      profile[key] = own || (geo.find((e) => e.translation_key === key && (!device || e.device_id === device)) || {}).entity_id;
    }
    const caches = new Map();
    for (const e of geo) {
      if (!e.translation_key || !e.translation_key.startsWith("cache_") || !e.device_id) continue;
      const c = caches.get(e.device_id) || { device_id: e.device_id };
      c[e.translation_key.slice(6)] = e.entity_id;
      caches.set(e.device_id, c);
    }
    return { profile, device, caches: [...caches.values()] };
  };

  const firstDay = (l, hass) => {
    const names = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const fw = hass && hass.locale && hass.locale.first_weekday;
    if (names.includes(fw)) return names.indexOf(fw);
    try {
      const info = new Intl.Locale(navigator.language || l).weekInfo || new Intl.Locale(navigator.language || l).getWeekInfo();
      if (info && info.firstDay) return info.firstDay % 7;
    } catch (e) { /* no weekInfo */ }
    return 1;
  };
  const startOfDay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const startOfWeek = (t, fd) => { const d = new Date(startOfDay(t)); d.setDate(d.getDate() - ((d.getDay() - fd + 7) % 7)); return d.getTime(); };

  // one state line (STYLE.md section 6): kind "", "warning" or "error"; no icon = loading spinner
  const msg = (kind, icon, text) => `<div class="tc-msg${kind ? " " + kind : ""}" role="${kind ? "alert" : "status"}">${icon ? `<ha-icon icon="${icon}"></ha-icon>` : `<ha-spinner size="small"></ha-spinner>`}<span>${esc(text)}</span></div>`;

  class CacheStatsCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._points = [];
      this._histKey = null;
      this._histAt = 0;
      this._sig = null;
    }

    static getStubConfig(hass) {
      const d = discover(hass, {});
      // all switches and numbers explicit, so the visual editor shows them as they work
      return { ...(d.profile.find_count ? { entity: d.profile.find_count } : {}), year_goal: 100, show_profile: true, show_goal: true,
        show_milestone: true, show_periods: true, show_chart: true, show_caches: true, chart_weeks: 12, max_caches: 10 };
    }

    static getConfigForm() {
      const ent = (name, filter) => ({ name, selector: { entity: filter ? { filter } : {} } });
      const geo = { integration: "geocaching", domain: "sensor" };
      return {
        schema: [
          ent("entity", geo),
          { name: "name", selector: { text: {} } },
          { name: "icon", selector: { icon: {} } },
          { type: "grid", name: "", schema: [
            { name: "year_goal", selector: { number: { min: 0, max: 10000, step: 1, mode: "box" } } },
            ent("year_goal_entity", { domain: ["input_number", "number", "sensor"] }),
          ] },
          { type: "grid", name: "", schema: [
            { name: "show_profile", selector: { boolean: {} } },
            { name: "show_goal", selector: { boolean: {} } },
            { name: "show_milestone", selector: { boolean: {} } },
            { name: "show_periods", selector: { boolean: {} } },
            { name: "show_chart", selector: { boolean: {} } },
            { name: "show_caches", selector: { boolean: {} } },
          ] },
          { type: "grid", name: "", schema: [
            { name: "chart_weeks", selector: { number: { min: 4, max: 52, step: 1, mode: "slider" } } },
            { name: "max_caches", selector: { number: { min: 1, max: 50, step: 1, mode: "box" } } },
          ] },
          { type: "expandable", name: "periods", flatten: true, schema: [
            ent("finds_today_entity", { domain: "sensor" }), ent("finds_week_entity", { domain: "sensor" }),
            ent("finds_month_entity", { domain: "sensor" }), ent("finds_year_entity", { domain: "sensor" }),
            ent("history_entity", { domain: "sensor" }),
          ] },
          { type: "expandable", name: "entities", schema: PROFILE.slice(1).map((k) => ent(k, geo)) },
          { name: "language", selector: { select: { mode: "dropdown", options: [{ value: "", label: tr(lang(null, null), "auto") },
            { value: "en", label: "English" }, { value: "nl", label: "Nederlands" }, { value: "de", label: "Deutsch" }, { value: "fr", label: "Français" }] } } },
        ],
        computeLabel: (s, hass) => {
          const l = lang(hass, null);
          return tr(l, "f_" + s.name);
        },
      };
    }

    setConfig(config) {
      const l = lang(this._hass || { language: navigator.language }, config && typeof config === "object" ? config : null);
      if (!config || typeof config !== "object") throw new Error(tr(l, "err_config"));
      for (const k of ["entity", "year_goal_entity", "finds_today_entity", "finds_week_entity", "finds_month_entity", "finds_year_entity", "history_entity"]) {
        if (config[k] !== undefined && config[k] !== "" && !isId(config[k])) throw new Error(tr(l, "err_entity", { k }));
      }
      if (config.entities !== undefined && (typeof config.entities !== "object" || Object.values(config.entities).some((v) => v && !isId(v)))) {
        throw new Error(tr(l, "err_entity", { k: "entities" }));
      }
      for (const k of ["year_goal", "chart_weeks", "max_caches"]) {
        if (config[k] !== undefined && config[k] !== "" && !(Number(config[k]) >= 0)) throw new Error(tr(l, "err_number", { k }));
      }
      this._config = {
        show_profile: true, show_goal: true, show_milestone: true, show_periods: true, show_chart: true, show_caches: true,
        chart_weeks: 12, max_caches: 10, year_goal: 0, ...config,
      };
      this._config.chart_weeks = Math.min(52, Math.max(4, Math.round(Number(this._config.chart_weeks) || 12)));
      this._sig = null;
      this._histKey = null;
      if (this._hass) this._update();
    }

    set hass(hass) {
      this._hass = hass;
      if (this._config) this._update();
    }

    getCardSize() {
      return 8;
    }

    getGridOptions() {
      return { columns: 12, min_columns: 6 };
    }

    _update() {
      const hass = this._hass;
      this._d = discover(hass, this._config);
      const ids = [...Object.values(this._d.profile), this._config.year_goal_entity, this._config.finds_today_entity,
        this._config.finds_week_entity, this._config.finds_month_entity, this._config.finds_year_entity,
        ...this._d.caches.flatMap((c) => [c.found_date, c.favorite_points, c.hidden_date])].filter(Boolean);
      const l = lang(hass, this._config);
      const sig = [l, hass.themes && hass.themes.darkMode, this._histAt, ...ids.map((id) => hass.states[id])];
      const changed = !this._sig || sig.length !== this._sig.length || sig.some((v, i) => v !== this._sig[i]);
      this._maybeLoadHistory();
      if (!changed) return;
      this._sig = sig;
      this._render();
    }

    _num(id) {
      const st = id && this._hass.states[id];
      if (!st) return null;
      const v = parseFloat(st.state);
      return Number.isFinite(v) ? v : null;
    }

    // history of the total finds: long-term statistics (when the sensor has them) plus recorder history.
    // Fetched again when the total changes, and at most once an hour otherwise.
    _maybeLoadHistory() {
      const src = this._config.history_entity || this._d.profile.find_count;
      const st = src && this._hass.states[src];
      if (!st || !this._hass.callWS) return;
      const key = `${src}|${st.state}|${this._config.chart_weeks}`;
      if (key === this._histKey && Date.now() - this._histAt < 3600000) return;
      if (this._loading) return;
      this._histKey = key;
      this._loading = true;
      this._loadHistory(src).finally(() => { this._loading = false; });
    }

    async _loadHistory(src) {
      const hass = this._hass;
      const now = Date.now();
      const fd = firstDay(lang(hass, this._config), hass);
      const y0 = new Date(new Date(now).getFullYear(), 0, 1).getTime();
      const start = Math.min(y0, startOfWeek(now - (this._config.chart_weeks - 1) * 7 * DAY, fd), startOfWeek(now, fd)) - DAY;
      const iso = new Date(start).toISOString();
      const pts = [];
      try {
        const st = await hass.callWS({ type: "recorder/statistics_during_period", start_time: iso, statistic_ids: [src], period: "day", types: ["max", "state"] });
        for (const r of (st && st[src]) || []) {
          const end = typeof r.end === "number" ? r.end : Date.parse(r.end);
          // measurement sensors have max, total/total_increasing sensors only state and sum
          const v = r.max !== null && r.max !== undefined ? r.max : r.state;
          if (v !== null && v !== undefined && Number.isFinite(Number(v)) && Number.isFinite(end)) pts.push([end - 1, Number(v)]);
        }
      } catch (e) { /* no statistics for this sensor */ }
      try {
        const h = await hass.callWS({ type: "history/history_during_period", start_time: iso, entity_ids: [src],
          minimal_response: true, no_attributes: true, significant_changes_only: false });
        for (const s of (h && h[src]) || []) {
          const v = parseFloat(s.s);
          const t = (s.lu || s.lc) * 1000;
          if (Number.isFinite(v) && Number.isFinite(t)) pts.push([t, v]);
        }
      } catch (e) { /* no history */ }
      pts.sort((a, b) => a[0] - b[0]);
      this._points = pts;
      this._histAt = Date.now();
      this._sig = null;
      if (this._hass) this._update();
    }

    // value of the total finds at time t: [value, partial] (partial = history starts after t)
    _valueAt(t) {
      const p = this._points;
      if (!p.length) return [null, true];
      let v = null;
      for (const [pt, pv] of p) { if (pt <= t) v = pv; else break; }
      return v === null ? [p[0][1], true] : [v, false];
    }

    _period(entityKey, startT, total) {
      const own = this._num(this._config[entityKey]);
      if (this._config[entityKey]) return { v: own, partial: false };
      if (total === null || !this._points.length) return { v: null, partial: false };
      const [v0, partial] = this._valueAt(startT);
      return { v: Math.max(0, total - v0), partial };
    }

    // first moment with a known total (start of the history in Home Assistant), as a short date
    _since(l) {
      if (!this._points.length) return null;
      const t = new Date(this._points[0][0]);
      return t.toLocaleDateString(l, { day: "numeric", month: "long", ...(t.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) });
    }

    _more(id) {
      if (!id) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
    }

    _date(l, iso, withYear = true) {
      const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
      if (!m) return null;
      return new Date(+m[1], +m[2] - 1, +m[3], 12).toLocaleDateString(l, { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) });
    }

    // header row (STYLE.md section 5): icon, account name, and the total as subtitle
    _head(l, sub) {
      const c = this._config, hass = this._hass, P = (this._d && this._d.profile) || {};
      if (c.name === "") return "";
      const ent = hass.entities && P.find_count && hass.entities[P.find_count];
      const dev = ent && ent.device_id && hass.devices ? hass.devices[ent.device_id] : null;
      const name = c.name || (dev && dev.name ? String(dev.name).replace(/^Geocaching\s+/i, "") : "") || (dev && dev.name_by_user) || tr(l, "name");
      return `<div class="tc-head"><ha-icon class="tc-icon" icon="${esc(c.icon || "mdi:map-marker-path")}"></ha-icon>
        <div class="tc-titles"><div class="tc-title">${esc(name)}</div>${sub ? `<div class="tc-sub">${sub}</div>` : ""}</div></div>`;
    }

    _render() {
      const hass = this._hass, c = this._config, d = this._d;
      const l = lang(hass, c);
      const P = d.profile;
      if (!P.find_count) {
        this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card>${this._head(l, "")}${msg("", "mdi:cog-outline", tr(l, "no_integration"))}</ha-card>`;
        return;
      }
      if (!hass.states[P.find_count]) {
        this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card>${this._head(l, "")}${msg("warning", "mdi:alert-circle-outline", tr(l, "not_found_entity", { e: P.find_count }))}</ha-card>`;
        return;
      }
      const total = this._num(P.find_count);
      const now = Date.now();
      const nowD = new Date(now);
      const fd = firstDay(l, hass);
      const parts = [];

      // ---------- profile ----------
      if (c.show_profile) {
        const stat = (key, icon, label, title) => {
          const id = P[key];
          if (!id || !hass.states[id]) return "";
          const v = this._num(id);
          return `<button class="stat" data-more="${esc(id)}" title="${esc(title || label)}"><ha-icon icon="${icon}"></ha-icon>
            <span class="v">${v === null ? "–" : esc(fmt(l, v))}</span><span class="k">${esc(label)}</span></button>`;
        };
        parts.push(this._head(l, `<button class="total" data-more="${esc(P.find_count)}">${total === null ? esc(tr(l, "unavailable")) : esc(plural(l, "finds", total))}</button>`));
        parts.push(`<div class="stats">
          ${stat("souvenir_count", "mdi:license", tr(l, "souvenirs"))}
          ${stat("favorite_points", "mdi:heart-outline", tr(l, "favorite_points"))}
          ${stat("hide_count", "mdi:eye-off-outline", tr(l, "hides"))}
          ${this._num(P.hide_count) === 0 ? "" : stat("awarded_favorite_points", "mdi:heart", tr(l, "awarded"), tr(l, "awarded_title"))}
        </div>`);
      }

      // ---------- periods ----------
      const y0 = new Date(nowD.getFullYear(), 0, 1).getTime();
      const periods = {
        today: this._period("finds_today_entity", startOfDay(now), total),
        week: this._period("finds_week_entity", startOfWeek(now, fd), total),
        month: this._period("finds_month_entity", new Date(nowD.getFullYear(), nowD.getMonth(), 1).getTime(), total),
        year: this._period("finds_year_entity", y0, total),
      };
      let partialNote = false, noteShown = false;

      // ---------- goal + milestone ----------
      const goal = c.year_goal_entity ? this._num(c.year_goal_entity) : Number(c.year_goal) || 0;
      const row = [];
      if (c.show_goal) {
        const yf = periods.year.v;
        if (goal > 0) {
          const pct = yf === null ? 0 : Math.min(1, yf / goal);
          const y1 = new Date(nowD.getFullYear() + 1, 0, 1).getTime();
          const frac = (now - y0) / (y1 - y0);
          const expected = goal * frac;
          const R = 42, C = 2 * Math.PI * R;
          const tick = frac * 2 * Math.PI - Math.PI / 2;
          let pace = "";
          // no pace while the history does not reach back to 1 January: it would look like a big gap
          if (yf !== null && !periods.year.partial) {
            const diff = Math.round(yf - expected);
            pace = yf >= goal ? tr(l, "goal_reached") : diff > 0 ? plural(l, "ahead", diff) : diff < 0 ? plural(l, "behind", -diff) : tr(l, "on_track");
          }
          // history starts after 1 January: say from when it counts, instead of only an asterisk
          if (yf !== null && periods.year.partial && this._since(l)) pace = tr(l, "goal_since", { d: this._since(l) });
          row.push(`<div class="goal">
            <svg viewBox="0 0 100 100" class="ring" role="img" aria-label="${esc(tr(l, "year_goal", { y: nowD.getFullYear() }))}: ${yf === null ? "–" : esc(fmt(l, yf))} / ${esc(fmt(l, goal))}">
              <circle cx="50" cy="50" r="${R}" class="track"></circle>
              ${pct > 0 ? `<circle cx="50" cy="50" r="${R}" class="bar" stroke-dasharray="${(pct * C).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 50 50)"></circle>` : ""}
              <line class="pace" x1="${(50 + 35 * Math.cos(tick)).toFixed(2)}" y1="${(50 + 35 * Math.sin(tick)).toFixed(2)}" x2="${(50 + 49 * Math.cos(tick)).toFixed(2)}" y2="${(50 + 49 * Math.sin(tick)).toFixed(2)}"></line>
              <text x="50" y="50" class="big">${yf === null ? "–" : esc(fmt(l, yf))}</text>
              <text x="50" y="66" class="small">${esc(tr(l, "of_goal", { g: fmt(l, goal) }))}</text>
            </svg>
            <div class="glabel"><div class="t">${esc(tr(l, "year_goal", { y: nowD.getFullYear() }))}</div><div class="s">${esc(pace)}</div></div>
          </div>`);
        } else {
          row.push(`<div class="goal nogoal"><div class="s">${esc(tr(l, "no_goal"))}</div></div>`);
        }
      }
      const side = [];
      if (c.show_milestone && total !== null) {
        const list = Array.isArray(c.milestones) && c.milestones.length ? c.milestones.map(Number).filter((n) => n > 0).sort((a, b) => a - b) : MILESTONES;
        const next = list.find((m) => m > total) || Math.ceil((total + 1) / 10000) * 10000;
        const prev = [...list].reverse().find((m) => m <= total) || 0;
        const pct = next > prev ? (total - prev) / (next - prev) : 0;
        side.push(`<div class="mile">
          <div class="mrow"><ha-icon icon="mdi:trophy-outline"></ha-icon><span class="t">${esc(tr(l, "milestone"))}</span>
            <span class="mv">${esc(fmt(l, next))}</span></div>
          <div class="pbar" role="progressbar" aria-label="${esc(tr(l, "milestone"))}" aria-valuemin="${prev}" aria-valuemax="${next}" aria-valuenow="${total}"><span style="width:${(pct * 100).toFixed(1)}%"></span></div>
          <div class="s">${esc(plural(l, "to_go", next - total))}</div>
        </div>`);
      }
      if (c.show_periods) {
        const cell = (k) => {
          const p = periods[k];
          if (p.partial) partialNote = true;
          return `<div class="per"><span class="pv">${p.v === null ? "–" : esc(fmt(l, p.v))}${p.partial ? "*" : ""}</span><span class="pk">${esc(tr(l, k))}</span></div>`;
        };
        side.push(`<div class="periods">${["today", "week", "month", "year"].map(cell).join("")}</div>`);
        if (partialNote && this._since(l)) {
          side.push(`<div class="note">${esc(tr(l, "since", { d: this._since(l) }))}</div>`);
          noteShown = true;
        }
      }
      if (side.length) row.push(`<div class="side">${side.join("")}</div>`);
      if (row.length) parts.push(`<div class="row">${row.join("")}</div>`);

      // ---------- finds per week ----------
      if (c.show_chart) {
        const n = c.chart_weeks;
        const w0 = startOfWeek(now, fd);
        const weeks = [];
        for (let i = n - 1; i >= 0; i--) {
          const ws = new Date(w0); ws.setDate(ws.getDate() - 7 * i);
          const we = new Date(ws); we.setDate(we.getDate() + 7);
          const a = this._valueAt(ws.getTime()), b = this._valueAt(Math.min(we.getTime(), now));
          const v = !this._points.length || a[1] || b[0] === null ? null : Math.max(0, (i === 0 && total !== null ? Math.max(b[0], total) : b[0]) - a[0]);
          weeks.push({ t: ws, v });
        }
        if (this._points.length && !weeks.some((w) => w.v)) {
          // history shorter than the chart: no false certainty about weeks without data
          const short = this._points[0][0] > weeks[0].t.getTime();
          const txt = short && this._since(l) ? tr(l, "no_finds_since", { d: this._since(l) }) : plural(l, "no_finds_weeks", n);
          parts.push(`<div class="sect"><div class="sh">${esc(tr(l, "per_week"))}</div><div class="s">${esc(txt)}</div></div>`);
        } else if (this._points.length) {
          const max = Math.max(1, ...weeks.map((w) => w.v || 0));
          let lastMonth = -1;
          const iso = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
          const cols = weeks.map((w, i) => {
            const tip = `${tr(l, "week_of", { d: this._date(l, iso(w.t), false) })}: ${w.v === null ? "–" : plural(l, "finds", w.v)}`;
            const h = w.v === null ? 0 : (w.v / max) * 100;
            const val = w.v && n <= 26 ? `<span class="bv">${esc(fmt(l, w.v))}</span>` : "";
            const cls = w.v === null ? "nodata" : w.v ? "b" : "zero";
            return `<div class="col" title="${esc(tip)}">${val}<span class="${cls}" style="height:${w.v ? `max(3px, ${h.toFixed(1)}%)` : "2px"}"></span></div>`;
          }).join("");
          const axis = weeks.map((w, i) => {
            let txt = "";
            if (w.t.getMonth() !== lastMonth) { lastMonth = w.t.getMonth(); if (i < n - 1) txt = w.t.toLocaleDateString(l, { month: "short" }); }
            return `<span>${esc(txt)}</span>`;
          }).join("");
          if (weeks.some((w) => w.v === null)) partialNote = true;
          parts.push(`<div class="sect"><div class="sh">${esc(tr(l, "per_week"))}</div>
            <div class="tc-chart chart" role="img" aria-label="${esc(tr(l, "per_week"))}" style="--n:${n}"><div class="bars">${cols}</div><div class="axis">${axis}</div></div></div>`);
        } else {
          parts.push(`<div class="sect"><div class="sh">${esc(tr(l, "per_week"))}</div>${this._histAt ? msg("", "mdi:information-outline", tr(l, "no_history")) : msg("", "", tr(l, "loading"))}</div>`);
        }
      }
      if (partialNote && !noteShown && this._since(l)) {
        parts.push(`<div class="note">${esc(tr(l, "since", { d: this._since(l) }))}</div>`);
      }

      // ---------- tracked caches ----------
      if (c.show_caches) {
        const rows = d.caches.map((x) => {
          const dev = hass.devices && hass.devices[x.device_id];
          const raw = (dev && (dev.name_by_user || dev.name)) || "";
          const st = (id) => (id && hass.states[id] ? hass.states[id].state : null);
          const found = this._date(l, st(x.found_date));
          return { x, name: raw.replace(/^Geocache\s+/i, "") || x.found_date, owner: dev && dev.manufacturer, found, foundIso: st(x.found_date),
            hidden: this._date(l, st(x.hidden_date)), fav: this._num(x.favorite_points) };
        }).sort((a, b) => (a.found ? 1 : 0) - (b.found ? 1 : 0) || String(b.foundIso || "").localeCompare(String(a.foundIso || "")) || a.name.localeCompare(b.name, l))
          .slice(0, Math.max(1, Number(c.max_caches) || 10));
        const list = rows.map((r) => `<button class="cache ${r.found ? "found" : ""}" data-more="${esc(r.x.found_date || r.x.favorite_points || r.x.hidden_date || "")}">
            <ha-icon icon="${r.found ? "mdi:package-variant-closed-check" : "mdi:package-variant-closed"}"></ha-icon>
            <span class="cn"><span class="cname">${esc(r.name)}</span>
              <span class="cmeta">${esc([r.owner ? tr(l, "by", { o: r.owner }) : "", r.hidden ? tr(l, "hidden_on", { d: r.hidden }) : ""].filter(Boolean).join(" · "))}</span></span>
            <span class="cr"><span class="cst">${esc(r.found ? tr(l, "found_on", { d: r.found }) : tr(l, "not_found"))}</span>
              ${r.fav !== null ? `<span class="cfav" title="${esc(plural(l, "fav", r.fav))}"><ha-icon icon="mdi:star-check"></ha-icon>${esc(fmt(l, r.fav))}</span>` : ""}</span>
          </button>`).join("");
        parts.push(`<div class="sect"><div class="sh">${esc(tr(l, "caches"))}</div>${list || msg("", "mdi:information-outline", tr(l, "no_caches"))}</div>`);
      }

      this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card lang="${l}">${parts.join("")}</ha-card>`;
      this.shadowRoot.querySelectorAll("[data-more]").forEach((el) => el.addEventListener("click", () => this._more(el.dataset.more)));
    }
  }

  const CSS = `
    :host { display: block; --tc-accent: var(--cache-stats-accent-color, light-dark(#4A5E94, #A3B2DE)); }
    /* tc-style 1: shared card style, see STYLE.md (keep identical in every card) */
    ha-card { box-sizing: border-box; height: 100%; overflow: hidden; padding: var(--ha-space-4, 16px); display: flex; flex-direction: column; gap: var(--ha-space-3, 12px); }
    .tc-head { display: flex; align-items: center; gap: var(--ha-space-3, 12px); min-width: 0; flex-wrap: wrap; }
    .tc-icon { flex: none; width: 36px; height: 36px; border-radius: var(--ha-border-radius-pill, 9999px); display: inline-flex; align-items: center; justify-content: center; color: var(--tc-accent); background: color-mix(in srgb, var(--tc-accent) 20%, transparent); --mdc-icon-size: 24px; }
    .tc-titles { flex: 1 1 160px; min-width: 0; display: flex; flex-direction: column; }
    .tc-title { font-size: var(--ha-font-size-l, 16px); font-weight: var(--ha-font-weight-medium, 500); line-height: var(--ha-line-height-condensed, 1.2); color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .tc-sub { font-size: var(--ha-font-size-s, 12px); line-height: var(--ha-line-height-condensed, 1.2); color: var(--secondary-text-color); margin-top: 2px; overflow-wrap: anywhere; }
    .tc-aside { display: flex; align-items: center; gap: var(--ha-space-2, 8px); flex-wrap: wrap; margin-left: auto; }
    .tc-msg { display: flex; align-items: center; gap: var(--ha-space-2, 8px); padding: var(--ha-space-2, 8px) 0; font-size: var(--ha-font-size-m, 14px); line-height: var(--ha-line-height-normal, 1.6); color: var(--secondary-text-color); }
    .tc-msg > ha-icon { flex: none; --mdc-icon-size: 24px; color: var(--secondary-text-color); }
    .tc-msg.warning > ha-icon { color: var(--warning-color, #ffa600); }
    .tc-msg.error > ha-icon { color: var(--error-color, #db4437); }
    .tc-msg > ha-spinner { flex: none; --ha-spinner-indicator-color: var(--tc-accent); }
    .tc-btns { display: flex; flex-wrap: wrap; gap: 6px; }
    .tc-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; height: 32px; min-width: 32px; box-sizing: border-box; padding: 0 12px; border-radius: var(--ha-border-radius-pill, 9999px); border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); font: inherit; font-size: var(--ha-font-size-s, 12px); cursor: pointer; }
    .tc-btn[aria-pressed="true"], .tc-btn[aria-selected="true"] { background: color-mix(in srgb, var(--tc-accent) 20%, transparent); border-color: color-mix(in srgb, var(--tc-accent) 60%, transparent); }
    .tc-btn > ha-icon { --mdc-icon-size: 18px; pointer-events: none; }
    :is(button, a, input, [tabindex]):focus-visible { outline: 2px solid var(--tc-accent); outline-offset: 2px; }
    .tc-chart { position: relative; }
    .tc-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
    .tc-chart svg text { font-family: inherit; font-size: 11px; fill: var(--secondary-text-color); }
    .tc-grid { stroke: var(--divider-color); stroke-width: 1; }
    .tc-mark { stroke: var(--secondary-text-color); stroke-width: 1; stroke-dasharray: 4 3; }
    .tc-line { fill: none; stroke: var(--tc-accent); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
    .tc-line.forecast { stroke-dasharray: 6 4; }
    .tc-cursor { stroke: var(--secondary-text-color); stroke-width: 1; }
    .tc-tip { font-size: var(--ha-font-size-s, 12px); padding: 4px 8px; border-radius: var(--ha-border-radius-md, 8px); background: var(--card-background-color, #fff); color: var(--primary-text-color); border: 1px solid var(--divider-color); white-space: nowrap; pointer-events: none; }
    .tc-legend { display: flex; flex-wrap: wrap; gap: 4px 16px; font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .tc-legend i { display: inline-block; width: 16px; height: 8px; border-radius: 2px; margin-right: 6px; vertical-align: middle; background: var(--tc-accent); }
    .tc-legend i.line { height: 0; border-radius: 0; background: none; border-top: 2px solid var(--tc-accent); }
    .tc-legend i.dash { border-top-style: dashed; }
    .tc-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 4px var(--ha-space-2, 8px); font-size: var(--ha-font-size-xs, 10px); line-height: 1.4; color: var(--secondary-text-color); }
    .tc-foot a, .tc-foot button { color: inherit; font: inherit; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 50%, transparent); background: none; border: 0; padding: 0; cursor: pointer; }
    /* tc-style 1 end */
    ha-card { container: csc / inline-size;
      /* labels on tiles: --secondary-text-color on --secondary-background-color is below 4.5:1 in the default theme */
      --tc-tile-muted: color-mix(in srgb, var(--primary-text-color) 75%, var(--secondary-background-color, transparent)); }
    button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; text-align: inherit; cursor: pointer; }
    .total { color: inherit; font-size: inherit; }
    .stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    @container csc (min-width: 560px) { .stats { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
    .stats:empty { display: none; }
    .stat { display: grid; align-content: center; grid-template-columns: auto 1fr; grid-template-rows: auto auto; column-gap: 8px; align-items: center;
      padding: 8px 10px; border-radius: var(--ha-border-radius-lg, 12px); background: var(--secondary-background-color, rgba(127,127,127,0.08)); min-width: 0; }
    .stat ha-icon { grid-row: span 2; color: var(--tc-accent); --mdc-icon-size: 22px; }
    .stat .v { font-size: var(--ha-font-size-l, 16px); font-variant-numeric: tabular-nums; font-weight: var(--ha-font-weight-medium, 500); line-height: 1.2; }
    .stat .k { font-size: var(--ha-font-size-s, 12px); color: var(--tc-tile-muted); line-height: 1.2; hyphens: auto; overflow-wrap: anywhere; }
    .stat > span { min-width: 0; }
    .row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
    .goal { display: flex; align-items: center; gap: 12px; flex: 1 1 200px; }
    .ring { width: 112px; height: 112px; flex: none; }
    .ring .track { fill: none; stroke: var(--divider-color, rgba(127,127,127,0.25)); stroke-width: 9; }
    .ring .bar { fill: none; stroke: var(--tc-accent); stroke-width: 9; stroke-linecap: round; }
    .ring .pace { stroke: var(--primary-text-color); stroke-width: 2; stroke-linecap: round; opacity: 0.55; }
    .ring text { text-anchor: middle; fill: var(--primary-text-color); }
    .ring .big { font-size: 22px; font-weight: 500; dominant-baseline: middle; }
    .ring .small { font-size: 10px; fill: var(--secondary-text-color); }
    .glabel .t, .sh { font-weight: var(--ha-font-weight-medium, 500); }
    .s, .note { color: var(--secondary-text-color); font-size: var(--ha-font-size-m, 14px); }
    .note { font-size: var(--ha-font-size-s, 12px); margin-top: -6px; }
    .nogoal { padding: 4px 0; }
    .side { flex: 1 1 220px; display: flex; flex-direction: column; gap: 12px; min-width: 0; }
    .mrow { display: flex; align-items: center; gap: 6px; }
    .mrow ha-icon { color: var(--tc-accent); --mdc-icon-size: 20px; }
    .mrow .t { flex: 1; }
    .mv { font-weight: var(--ha-font-weight-medium, 500); }
    .pbar { height: 8px; border-radius: 4px; background: var(--divider-color, rgba(127,127,127,0.25)); overflow: hidden; margin: 6px 0 4px; }
    .pbar span { display: block; height: 100%; background: var(--tc-accent); border-radius: 4px; }
    .periods { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
    .per { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 6px 2px; border-radius: var(--ha-border-radius-md, 8px);
      background: var(--secondary-background-color, rgba(127,127,127,0.08)); }
    .pv { font-size: var(--ha-font-size-l, 16px); font-variant-numeric: tabular-nums; font-weight: var(--ha-font-weight-medium, 500); }
    .pk { font-size: var(--ha-font-size-xs, 10px); color: var(--tc-tile-muted); line-height: 1.2; }
    .sect { display: flex; flex-direction: column; gap: var(--ha-space-2, 8px); }
    .chart { display: flex; flex-direction: column; gap: 4px; }
    .bars { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 3px; height: 96px; align-items: end;
      border-bottom: 1px solid var(--divider-color, rgba(127,127,127,0.3)); padding-top: 14px; }
    .col { position: relative; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
    .col > span:last-child { display: block; width: 72%; max-width: 28px; border-radius: 2px 2px 0 0; }
    .col .b { background: var(--tc-accent); }
    .col .zero, .col .nodata { background: var(--divider-color, rgba(127,127,127,0.3)); }
    .col .nodata { opacity: 0.5; }
    .bv { font-size: 11px; line-height: 1; color: var(--secondary-text-color); margin-bottom: 2px; }
    .axis { display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 3px; font-size: 11px; color: var(--secondary-text-color); }
    .axis span { white-space: nowrap; overflow: visible; }
    .cache { display: flex; align-items: center; gap: 10px; padding: 8px 4px; border-top: 1px solid var(--divider-color, rgba(127,127,127,0.2)); width: 100%; }
    .cache ha-icon { color: var(--secondary-text-color); flex: none; }
    .cache.found > ha-icon { color: var(--tc-accent); }
    .cn { display: flex; flex-direction: column; min-width: 0; flex: 1; }
    .cname { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .cmeta { font-size: var(--ha-font-size-s, 12px); color: var(--secondary-text-color); }
    .cr { display: flex; flex-direction: column; align-items: flex-end; flex: none; font-size: var(--ha-font-size-s, 12px); }
    .cst { color: var(--secondary-text-color); }
    .found .cst { color: var(--primary-text-color); }
    .cfav { display: inline-flex; align-items: center; gap: 2px; color: var(--secondary-text-color); }
    .cfav ha-icon { --mdc-icon-size: 14px; color: inherit; }
  `;

  customElements.define(TAG, CacheStatsCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some((x) => x.type === TAG)) {
    const l = lang(null, null);
    window.customCards.push({
      type: TAG,
      name: tr(l, "name"),
      description: tr(l, "description"),
      preview: true,
      documentationURL: "https://github.com/the-cyberspace/cache-stats-card",
    });
  }
  console.info(`%c CACHE-STATS-CARD %c ${CSC_VERSION} `, "color:#fff;background:#4A5E94;font-weight:700", "color:#4A5E94;background:#fff");
})();
