// Run: node tests/text-engine.test.js
var assert = require('assert');
var TE = require('../js/text-engine.js');

function typed(keys) {
  var e = new TE.Engine();
  keys.forEach(function (k) { e.press(k); });
  return e;
}

var tests = {
  'left hand: space, then L-Y without Q V X Z': function () {
    assert.strictEqual(TE.HAND_OFFSET.left, 12);
    assert.strictEqual(typed([12]).getText(), ' ');
    var left = TE.KEYMAP.slice(13).map(function (k) { return k.char; }).join('');
    assert.strictEqual(left, 'LMNOPRSTUWY');
    assert.strictEqual(typed([12 + 1, 12 + 4, 12 + 10]).getText(), 'LOW');
  },
  'first key is space, then A-K': function () {
    assert.strictEqual(TE.KEYMAP.length, 24);
    assert.strictEqual(typed([0]).getText(), ' ');
    assert.strictEqual(typed([1, 2, 11]).getText(), 'ABK');
  },
  'each tap types immediately (no multi-tap)': function () {
    assert.strictEqual(typed([1, 1, 1]).getText(), 'AAA');
  },
  'word count': function () {
    assert.strictEqual(typed([]).wordCount(), 0);
    assert.strictEqual(typed([0, 0]).wordCount(), 0);
    assert.strictEqual(typed([1, 2]).wordCount(), 1);
    assert.strictEqual(typed([1, 0, 2, 0, 0, 3, 0]).wordCount(), 3);
  },
  'backspace and clear': function () {
    var e = typed([1, 0, 2]);
    e.backspace();
    assert.strictEqual(e.getText(), 'A ');
    assert.strictEqual(e.wordCount(), 1);
    e.clear();
    assert.strictEqual(e.getText(), '');
  },
};

var failed = 0;
Object.keys(tests).forEach(function (name) {
  try { tests[name](); console.log('ok   ' + name); }
  catch (err) { failed++; console.log('FAIL ' + name + '\n     ' + err.message); }
});
console.log(failed ? failed + ' failed' : 'all passed');
process.exit(failed ? 1 : 0);
