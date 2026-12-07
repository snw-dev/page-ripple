// Builds page-ripple.global.js (plain <script>, works from file://) from page-ripple.js.
// Usage: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('./page-ripple.js', import.meta.url), 'utf8');
const [banner, ...rest] = src.split('*/');
const body = rest
  .join('*/')
  .replace(/^export default ripple;\s*$/m, '')
  .replace(/^export function /gm, 'function ');
const out = `${banner}*/
// Generated from page-ripple.js by build.mjs. Do not edit. Exposes window.PageRipple.
(function () {${body.replace(/\n(?=.)/g, '\n  ')}
  window.PageRipple = { ripple, attachRipple };
})();
`;
writeFileSync(new URL('./page-ripple.global.js', import.meta.url), out);
console.log('Wrote page-ripple.global.js');
