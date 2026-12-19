// Loads the browser scripts into one vm context so the engine can be tested in Node.
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');

function sharedHelpers(){
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const a = html.indexOf('function rng(text){'), b = html.indexOf('function talk(code');
  if (a < 0 || b < a) throw new Error('rng/shuffled not found in index.html');
  return html.slice(a, b);
}

function load(files){
  const ctx = vm.createContext({console, Date, Math, JSON, Array, Object, Map, Set, Error});
  const src = [sharedHelpers(), ...files.map(f => fs.readFileSync(path.join(root, f), 'utf8'))]
    .join('\n').replace(/^(const|let) /gm, 'var ');
  vm.runInContext(src, ctx, {filename: 'barcadia-bundle.js'});
  return ctx;
}
module.exports = {load};
