# Third-party notices

The MIT licence in [LICENSE](LICENSE) covers the code in this repository. The card bundles **no third-party
libraries, fonts or images** and makes **no network requests** of its own. It only reads data that Home Assistant
already has.

## Data shown by the card

The card shows the sensors of the [Geocaching integration](https://www.home-assistant.io/integrations/geocaching) of
Home Assistant (total finds, hides, souvenirs, favourite points and tracked caches) and the history of the total finds
that Home Assistant itself records. That integration fetches the data from the Geocaching API with the account of the
user. The card does not contact geocaching.com, stores nothing outside Home Assistant and shares nothing. The data is
not part of this repository.

## Trademarks

[Geocaching](https://www.geocaching.com/)® is a registered trademark of Groundspeak, Inc. DBA Geocaching. This card is
an independent project. It is not made, endorsed or supported by Geocaching HQ or the Home Assistant project. The word
"Geocaching" is used only to describe which Home Assistant integration the card works with. The card and this
repository use **no Geocaching logos and no cache type icons**. The project icon (`assets/`) is our own drawing.

## Icons

The card shows icons through Home Assistant's own `<ha-icon>` element (Material Design Icons, which Home Assistant
ships). The live demo site includes the paths of the few [Material Design Icons](https://pictogrammers.com/library/mdi/)
it uses (by Pictogrammers, Pictogrammers Free License; the icons are under the
[Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)), taken from the `@mdi/js` package when the site is
built. They are not part of this repository or of the card file.

## Live demo

The live demo on GitHub Pages (built from `demo/` by `scripts/build_demo.py`) shows the card with **made-up sample
data**: the account, the numbers, the cache names and their owners are fictional. The demo makes no requests to
geocaching.com or any other service.
