# Cache stats card

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/icon-dark.png">
  <img src="docs/images/icon-light.png" alt="Cache stats card icon: a dotted trail leading to a box, inside a card frame" width="96">
</picture>

<!-- Marketplace badge: change it to [![Marketplace: available](https://img.shields.io/badge/Marketplace-available-41BDF5)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=the-cyberspace&repository=cache-stats-card&category=plugin) once hacs/default pull request 16941 is merged. -->
[![Marketplace: pending approval](https://img.shields.io/badge/Marketplace-pending%20approval-orange)](https://github.com/hacs/default/pull/16941)
[![Latest release](https://img.shields.io/github/v/release/the-cyberspace/cache-stats-card?label=release)](https://github.com/the-cyberspace/cache-stats-card/releases/latest)
[![Minimum Home Assistant version (from hacs.json)](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fthe-cyberspace%2Fcache-stats-card%2Fmain%2Fhacs.json&query=%24.homeassistant&label=Home%20Assistant&prefix=%E2%89%A5%20&color=41BDF5&logo=homeassistant&logoColor=white)](https://github.com/the-cyberspace/cache-stats-card/blob/main/hacs.json)
[![Validate workflow status](https://img.shields.io/github/actions/workflow/status/the-cyberspace/cache-stats-card/validate.yml?branch=main&label=validate)](https://github.com/the-cyberspace/cache-stats-card/actions/workflows/validate.yml)
[![Licence](https://img.shields.io/github/license/the-cyberspace/cache-stats-card?label=licence)](https://github.com/the-cyberspace/cache-stats-card/blob/main/LICENSE)
[![Live demo on GitHub Pages](https://img.shields.io/badge/live%20demo-GitHub%20Pages-2ea44f?logo=github)](https://the-cyberspace.github.io/cache-stats-card/)

[![GitHub stars](https://img.shields.io/github/stars/the-cyberspace/cache-stats-card?style=flat&label=stars)](https://github.com/the-cyberspace/cache-stats-card/stargazers)
[![Downloads of all releases](https://img.shields.io/github/downloads/the-cyberspace/cache-stats-card/total?label=downloads)](https://github.com/the-cyberspace/cache-stats-card/releases)
[![Last commit](https://img.shields.io/github/last-commit/the-cyberspace/cache-stats-card?label=last%20commit)](https://github.com/the-cyberspace/cache-stats-card/commits/main)
[![Open issues](https://img.shields.io/github/issues/the-cyberspace/cache-stats-card?label=open%20issues)](https://github.com/the-cyberspace/cache-stats-card/issues)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/card-dark.png">
  <img alt="Cache stats card with made-up sample data: a header with the account name and the total finds; souvenirs, favourite points, hides and favourites received; a yearly goal ring with the pace; the next milestone; finds today, this week, this month and this year; a bar chart of finds per week; and the tracked caches, found and not found yet" src="docs/images/card-light.png" width="520">
</picture>

*Example dashboard: the card with made-up sample data (the account, the numbers and the caches are fictional).*

**See it in action.** Screenshot from a clean Home Assistant 2026.12 test instance, with made-up sample data:
the visual card editor with a live preview. The card appears in **Add card** as **Cache stats**.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/card-editor-dark.png">
  <img alt="The visual card editor in Home Assistant: the total finds sensor, name, icon, yearly goal, the display switches and the optional sensors, with a live preview" src="docs/images/card-editor-light.png" width="560">
</picture>

A Home Assistant dashboard card for the built-in
[Geocaching integration](https://www.home-assistant.io/integrations/geocaching). It turns the sensors of that
integration into one calm overview of your caching.

> **Try it live in your browser (no install required):** the [live demo](https://the-cyberspace.github.io/cache-stats-card/)
> runs the real card with made-up sample data, in light and dark mode, in four languages, with a simple card editor.

## Installation

The card needs the **Geocaching integration** of Home Assistant: set that up first
(Settings → Devices & services → Add integration → Geocaching).

[![Open your Home Assistant instance and open this repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=the-cyberspace&repository=cache-stats-card&category=plugin)

### Home Assistant Marketplace

1. Open **Settings → Marketplace**, search for **Cache stats card** and install it.
   Until it is listed in the Marketplace catalog, add it from its link: select **Add from link** (top
   right), paste `https://github.com/the-cyberspace/cache-stats-card` and select **Add**. The type is detected automatically. Adding from a
   link asks you to connect a GitHub account to the Marketplace first (you enter a one-time code on GitHub).
   The first time you open the Marketplace, it asks you to confirm that you understand the risks of community content.
   The Marketplace adds the dashboard resource for you.
2. Reload the browser.

### Manual

1. Download `cache-stats-card.js` from the [latest release](https://github.com/the-cyberspace/cache-stats-card/releases/latest).
2. Copy it to `<config>/www/cache-stats-card.js`.
3. Add a dashboard resource (Settings → Dashboards → ⋮ → Resources). Change the version after `?v=` with every update,
   so browsers load the new file:

```yaml
url: /local/cache-stats-card.js?v=0.3.3
type: module
```

## What you get

- **Profile:** the account name, total finds, souvenirs, favourite points, hides and the favourite points other
  geocachers gave to your hides ("Favorites received", only shown when you have hides).
- **Yearly goal:** a ring with your finds this year against a goal you choose, and a marker that shows where you
  should be today. The line next to it tells you whether you are ahead of or behind schedule.
- **Next milestone:** 100, 500, 1000 … finds, with a progress bar and how many finds to go.
- **Finds per period:** today, this week, this month and this year.
- **Finds per week:** a bar chart of the last 4 to 52 weeks.
- **Tracked caches:** the caches you follow in the integration ("Add tracked cache"), with the owner, the hidden date,
  the favourite points and whether and when you found them. Caches you have not found yet come first.

Tap a number or a cache to open its entity in Home Assistant. The card follows your theme (light and dark) and has a
visual editor.

**No map:** the Geocaching integration gives no coordinates of caches or trackables, so the card draws no map. It
shows only what the integration provides.

## Configuration

The card appears in **Add card** as **Cache stats**. Without options it finds the sensors of the Geocaching
integration by itself.

```yaml
type: custom:cache-stats-card
year_goal: 100            # 0 = no goal
# everything below is optional
entity: sensor.geocaching_yourname_total_finds
name: My caching          # default: the account name
year_goal_entity: input_number.caching_goal
show_profile: true
show_goal: true
show_milestone: true
show_periods: true
show_chart: true
show_caches: true
chart_weeks: 12           # 4-52
max_caches: 10
milestones: [100, 250, 500, 1000]
language: nl              # en, nl, de, fr; default: your Home Assistant language
```

| Option | Default | Description |
|---|---|---|
| `entity` | found automatically | The **Total finds** sensor of the Geocaching integration. Only needed with more than one account. |
| `name` | account name | Name in the header. Use `""` to hide the header row. |
| `icon` | `mdi:map-marker-path` | Icon in the header. |
| `year_goal` | `0` | Yearly goal in finds. `0` shows a hint instead of the ring. |
| `year_goal_entity` | – | Take the goal from an entity (for example an `input_number`) instead. |
| `show_profile`, `show_goal`, `show_milestone`, `show_periods`, `show_chart`, `show_caches` | `true` | Show or hide a part of the card. |
| `chart_weeks` | `12` | Number of weeks in the chart, 4–52. |
| `max_caches` | `10` | Maximum number of tracked caches in the list. |
| `milestones` | 1, 10, 25, 50, 75, 100, 150, 200 … 100 000 | Your own list of milestones. |
| `finds_today_entity`, `finds_week_entity`, `finds_month_entity`, `finds_year_entity` | – | Sensors that already count finds per period, for example [utility meters](https://www.home-assistant.io/integrations/utility_meter/) on the total finds. They win over the card's own calculation. |
| `history_entity` | the Total finds sensor | A sensor with long-term statistics of the total finds (see below). |
| `entities` | found automatically | `hide_count`, `souvenir_count`, `favorite_points` and `awarded_favorite_points`: choose these profile sensors by hand. |
| `language` | Home Assistant language | `en`, `nl`, `de` or `fr`. |

Colours follow your theme; see [Look and theming](#look-and-theming).

### Where the numbers per period come from

The integration only gives the current total. The card works out the finds per period and per week from the history
of that total that Home Assistant records. By default Home Assistant keeps 10 days of history, so right after you
install the card the numbers for this month and this year start at the beginning of that history. A `*` marks those
numbers, with one line below them that says from which date they count. The yearly goal then says "Counted from
<date>", and the chart says "No finds since <date>" instead of claiming whole weeks without finds. Two ways to get
full years:

1. **Utility meters** on the total finds sensor (`cycle: yearly`, `monthly`, `weekly`, `daily`), set as
   `finds_*_entity`.
2. **Long-term statistics:** the Total finds sensor has no state class, so Home Assistant keeps no long-term statistics
   of it. A template sensor with `state_class: total_increasing` (or `measurement`) that copies the total does get
   them; set it as `history_entity` and the card reads one value per day for up to a year (the daily maximum
   for `measurement`, the value at the end of the day for `total_increasing`).

```yaml
template:
  - sensor:
      - name: "Total finds (statistics)"
        unique_id: total_finds_statistics
        state: "{{ states('sensor.geocaching_yourname_total_finds') }}"
        availability: "{{ has_value('sensor.geocaching_yourname_total_finds') }}"
        state_class: total_increasing
        unit_of_measurement: caches
```

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/goal-and-chart-dark.png">
  <img alt="The card with only the yearly goal, the next milestone, the finds per period and 26 weeks of finds per week" src="docs/images/goal-and-chart-light.png" width="520">
</picture>

*All card images on this page and the live demo use made-up sample data: the account, the numbers and the caches are
fictional.*

## What the card reads

The card finds the sensors of the Geocaching integration through the entity registry (platform `geocaching` and the
translation key of each sensor), so it works with renamed entities and in every language.

| Sensor (translation key) | Used for |
|---|---|
| Total finds (`find_count`) | Header, milestone, periods, chart. |
| Total hides (`hide_count`), Total souvenirs (`souvenir_count`), Favorite points (`favorite_points`), Awarded favorite points (`awarded_favorite_points`, the favorite points on your own caches) | Profile tiles. Some of these are hidden by default in Home Assistant; the card reads them anyway. |
| Per tracked cache: Found date (`cache_found_date`), Favorite points (`cache_favorite_points`), Hidden date (`cache_hidden_date`) | Cache list. The cache name and owner come from the device of the cache. |

The card itself makes **no network requests**: it reads states, and the history or statistics of one sensor
through Home Assistant's own WebSocket API (`history/history_during_period` and
`recorder/statistics_during_period`), at most once an hour and when the total changes.

## Look and theming

The card follows the shared [card style](STYLE.md) of the cards of the-cyberspace: a standard Home Assistant card
with only theme variables, so it works in every theme, light and dark. It has a header row with an icon, the same
spacing and the same loading, error and empty states as the other cards, and one muted accent colour
(`#4A5E94` in light mode, `#A3B2DE` in dark mode). Change the accent in your theme:

```yaml
my-theme:
  cache-stats-accent-color: "#2E7D32"
```

## Languages

The card and its visual editor are available in English, Dutch (Nederlands), German (Deutsch) and French (Français).
The card follows the language of your Home Assistant profile; set `language` to choose one yourself. Other languages
fall back to English.

**Translation requests and improvements are welcome.** All texts are in the `I18N` object at the top of
`src/cache-stats-card.js`: copy the `en` block, translate it, add the language to `LANGUAGES` in
`scripts/check_i18n.py` and to the `language` options, run `python3 scripts/build.py` and open a pull request.

## Development

The [live demo](https://the-cyberspace.github.io/cache-stats-card/) runs the card outside Home Assistant with a small
fake `hass` object and made-up sample data. It is built from `demo/` and `dist/cache-stats-card.js` by
`scripts/build_demo.py` and published by the `Live demo` workflow. To run it locally:
`python3 scripts/build_demo.py --mdi <path to mdi.js from the @mdi/js npm package>`, then
`python3 -m http.server -d _site`. Optional query parameters: `?lang=nl&theme=dark`. A ready-built copy is in
`docs/demo/` (serve it with `python3 -m http.server -d docs/demo`).

The source is `src/cache-stats-card.js`. Run `python3 scripts/build.py` to copy it to `dist/` and check the version,
the translations and that the card loads nothing itself. Releases are built by GitHub Actions from a `vX.Y.Z` tag and
include `cache-stats-card.js` as a release asset.

## Support this project

⭐ If this project is useful to you, please give it a star on GitHub. It helps other Home Assistant users find it,
and it keeps me motivated to keep improving it. Bug reports, ideas and pull requests are just as
welcome: open an issue or a discussion.

## Trademarks

This is an independent project. It is not made, endorsed or supported by Geocaching HQ or the Home Assistant project.
[Geocaching](https://www.geocaching.com/)® is a registered trademark of Groundspeak, Inc. DBA Geocaching; the name is
used only to say which integration the card works with. The card uses no Geocaching logos or cache type icons. See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Contributing

Bug reports, ideas, translations and pull requests are welcome. Please read the short
[contributing guide](https://github.com/the-cyberspace/.github/blob/main/CONTRIBUTING.md) first.

New ideas and extensions are always welcome. Open a
[feature request](https://github.com/the-cyberspace/cache-stats-card/issues/new?template=feature_request.yml) and describe what you would like to see.

This project builds on other open source projects and open data. You can find them in
[Why open source](https://the-cyberspace.github.io/open-koppelingen/en/open-source/).

## Licence

MIT, see [LICENSE](LICENSE).
