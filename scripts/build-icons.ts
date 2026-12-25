/** Draws the app icons from one shape: a noren whose middle panel lifts into a speech bubble. */
import { mkdirSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const out = new URL('../src/web/public/icons/', import.meta.url);

/** `scale` shrinks the drawing towards the middle, for launchers that crop to a circle. */
function icon(scale: number, corner: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${corner}" fill="#1f3763"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    <rect x="72" y="112" width="368" height="26" rx="13" fill="#c5371b"/>
    <path fill="#f7f5ee" d="M96 154h100v206a12 12 0 0 1-12 12h-76a12 12 0 0 1-12-12zM316 154h100v206a12 12 0 0 1-12 12h-76a12 12 0 0 1-12-12z"/>
    <path fill="#f7f5ee" d="M206 154h100v132a12 12 0 0 1-12 12h-20l-30 38v-38h-26a12 12 0 0 1-12-12z"/>
  </g>
</svg>
`;
}

const png = (svg: string, size: number) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();

mkdirSync(out, { recursive: true });
writeFileSync(new URL('icon.svg', out), icon(1, 112));
writeFileSync(new URL('icon-192.png', out), png(icon(1, 112), 192));
writeFileSync(new URL('icon-512.png', out), png(icon(1, 112), 512));
writeFileSync(new URL('maskable-512.png', out), png(icon(0.76, 0), 512));
writeFileSync(new URL('apple-touch-icon.png', out), png(icon(0.9, 0), 180));
