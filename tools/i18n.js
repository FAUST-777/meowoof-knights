// 多語系工具：node tools/i18n.js
//   1. 收集所有要翻譯的字串（js/*.js 裡含中文的字串常數＋data.js 的資料文字）
//   2. 列出 lang/en.js 還沒翻的（--missing 只列出）
//   3. 用 OpenCC（繁→簡）產生 lang/zh-CN.js（第一次會在暫存資料夾建 venv 裝 opencc-python-reimplemented）
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const ROOT = path.join(__dirname, '..');
global.window = global; global.navigator = {}; global.localStorage = { getItem: () => null }; global.document = { documentElement: {} };
require(path.join(ROOT, 'js/i18n.js')); require(path.join(ROOT, 'js/data.js'));
const CJK = /[㐀-鿿＀-￯]/;
const keys = new Set();
(function walk(o) {
  if (typeof o === 'string') { if (CJK.test(o)) keys.add(o); return; }
  if (Array.isArray(o)) { o.forEach(walk); return; }
  if (o && typeof o === 'object') Object.values(o).forEach(walk);
})(G.D);
for (const dir of ['js', 'abyss/js']) for (const f of fs.readdirSync(path.join(ROOT, dir))) { // 第 112 輪：深淵下潛（abyss/js）也掃
  if (!f.endsWith('.js') || f === 'bgm.js') continue;
  const src = fs.readFileSync(path.join(ROOT, dir, f), 'utf8').split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { const s = m[1].replace(/\\n/g, '\n').replace(/\\'/g, "'"); if (CJK.test(s) && !s.includes('${')) keys.add(s); }
  for (const m of src.matchAll(/t\(\s*'((?:[^'\\\n]|\\.)*)'/g)) keys.add(m[1]);
  if (dir !== 'js') for (const m of src.matchAll(/"n":\s*"([^"]*)"/g)) if (CJK.test(m[1])) keys.add(m[1]); // 零件名稱（JSON 雙引號）
}
const list = [...keys].filter(k => CJK.test(k)).sort();
require(path.join(ROOT, 'lang/en.js'));
if (fs.existsSync(path.join(ROOT, 'lang/home-decor.js'))) require(path.join(ROOT, 'lang/home-decor.js')); // 第 65 輪：家園裝潢的翻譯另外放在這個檔
const en = (G.I18N && G.I18N.en) || {};
const missing = list.filter(k => en[k] == null);
console.log('keys', list.length, 'en', Object.keys(en).length, 'missing', missing.length);
if (process.argv.includes('--missing')) { fs.writeFileSync(path.join(os.tmpdir(), 'mk-missing.json'), JSON.stringify(missing, null, 1)); console.log(missing.map(s => JSON.stringify(s)).join('\n')); process.exit(0); }
const VENV = path.join(os.tmpdir(), 'nf-opencc');
if (!fs.existsSync(path.join(VENV, 'bin/python'))) cp.execSync(`python3 -m venv "${VENV}" && "${VENV}/bin/pip" install -q opencc-python-reimplemented`, { stdio: 'inherit' });
const tmp = path.join(os.tmpdir(), 'mk-keys.json'); fs.writeFileSync(tmp, JSON.stringify(list));
const out = cp.execFileSync(path.join(VENV, 'bin/python'), ['-c', `import json,sys
from opencc import OpenCC
cc=OpenCC('t2s'); d=json.load(open(sys.argv[1],encoding='utf-8'))
print(json.dumps({k:cc.convert(k) for k in d},ensure_ascii=False))`, tmp], { maxBuffer: 1 << 26 }).toString();
fs.writeFileSync(path.join(ROOT, 'lang/zh-CN.js'), `// 简体中文（由 tools/i18n.js 从繁中自动转换，不要手改）\nwindow.G = window.G || {}; G.I18N = G.I18N || {};\nG.I18N['zh-CN'] = ${JSON.stringify(JSON.parse(out), null, 0).replace(/","/g, '",\n"')};\n`);
console.log('zh-CN written');
