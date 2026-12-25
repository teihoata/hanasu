/** Draws the app icons from one shape: a noren whose middle panel lifts into a speech bubble. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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

// The native apps, once their projects exist.
const root = new URL('../', import.meta.url);
const save = (path: string, data: Uint8Array) => {
  const file = new URL(path, root);
  if (existsSync(file)) writeFileSync(file, data);
};
/** The icon on the page colour, for the launch screen. */
const splash = (width: number, height: number) => {
  const side = Math.round(Math.min(width, height) * 0.3);
  const inner = icon(1, 112).replace('<svg ', `<svg x="${(width - side) / 2}" y="${(height - side) / 2}" width="${side}" height="${side}" `);
  return new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#f2f0e9"/>${inner}</svg>`)
    .render()
    .asPng();
};

const res = 'android/app/src/main/res/';
for (const [density, scale] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]] as const) {
  save(`${res}mipmap-${density}/ic_launcher.png`, png(icon(1, 112), 48 * scale));
  save(`${res}mipmap-${density}/ic_launcher_round.png`, png(icon(0.76, 256), 48 * scale));
  save(`${res}mipmap-${density}/ic_launcher_foreground.png`, png(icon(0.6, 0), 108 * scale));
}
for (const dir of ['', '-port-mdpi', '-port-hdpi', '-port-xhdpi', '-port-xxhdpi', '-port-xxxhdpi', '-land-mdpi', '-land-hdpi', '-land-xhdpi', '-land-xxhdpi', '-land-xxxhdpi']) {
  const path = `${res}drawable${dir}/splash.png`;
  const file = new URL(path, root);
  if (!existsSync(file)) continue;
  // PNG width and height sit at bytes 16 and 20.
  const old = readFileSync(file);
  save(path, splash(old.readUInt32BE(16), old.readUInt32BE(20)));
}
const assets = 'ios/App/App/Assets.xcassets/';
save(`${assets}AppIcon.appiconset/AppIcon-512@2x.png`, png(icon(0.9, 0), 1024));
for (const suffix of ['', '-1', '-2']) save(`${assets}Splash.imageset/splash-2732x2732${suffix}.png`, splash(2732, 2732));
