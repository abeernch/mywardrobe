# My Wardrobe

A personal Android app. It puts together outfits from photos of my own clothes, by occasion and weather, and keeps track of what has been worn, washed, lent or stored.

**Install:** open [the latest release](https://github.com/abeernch/mywardrobe/releases/tag/latest) on the phone, download `my-wardrobe.apk` and install it. New builds install over the old one and keep everything.

## How it is made

| Part | Where |
|---|---|
| Outfit rules (colour, dress code, weather, fit, wash, repeats) | `app/src/main/assets/web/engine.js` |
| Screens | `app.js`, `app.css`, `look.js` in the same folder |
| Photo clean-up on the phone | `cutout.js`, `cutout.worker.js` |
| The clothes | `wardrobe.json`, `pics/`, `thumbs/` |
| Android side: files, widget, reminder, backup | `app/src/main/java` |
| Checks | `test/engine.test.mjs` (rules), `test/phone.mjs` (emulator) |

Everything stays on the phone. The only thing it asks the internet for is the weather, from [Open-Meteo](https://open-meteo.com).

The signing key is in the repo so that every build can install over the last one. Only install builds from this page.

## Other people's work inside

Figtree font (SIL Open Font License), Preact and htm (MIT and Apache 2.0), ONNX Runtime Web (MIT), the Silueta cut-out model from [rembg](https://github.com/danielgatis/rembg), based on U²-Net (Apache 2.0).
