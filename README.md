# page-ripple

Make the **whole page** ripple like water, from any point: the header, text, images, canvases,
everything. One small file, no dependencies, MIT licence.

**Live demo:** https://snw.com.au/demos/ripple (or just open `demo/index.html` in your browser).

## Use it

Copy `page-ripple.js` into your project (types in `page-ripple.d.ts`), then:

```js
import { ripple, attachRipple } from './page-ripple.js';

// Ripple on every click
attachRipple();

// Or on right-click, replacing the browser menu
attachRipple({ on: 'contextmenu', preventDefault: true });

// Or from your own code, at any viewport point
button.addEventListener('click', (e) => ripple(e.clientX, e.clientY, { strength: 80 }));
```

Plain `<script>`, no modules or server needed (works from `file://` too):

```html
<script src="page-ripple.global.js"></script>
<script>
  PageRipple.attachRipple();
</script>
```

`page-ripple.global.js` is generated from `page-ripple.js` with `node build.mjs`; edit the
module and rebuild, never the global file.

## Options

| Option          | Default     | What it does                                                         |
| --------------- | ----------- | -------------------------------------------------------------------- |
| `strength`      | `60`        | Largest pixel offset at the start of the ripple.                     |
| `duration`      | `1100`      | Length of the ripple in ms.                                          |
| `rings`         | `5`         | Number of wave crests.                                               |
| `target`        | `<html>`    | Element to ripple. The default ripples the whole page.               |
| `reducedMotion` | `'respect'` | Skips the ripple for visitors who ask for less motion. `'ignore'` always plays. |

`attachRipple()` also takes `on` (event name, default `'click'`) and `preventDefault`
(default `false`), and returns a function that removes the listener.

`ripple()` returns a promise that resolves when the ripple ends. Starting a new ripple cancels
the one in progress.

## How it works

It's custom code, not three.js or WebGL. It uses two things every browser already has, so there
are no libraries to load.

1. **A wave picture.** One small (256×256) image of rings is painted once on a hidden canvas.
   Each pixel's red and green values say which way and how far to nudge the page at that spot;
   grey (128) means "stay put".
2. **A built-in SVG filter.** `feDisplacementMap` shifts every pixel of the page according to
   that picture. It's applied with CSS `filter: url(#...)`.
3. **Animation.** About 60 times a second the wave grows outward from the click point while the
   strength fades. After about a second it reaches zero and the filter is removed.
4. **Whole page.** The filter goes on `<html>`, so text, images, canvases and WebGL scenes all
   bend together. The root element is the one place a CSS filter doesn't make
   `position: fixed` children (sticky headers, overlays) scroll with the page, so they ripple in
   place along with everything else.

## Notes

- Browsers:
  - Chromium (Chrome, Edge): full support.
  - Firefox: ignores filters on `<html>`, so each top-level element of `<body>` is filtered
    instead; the page background itself stays still.
  - Safari: support for `feImage` in CSS filters is patchy, so test there before relying on it.
- If your site has a Content Security Policy, the wave map is a `data:` image, so `img-src`
  needs `data:`. The filter is set as an inline style, so `style-src` needs `'unsafe-inline'`
  (or set the filter from a stylesheet class instead).
- Filtering a very long page is work for the browser for the length of the ripple. It's a one-off
  effect, not something to run constantly.

## Licence

MIT. See `LICENSE`. Made by [SNW Labs](https://snw.com.au), with assistance from @bellidux-dev
