'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

for (const lang of ['zh-CN', 'en']) {
  const scope = vm.createContext({document: {documentElement: {lang}}});
  for (const file of ['presets.js', 'poster.js'])
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), scope);
  const labels = [];
  let target;
  const noop = () => {};
  Object.assign(scope, {
    ...Object.fromEntries(['sin', 'floor', 'round'].map(x => [x, Math[x]])),
    drawStars: noop, flare: noop, renderPlanet: noop,
    stampQR: (_, url) => { target = url; }
  });
  const ctx = {
    save: noop, restore: noop, fillRect: noop,
    createLinearGradient: () => ({addColorStop: noop}),
    measureText: s => ({width: s.length * 10}),
    fillText: s => labels.push(s)
  };
  const canvas = {getContext: () => ctx};
  const state = vm.runInContext('defaults()', scope);
  const link = scope.shareURL(state);
  for (const [format, page, seconds] of [
    [0, 0, null], [1, 0, null], ...Array.from({length: 5}, (_, i) => [2, i, null]),
    [3, 0, null], [3, 0, 0], [3, 0, 6], [3, 0, 11]
  ]) {
    for (const signature of [undefined, 'Mira ✦ 星', 'AI ATLAS · Kingmen', '']) {
      labels.length = 0;
      target = null;
      scope.compose(canvas, state, format, page, true, seconds, false, signature);
      assert.equal(labels.filter(s => /Kingmen|Mira/.test(s)).length, signature ? 1 : 0);
      if (signature) assert.ok(labels.includes(signature));
      assert.equal(target, seconds === null ? link : null);
      assert.equal(scope.shareURL({...state, signature}), link);
    }
  }
}
console.log('Verified optional credits across both languages, every slide and clip frames.');
