# My Wardrobe

A personal Android app. It puts together outfits from photos of my own clothes, by occasion and weather, and keeps track of what has been worn, washed, lent or stored.

**Install:** open [the latest release](https://github.com/abeernch/mywardrobe/releases/tag/latest) on the phone, download `my-wardrobe.apk` and install it. New builds install over the old one and keep everything.

**Shared version:** the same app with an empty wardrobe, for someone else to fill with their own clothes: [My Wardrobe Shared](https://github.com/abeernch/mywardrobe/releases/tag/shared), `my-wardrobe-shared.apk`. It is a separate app with its own name and storage, so both can be on one phone.

## How it is made

| Part | Where |
|---|---|
| Outfit rules (colour, dress code, weather, fit, wash, repeats) | `app/src/main/assets/web/engine.js` |
| Screens | `app.js`, `app.css`, `look.js` in the same folder |
| Photo clean-up on the phone | `cutout.js`, `cutout.worker.js` |
| My clothes | `app/src/mine/assets/web`: `wardrobe.json`, `pics/`, `thumbs/` |
| The shared version, with no clothes | `app/src/shared` |
| Android side: files, widget, reminder, backup | `app/src/main/java` |
| Checks | `test/engine.test.mjs` (rules), `test/phone.mjs` and `test/shared.mjs` (emulator, one for each app) |

Everything stays on the phone. The only thing it asks the internet for is the weather, from [Open-Meteo](https://open-meteo.com).

The signing key is in the repo so that every build can install over the last one. Only install builds from this page.

## Other people's work inside

Figtree font (SIL Open Font License), Preact and htm (MIT and Apache 2.0), ONNX Runtime Web (MIT), the Silueta cut-out model from [rembg](https://github.com/danielgatis/rembg), based on U²-Net (Apache 2.0).
