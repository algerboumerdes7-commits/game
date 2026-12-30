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

const css = read('app/src/main/assets/style.css') + read('web-src/designer.css');
fs.writeFileSync(path.join(root, 'designer.html'), `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>مصمم واجهة البيت الذكي</title>
<style>${css}</style></head><body>
<header><b class="logo">مصمم الواجهة</b><span id="clock"></span><span id="devs"></span><button id="devsBtn">اللوحات</button>
<span class="seg"><button id="land">▭ أفقي</button><button id="port">▯ عمودي</button></span>
<span class="seg" dir="ltr"><button id="zout" title="تصغير">−</button><button id="zfit" title="ملاءمة النافذة"><span id="zval"></span></button><button id="zin" title="تكبير">＋</button></span>
<span class="seg"><button id="gridBtn" title="إظهار أو إخفاء الشبكة"># شبكة</button><select id="gridSize" title="حجم المربع"><option>10</option><option>20</option><option>40</option></select></span>
<button id="add">＋ عنصر</button><button id="send">إرسال</button><button id="code">رمز</button><button id="simMode" class="mode-pill">تحرير</button><button id="menu">⚙</button></header>
<main id="work"><div id="zoombox"><div id="phone"><div id="screen"><div id="bar">لوحة البيت الذكي</div><div id="tabs"></div><div id="stage"></div></div></div></div></main>
<dialog id="dlg"></dialog>
<script>window.DESIGNER=true</script>
<script>
${source}</script></body></html>
`);
console.log('built');
