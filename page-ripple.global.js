/*!
 * page-ripple: make the whole page ripple like water, from any point.
 * MIT licence. No dependencies. https://snw.com.au/demos/ripple
 *
 * How it works: one radial "wave" image is drawn on a canvas once and used as the map for an
 * SVG feDisplacementMap filter. Each frame the wave grows outward from the click point and its
 * strength fades to zero. The filter goes on <html> by default: the root element is the one
 * place a CSS filter does not turn position:fixed children (sticky headers) relative, so the
 * whole page, fixed bits included, ripples together.
 */
// Generated from page-ripple.js by build.mjs. Do not edit. Exposes window.PageRipple.
(function () {

  const NS = 'http://www.w3.org/2000/svg';
  const FILTER_ID = 'page-ripple-filter';

  const DEFAULTS = {
    /** Largest pixel offset at the start of the ripple. */
    strength: 60,
    /** Length of the ripple in ms. */
    duration: 1100,
    /** Number of wave crests. */
    rings: 5,
    /** Element to ripple. Defaults to <html> (the whole page). */
    target: null,
    /** 'respect' skips the ripple when the visitor asks for reduced motion; 'ignore' always plays. */
    reducedMotion: 'respect',
  };

  const maps = new Map();
  let svg = null;
  let running = 0;

  /** Radial wave as a displacement map: R/G = outward push (128 = none), neutral at the edges. */
  function waveMap(rings) {
    if (maps.has(rings)) return maps.get(rings);
    const size = 256;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const dx = (x + 0.5) / size - 0.5;
        const dy = (y + 0.5) / size - 0.5;
        const d = Math.hypot(dx, dy) * 2; // 0 centre .. 1 edge
        // Crests strongest towards the leading edge, nothing at the centre or past the edge.
        const env = d >= 1 ? 0 : Math.sin(Math.PI * d) * d;
        const wave = Math.sin(d * Math.PI * rings) * env;
        const nx = d ? dx / (d / 2) : 0;
        const ny = d ? dy / (d / 2) : 0;
        const i = (y * size + x) * 4;
        img.data[i] = 128 + 127 * wave * nx;
        img.data[i + 1] = 128 + 127 * wave * ny;
        img.data[i + 2] = 128;
        img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const url = c.toDataURL();
    maps.set(rings, url);
    return url;
  }

  function filterEl() {
    if (svg && svg.isConnected) return svg;
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    // A neutral grey flood under the wave image keeps everything outside the wave still.
    svg.innerHTML = `<filter id="${FILTER_ID}" x="0" y="0" width="100%" height="100%"
        filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feFlood flood-color="rgb(128,128,128)" result="flat"/>
      <feImage result="wave" preserveAspectRatio="none"/>
      <feMerge result="map"><feMergeNode in="flat"/><feMergeNode in="wave"/></feMerge>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
    document.body.append(svg);
    return svg;
  }

  /**
   * Ripple the page from a point in viewport coordinates (e.g. a MouseEvent's clientX/clientY).
   * Starting a new ripple cancels one in progress. Returns a promise that resolves when it ends.
   * @param {number} x
   * @param {number} y
   * @param {Partial<typeof DEFAULTS>} [options]
   * @returns {Promise<void>}
   */
  function ripple(x, y, options = {}) {
    if (typeof window === 'undefined') return Promise.resolve();
    const o = { ...DEFAULTS, ...options };
    if (o.reducedMotion === 'respect' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return Promise.resolve();
    }
    const root = document.documentElement;
    const target = o.target || root;
    const f = filterEl();
    const img = f.querySelector('feImage');
    const disp = f.querySelector('feDisplacementMap');
    img.setAttribute('href', waveMap(o.rings));

    // Filter user space starts at the target's top-left; for <html> that's the document origin.
    let cx = x;
    let cy = y;
    if (target === root) {
      cx += scrollX;
      cy += scrollY;
    } else {
      const box = target.getBoundingClientRect();
      cx -= box.left;
      cy -= box.top;
    }

    const reach = Math.hypot(innerWidth, innerHeight) * 1.3;
    const start = performance.now();
    const id = ++running;
    const previous = target.style.filter;
    target.style.filter = `url(#${FILTER_ID})`;

    return new Promise((resolve) => {
      const step = (now) => {
        if (id !== running) {
          resolve();
          return;
        }
        const p = Math.min(1, (now - start) / o.duration);
        const r = Math.max(1, reach * (1 - Math.pow(1 - p, 2)));
        img.setAttribute('x', String(cx - r));
        img.setAttribute('y', String(cy - r));
        img.setAttribute('width', String(r * 2));
        img.setAttribute('height', String(r * 2));
        disp.setAttribute('scale', String(o.strength * Math.pow(1 - p, 1.5)));
        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          target.style.filter = previous;
          resolve();
        }
      };
      requestAnimationFrame(step);
    });
  }

  /**
   * Ripple on an event, e.g. every click or right-click. Returns a function that removes it.
   * @param {{ on?: string, preventDefault?: boolean } & Partial<typeof DEFAULTS>} [options]
   * @returns {() => void}
   */
  function attachRipple(options = {}) {
    const { on = 'click', preventDefault = false, ...rest } = options;
    const handler = (e) => {
      if (preventDefault) e.preventDefault();
      ripple(e.clientX, e.clientY, rest);
    };
    document.addEventListener(on, handler);
    return () => document.removeEventListener(on, handler);
  }


  window.PageRipple = { ripple, attachRipple };
})();
