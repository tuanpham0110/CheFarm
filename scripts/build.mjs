import { readFileSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Script } from 'node:vm';
const read = (p, encoding = 'utf8') => readFileSync(new URL('../' + p, import.meta.url), encoding);
export const modules = JSON.parse(read('src/order.json'));
export function page(dev = false, village = false) {
  const fonts = [
    ['N', 'nunito.woff'],
    ['B', 'bevan.woff2'],
  ];
  const fontData = fonts.map(([name, file]) => [name, read('assets/' + file, 'base64')]);
  const boot = `'use strict';
  for (const [name,data] of ${JSON.stringify(fontData)}) {
    const face=new FontFace(name, Uint8Array.from(atob(data), c=>c.charCodeAt(0)))
    document.fonts.add(face)
    face.load().catch(e=>console.warn('Font',name,e))
  }`;
  const files = modules.map((file) => "'use strict';\n// src/" + file + '\n' + read('src/' + file));
  const combined = [boot, ...files].join('\n;\n');
  new Script(combined, { filename: 'che-farm.js' });
  const styles = dev
    ? '<link rel="stylesheet" href="/src/style.css">'
    : '<style>\n' + read('src/style.css') + '\n</style>';
  const scripts = dev
    ? '<script>' +
      boot +
      '</script>\n' +
      modules.map((file) => '<script src="/src/' + file + '"></script>').join('\n')
    : '<script>\n' + combined + '\n</script>';
  const credits = fonts
    .map(([, file]) => read('assets/' + file.split('.')[0] + '-OFL.txt'))
    .join('\n')
    .replaceAll('--', '—');
  const template = read('src/index.html').replace(
    '<html lang="vi">',
    village ? '<html lang="vi" data-village>' : '<html lang="vi">',
  );
  for (const token of ['<!-- styles -->', '<!-- scripts -->'])
    if (template.split(token).length !== 2) throw Error('Missing or duplicate ' + token);
  return template
    .replace(
      'data:icon-placeholder',
      village ? '/farmer.png' : 'data:image/png;base64,' + read('assets/farmer.png', 'base64'),
    )
    .replace(
      '<!-- icon -->',
      '<link rel="icon" type="image/png" href="data:image/png;base64,' +
        read('assets/farmer.png', 'base64') +
        '">',
    )
    .replace('<!-- styles -->', () => styles)
    .replace('<!-- scripts -->', () => scripts + '\n<!--\n' + credits + '\n-->');
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const out = new URL('../dist/', import.meta.url);
  mkdirSync(out, { recursive: true });
  const html = page(false, process.argv.includes('--village'));
  writeFileSync(new URL('index.html', out), html);
  if (process.argv.includes('--village')) {
    for (const name of ['farmer.png', 'che-farm.png'])
      copyFileSync(new URL('../assets/' + name, import.meta.url), new URL(name, out));
  }
  console.log(fileURLToPath(out) + 'index.html', Buffer.byteLength(html), 'bytes');
}
