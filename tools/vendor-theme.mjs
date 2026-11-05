import fs from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const copies = {
  '@fortawesome/fontawesome-free/css/all.min.css': 'fontawesome/css/all.min.css',
  '@fortawesome/fontawesome-free/webfonts': 'fontawesome/webfonts',
  'tocbot/dist/tocbot.css': 'tocbot/tocbot.min.css',
  'tocbot/dist/tocbot.min.js': 'tocbot/tocbot.min.js',
  'simple-jekyll-search/dest/simple-jekyll-search.min.js': 'search.min.js',
  'dayjs/dayjs.min.js': 'dayjs/dayjs.min.js',
  'dayjs/locale/en.js': 'dayjs/locale/en.js',
  'dayjs/locale/zh.js': 'dayjs/locale/zh.js',
  'dayjs/plugin/relativeTime.js': 'dayjs/plugin/relativeTime.js',
  'dayjs/plugin/localizedFormat.js': 'dayjs/plugin/localizedFormat.js',
  'glightbox/dist/css/glightbox.min.css': 'glightbox/glightbox.min.css',
  'glightbox/dist/js/glightbox.min.js': 'glightbox/glightbox.min.js',
  'loading-attribute-polyfill/dist/loading-attribute-polyfill.css': 'lazy/loading-attribute-polyfill.min.css',
  'loading-attribute-polyfill/dist/loading-attribute-polyfill.umd.js': 'lazy/loading-attribute-polyfill.umd.min.js',
  'clipboard/dist/clipboard.min.js': 'clipboard.min.js'
};
for (const [source, target] of Object.entries(copies)) {
  const output = path.join(root, 'assets/vendor/chirpy', target);
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.cp(path.join(root, 'node_modules', source), output, { recursive: true });
}
for (const [family, weights] of Object.entries({ lato: [300, 400], 'source-sans-pro': [400, 600, 700, 900] })) {
  const output = path.join(root, 'assets/vendor/chirpy/fonts');
  await fs.mkdir(output, { recursive: true });
  for (const weight of weights) {
    await fs.copyFile(path.join(root, `node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff2`), path.join(output, `${family}-${weight}.woff2`));
  }
}
const packages = ['@fortawesome/fontawesome-free','tocbot','simple-jekyll-search','dayjs','glightbox','loading-attribute-polyfill','clipboard','@fontsource/lato','@fontsource/source-sans-pro'];
for (const pkg of packages) {
  const source = path.join(root, 'node_modules', pkg);
  const files = await fs.readdir(source);
  const license = files.find(file => /^(license|ofl)(\.|$)/i.test(file));
  if (!license) throw new Error(`Missing license: ${pkg}`);
  const output = path.join(root, 'assets/vendor/chirpy/licenses');
  await fs.mkdir(output, { recursive: true });
  await fs.copyFile(path.join(source, license), path.join(output, pkg.replaceAll('/', '-') + '.txt'));
}
console.log('Vendored Chirpy dependencies and licenses.');
