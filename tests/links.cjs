'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const scope = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'presets.js'), 'utf8'), scope);
const {encodeSky, decodeSky} = scope;
const codes = new Set();
for (let answer = 0; answer < 12; answer++)
  for (let palette = 0; palette < 4; palette++)
    for (let font = 0; font < 2; font++)
      for (let style = 0; style < 36; style++) {
        const state = {answer, palette, font, style};
        const code = encodeSky(state);
        assert.equal(encodeSky({...state, extra: 'ignored'}), code);
        assert.deepEqual({...decodeSky(code)}, state);
        codes.add(code);
      }
assert.equal(codes.size, 3456);
assert.equal(decodeSky('#s1-12').palette, 2);
for (const invalid of ['', '#v1-zzzz', '#v1-0000-extra', '#v1-0400', '#v1-0020', '#v1-0000?x']) {
  assert.equal(decodeSky(invalid), null);
}
assert.throws(() => encodeSky({answer:0,palette:0,font:-1,style:0}));
console.log('Verified '+codes.size+' unique share links and malformed input handling.');
