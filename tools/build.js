// Builds the app script (ES5) and the standalone designer.html.
// npm i @babel/core @babel/preset-env core-js-bundle && node tools/build.js
const babel = require('@babel/core'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), assets = path.join(root, 'app/src/main/assets');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const source = read('web-src/app.js');

const es5 = babel.transformSync(source, { babelrc: false, configFile: false, sourceType: 'script',
  presets: [[require.resolve('@babel/preset-env'), { targets: { chrome: '30' }, modules: false }]] }).code;
fs.writeFileSync(path.join(assets, 'app.js'), '(function(){\n' + es5 + '\n})();\n');
fs.copyFileSync(require.resolve('core-js-bundle/minified.js'), path.join(assets, 'polyfills.js'));

const css = read('app/src/main/assets/style.css') +
  '#stage:after{content:"حد الشاشة";position:absolute;top:675px;left:0;right:0;border-top:2px dashed #fbbf24;color:#fbbf24;font-size:13px;pointer-events:none}\n';
fs.writeFileSync(path.join(root, 'designer.html'), `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>مصمم واجهة البيت الذكي</title>
<style>${css}</style></head><body>
<header><b class="logo">مصمم الواجهة</b><span id="clock"></span><span id="state"></span>
<button id="add">＋ عنصر</button><button id="send">إرسال</button><button id="code">رمز</button><button id="menu">⚙</button></header>
<main><div id="stage"></div></main>
<dialog id="dlg"></dialog>
<script>window.DESIGNER=true</script>
<script>
${source}</script></body></html>
`);
console.log('built');
