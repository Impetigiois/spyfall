// node tests/run.js  — runs every tests/*.test.js; each file calls global test(name, fn).
const fs = require('fs'), path = require('path');
let passed = 0, failed = 0, current = '';
global.test = (name, fn) => {
  try { fn(); passed++; }
  catch (e) { failed++; console.log(`FAIL ${current} › ${name}\n  ${e && e.message}`); }
};
for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js')).sort()) {
  current = f;
  try { require(path.join(__dirname, f)); }
  catch (e) { failed++; console.log(`FAIL ${f} (load)\n  ${e && e.message}`); }
}
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
