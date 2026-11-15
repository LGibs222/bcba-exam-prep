// Loads the app's MODULES object wherever this app keeps it:
// src/data/modules.js, src/data/questions.js, or inline in src/App.jsx.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const EXPORTS = /export const MODULES\b|export \{[^}]*\bMODULES\b/;
exports.loadModules = async root => {
  for (const f of ['src/data/modules.js', 'src/data/questions.js']) {
    const p = path.join(root, f);
    if (fs.existsSync(p) && EXPORTS.test(fs.readFileSync(p, 'utf8'))) return (await import(pathToFileURL(p).href)).MODULES;
  }
  const src = fs.readFileSync(path.join(root, 'src/App.jsx'), 'utf8').replace(/\r\n/g, '\n');
  const at = src.indexOf('const MODULES = '), st = src.indexOf('{', at), en = src.indexOf('\n};', st);
  return new Function('return ' + src.slice(st, en + 2))();
};
