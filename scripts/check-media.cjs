// Checks src/lessonMedia.jsx against the content: every media key must name a
// real module + concept title, and a diagram's `steps` (and `focus`) must have
// one entry per screen of that concept. Run after editing media or lesson plans.
const fs = require('fs'), path = require('path');
const { loadModules } = require('./load-modules.cjs');
const root = path.join(__dirname, '..');
(async () => {
  const M = await loadModules(root);
  const plans = JSON.parse(fs.readFileSync(path.join(root, 'src/data/lessonPlans.json'), 'utf8'));
  const m = fs.readFileSync(path.join(root, 'src/lessonMedia.jsx'), 'utf8').replace(/\r\n/g, '\n');
  const consts = Object.fromEntries([...m.matchAll(/^const (\w+) = (['"])(.+)\2$/gm)].map(x => [x[1], x[3]]));
  const re = /\[`\$\{(\w+)\}::([^`]+)`\]: \{([\s\S]*?)\n  \},/g;
  let x, n = 0, bad = 0;
  while ((x = re.exec(m))) {
    n++;
    const dom = consts[x[1]], title = x[2];
    const i = (M[dom]?.concepts || []).findIndex(c => c.title === title);
    const nb = i < 0 ? -1 : plans[dom][i].beats.length;
    if (!/Diagram:/.test(x[3])) { if (i < 0) { bad++; console.log(`MISMATCH ${dom} | ${title}: no such concept`); } continue; } // photo only
    const steps = (x[3].match(/steps: (\[[^\]]*\])/) || [])[1];
    const k = steps ? JSON.parse(steps).length : -1;
    const f = x[3].match(/focus: (\[.*?\]), finalStep/);
    const fk = f ? JSON.parse(f[1]).length : nb;
    if (i < 0 || k !== nb || fk !== nb) { bad++; console.log(`MISMATCH ${dom} | ${title}: concept ${i}, steps ${k}, focus ${fk}, screens ${nb}`); }
  }
  console.log(`media entries ${n}, problems ${bad}`);
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
