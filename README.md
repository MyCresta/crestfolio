# crestfolio

A one-page portfolio of things you can open and play. Plain HTML, CSS and a
small vanilla script: no framework, no build step, no web fonts, no icon sets.

The sky is drawn fresh on every visit from a random seed (shown in the footer,
and repeatable with `?sky=12345`). Each project's emblem and title lettering are
generated from its name, so they stay the same from visit to visit.

## Add a project

Open [`projects.js`](projects.js), copy one of the blocks and fill it in:

```js
{
  name: "Starbox",
  description: "One or two sentences about it.",
  play: "https://mycresta.github.io/starbox/",
  repo: "https://github.com/MyCresta/starbox",
  kind: "play",            // "play" for games and toys, "demo" for anything else
  tags: ["game", "puzzle"],
  note: "Best on desktop"  // optional
}
```

The order in the file is the order on the page. Set `hidden: true` to keep an
entry in the file but off the page. Tags that two or more projects share turn
into filter buttons automatically. Names are drawn as constellation lettering,
so short names (about two words) look best.

## Screenshots

Each card shows a screenshot of its project. You don't have to make them: when
the site deploys, it notices projects without a screenshot, opens their play
page in a headless browser, and saves a small WebP to `assets/shots/` (about
20-40 KB each, loaded only when scrolled into view). To retake all of them, run
the **Deploy to GitHub Pages** workflow by hand from the Actions tab and tick
**Retake every project screenshot**.

To use your own picture instead, save a 640 x 400 image anywhere in `assets/`
and set `shot: "assets/your-image.webp"` on the project. To show no picture,
set `shot: false`.

## Steam Workshop box

The box in the top right corner reads `steam-stats.js`: the total of current
subscribers and every public mod on the Steam profile. The **Update Steam
stats** workflow rewrites that file once a day by running `scripts/steam.js`,
then redeploys. If Steam doesn't answer, the old numbers stay. To refresh right
away, run the workflow by hand from the Actions tab. To use another profile,
change `PROFILE` at the top of the script.

## Themes

Four themes live at the top of `site.css` (`nebula`, `aurora`, `comet`,
`candy`). Each is six colours. A visitor gets a random one on their first visit
and keeps whatever they pick after that. To add a theme, add a
`[data-theme="..."]` block in `site.css`, an entry in `THEMES` in `app.js`, a
button in the switcher in `index.html`, and the name to the list in the small
script in `<head>`.

## Performance

- About 48 KB of code (about 15 KB gzipped), nothing from other sites. Screenshots load lazily as the visitor scrolls.
- The stars are drawn once into two small tiles and scrolled with CSS
  transforms, so the browser's compositor moves them and no script runs per frame.
- The nebula is drawn at a quarter of the screen size and stretched, which blurs it for free.
- Theme changes tween registered CSS colours, and the sky sweeps in with one
  clip-path animation.
- Animations stop when the visitor's system asks for reduced motion.

## Run it locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder.

## Deploy

`.github/workflows/pages.yml` publishes the site on every push to `main`.
One-time setup: in the repository, go to **Settings → Pages** and set
**Source** to **GitHub Actions**. The site then appears at
`https://mycresta.github.io/crestfolio/`.
