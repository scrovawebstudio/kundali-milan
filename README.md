# kundali-milan
Modern Vedic astrology web application for Kundali Milan, Gun Milan, horoscope matching, dosha analysis, marriage compatibility, and Bhavishya predictions built with Angular.

## Where things are

- `src/app/engine`: planets, Lagna, dashas and matching. `astro`, `chart`, `milan`, `tables` and `bhavishya` are copies of `mobile/src/engine` in the `kundali-match` repository. Change both together, so the site and the app give the same scores.
- `src/app/content`: the wording around the results. `src/app/data`: birth places from [GeoNames](https://www.geonames.org/) (CC BY 4.0).
- `src/privacy.html`: the mobile app's privacy policy, linked from the app stores. Keep it the same as `privacy.html` in `kundali-match`.
- The blood group report comes from the server in `src/environments`; everything else runs in the browser.

## Commands

```bash
npm install
npm start        # local site
npm test         # calculation tests
npm run deploy   # builds the site and publishes it to GitHub Pages (gh-pages branch)
```
