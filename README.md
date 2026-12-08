# NearYet — website

The landing page for **NearYet**, the destination arrival alarm for **Android**
([app source code](https://github.com/Sarthak11853/Destination-Reaching-Call)).

It's a static site with no build step and no dependencies: plain HTML, CSS and JavaScript.
It works on phones and desktops and supports light and dark themes. Its soft lavender colours match the app's own theme (`src/ui/theme.tsx` in the app repo).

## What's on the page

- **Hero with a live demo.** A phone mockup plays a journey. It shows the early-warning chime and the full-screen alarm, and its *I'm awake* and *Snooze until closer* buttons work. An *Online/Offline* button shows how tracking changes without internet.
- **Feature cards.** 16 features you can filter and expand.
- **How it works.** Drag a bus towards the stop to see the tracking stages, online (cruise → approach → final-minute GPS) or offline (GPS backup every 15 s – 2 min → approach → GPS).
- **Offline mode, honestly.** What works without internet, what can still go wrong, and a note that the new offline tracking hasn't been tested on a real phone yet.
- **Smart-radius playground.** It uses the app's own formula: travel-mode speed × warning minutes + a GPS buffer, with the early-warning ring.
- **Test alarm.** Web previews of the Beacon, Chime and Loud sounds. On Android browsers the four vibration patterns really vibrate the phone.
- **Privacy and permissions,** **Download** with install steps, and an **FAQ**.
- The page says in several places that the app is Android only. It also detects the visitor's device: iPhone visitors are told NearYet won't install on their device, and computer visitors get a *Copy download link* button.

## Files

```
index.html         page markup
css/style.css      styles (colours match the app's light/dark palette)
js/main.js         all interactions
assets/favicon.svg logo / favicon
```

## Download link

The download buttons point to:

```
https://github.com/Sarthak11853/Destination-Reaching-Call/releases/latest/download/NearYet.apk
```

This link works once the app repo has a GitHub **Release** with an asset named exactly
`NearYet.apk`. To use a different link, change `APK_URL` at the top of `js/main.js`.
The `href`s in `index.html` are only a fallback for visitors who have JavaScript turned off.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
```

## Publish with GitHub Pages

Repository **Settings → Pages → Build and deployment**: source *Deploy from a branch*,
branch `main`, folder `/ (root)`.
