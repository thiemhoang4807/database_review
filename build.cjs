const fs = require('fs'),
  path = require('path'),
  { createHash } = require('node:crypto'),
  esbuild = require('esbuild');
const modules = path.dirname(path.dirname(require.resolve('react')));
fs.mkdirSync('dist', { recursive: true });
for (const file of [
  'coffee.svg',
  'course.json',
  ...Object.keys(require('./static/course.json').dbs).map((db) => db + '.sql'),
]) {
  fs.copyFileSync(path.join('static', file), path.join('dist', file));
}
// Keep stable filenames for the static ZIP, but refresh cached resources
// whenever either the course, the grader or the UI changes.
function assetUrl(name) {
  const content = fs.readFileSync(path.join('dist', name));
  return '/' + name + '?v=' + createHash('sha256').update(content).digest('hex').slice(0, 12);
}
const opt = {
  bundle: true,
  external: ['/*.woff2'],
  minify: true,
  legalComments: 'eof',
  nodePaths: [modules],
  target: 'es2022',
  define: { 'process.env.NODE_ENV': '"production"' },
};
esbuild.buildSync({ ...opt, entryPoints: ['engine/worker.js'], outfile: 'dist/practice.js' });
esbuild.buildSync({
  ...opt,
  define: {
    ...opt.define,
    __COURSE_URL__: JSON.stringify(assetUrl('course.json')),
    __GRADER_URL__: JSON.stringify(assetUrl('practice.js')),
  },
  entryPoints: ['web/app.jsx'],
  outfile: 'dist/app.js',
  loader: { '.ttf': 'file' },
  assetNames: '[name]',
});
const html = fs
  .readFileSync('static/index.html', 'utf8')
  .replace('/app.js', assetUrl('app.js'))
  .replace('/app.css', assetUrl('app.css'));
fs.writeFileSync('dist/index.html', html);
esbuild.buildSync({
  ...opt,
  entryPoints: [path.join(modules, 'monaco-editor/esm/vs/editor/editor.worker.js')],
  outfile: 'dist/worker.js',
});
for (const part of ['latin', 'vietnamese', 'latin-ext'])
  fs.copyFileSync(
    path.join(modules, '@fontsource-variable/inter/files/inter-' + part + '-wght-normal.woff2'),
    'dist/' + part + '.woff2',
  );
const notices = [];
for (const name of [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  'monaco-editor',
  '@fontsource-variable/inter',
  'fflate',
]) {
  const folder = path.join(modules, name);
  const license = fs.readdirSync(folder).find((s) => /^licen[sc]e(\..+)?$/i.test(s));
  if (license) notices.push(name + '\n' + fs.readFileSync(path.join(folder, license), 'utf8'));
}
fs.writeFileSync('THIRD_PARTY.txt', notices.join('\n\n'));

fs.copyFileSync(require.resolve('sql.js/dist/sql-asm.js'), 'dist/sql-asm.js');
fs.copyFileSync('SQLJS-LICENSE.txt', 'dist/SQLJS-LICENSE.txt');
fs.copyFileSync('MonacoNotices.txt', 'dist/MonacoNotices.txt');
fs.copyFileSync('THIRD_PARTY.txt', 'dist/THIRD_PARTY.txt');
