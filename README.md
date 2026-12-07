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

1. A radial "wave" image is drawn once on a canvas: its red and green channels say how far to
   push each pixel outwards (128 means "don't move").
2. That image feeds an SVG `feDisplacementMap` filter, applied with CSS `filter: url(#...)`.
3. Each animation frame the wave image grows outward from the click point and the displacement
   strength fades to zero.
4. The filter goes on `<html>`. The root element is the one place a CSS filter doesn't make
   `position: fixed` children (sticky headers, overlays) scroll with the page, so they ripple in
   place along with everything else.

## Notes

- Built and tested in Chromium (Chrome, Edge). SVG filters on HTML also work in Firefox; Safari's
  support for `feImage` in CSS filters is patchy, so test there before relying on it.
- If your site has a Content Security Policy, the wave map is a `data:` image, so `img-src`
  needs `data:`. The filter is set as an inline style, so `style-src` needs `'unsafe-inline'`
  (or set the filter from a stylesheet class instead).
- Filtering a very long page is work for the browser for the length of the ripple. It's a one-off
  effect, not something to run constantly.

## Licence

MIT. See `LICENSE`. Made by [SNW Labs](https://snw.com.au).
