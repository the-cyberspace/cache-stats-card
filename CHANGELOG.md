# Changelog

## 0.3.3 (2026-12-29)

- Long-term statistics now also work for a `history_entity` with `state_class: total_increasing` (the README
  example). The card asked only for the daily `max`, which Home Assistant stores for `measurement` sensors only,
  so it quietly fell back to the recorder history (10 days by default). It now asks for `max` and `state` and uses
  the state at the end of each day when there is no maximum. Thanks to frenck for spotting this in the review.
- README: the long-term statistics section explains which value is read per state class; the example resource URL
  uses `?v=0.3.3`.

## 0.3.2 (2026-12-22)

- Compatible with Home Assistant 2027.1: the card editor, the card picker and configuration errors read the UI
  language from `<html lang>` (set by Home Assistant) instead of looking up the `hass` object in the page, which
  Home Assistant 2027.1 asks custom cards not to do. Nothing changes in how the card looks or works.
- README: the example resource URL for a manual installation uses the current version (`?v=0.3.2`).
- Accessibility: the milestone progress bar has a name for screen readers, and the small labels on the tiles
  (totals and periods) have enough contrast (at least 4.5:1) in the default light and dark theme.
- Live demo: room for the cards is kept while the demo loads, so the page no longer jumps (layout shift).

## 0.3.1 (2026-12-18)

- Documentation only (the card itself only gets the new version number): the README follows the same layout as the
  other projects of the-cyberspace (two rows of badges, one example dashboard, a short "See it in action" gallery).
  This release makes the new README visible in the Marketplace.
- README: the example resource URL for a manual installation uses the current version (`?v=0.3.1`).

## 0.3.0 (2026-12-17)

- New look, shared with the other cards of the-cyberspace (see `STYLE.md`): a header row with an icon (option
  `icon`), title and subtitle; the same spacing (16 px padding, 12 px between blocks); and the same loading, error
  and empty states (an icon and a short text below the header, a spinner while loading).
- One muted accent colour from the icon family (`#4A5E94` light, `#A3B2DE` dark), following the light or dark mode
  of Home Assistant. Override it with `--cache-stats-accent-color`. Everything else uses Home Assistant theme variables
  (spacing, radius, font sizes).
- Charts and legends in the shared style: 2 px lines, bands in the accent, the legend below the chart, buttons as
  outlined pills with the accent for the selected one.
- New test `tests/style.test.mjs` checks the shared style (CSS block, accent, header, states, card API).
- The chart shows "Loading history…" while the history loads.
- The README no longer has the note on how the card was made.

## 0.2.1 (2026-12-17)

- The repository is public now: the live demo is on GitHub Pages and is rebuilt when the card changes and once a week.
- README: installation from the Marketplace, also before the card is listed in the Marketplace catalog (Add from link).
- No changes to the card itself.

## 0.2.0 (2026-12-16)

- Short history: the yearly goal says "Counted from <date>" instead of only an asterisk, and the chart says "No finds
  since <date>" instead of "No finds in the last 12 weeks" when the history starts inside the chart.
- One line below the period tiles explains the `*` on this month and this year.
- The tile for awarded favorite points is now "Favorites received" (shorter, fits on one line on a phone), with a
  tooltip that explains it, and it is hidden when you have no hides.

## 0.1.0 (2026-12-15)

- First release: a dashboard card for the Home Assistant Geocaching integration with a profile header, a yearly
  goal ring with a pace marker, the next milestone, finds today / this week / this month / this year, finds per week,
  and the tracked caches.
- Finds the sensors itself through the entity registry, in every Home Assistant language; all sensors can also be
  chosen by hand.
- Visual editor, light and dark theme, English, Dutch, German and French.
- Live demo with made-up sample data on GitHub Pages.
