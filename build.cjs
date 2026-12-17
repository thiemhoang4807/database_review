const fs = require('fs'),
  path = require('path'),
  esbuild = require('esbuild');
const modules = path.dirname(path.dirname(require.resolve('react')));
fs.mkdirSync('dist', { recursive: true });
for (const file of ['index.html', 'coffee.svg', 'course.json', 'QLRESORT.sql', 'QLTUTHIEN.sql']) {
  fs.copyFileSync(path.join('static', file), path.join('dist', file));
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
esbuild.buildSync({
  ...opt,
  entryPoints: ['web/app.jsx'],
  outfile: 'dist/app.js',
  loader: { '.ttf': 'file' },
  assetNames: '[name]',
});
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

esbuild.buildSync({ ...opt, entryPoints: ['engine/worker.js'], outfile: 'dist/practice.js' });
fs.copyFileSync(require.resolve('sql.js/dist/sql-asm.js'), 'dist/sql-asm.js');
fs.copyFileSync('SQLJS-LICENSE.txt', 'dist/SQLJS-LICENSE.txt');
fs.copyFileSync('MonacoNotices.txt', 'dist/MonacoNotices.txt');
fs.copyFileSync('THIRD_PARTY.txt', 'dist/THIRD_PARTY.txt');
