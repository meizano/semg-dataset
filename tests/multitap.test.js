// Run: node tests/multitap.test.js
var assert = require('assert');
var MT = require('../js/multitap.js');
var E = MT.MultiTapEngine;

var tests = {
  'same key cycles letters': function () {
    var e = new E({ mode: 'lower' });
    e.press(1, 0); e.press(1, 100); e.press(1, 200);
    assert.strictEqual(e.getPending(), 'c');
    assert.strictEqual(e.getText(), '');
  },
  'cycling wraps around': function () {
    var e = new E({ mode: 'lower' });
    for (var i = 0; i < 5; i++) e.press(1, i * 100);
    assert.strictEqual(e.getPending(), 'a');
  },
  'timeout commits pending': function () {
    var e = new E({ mode: 'lower' });
    e.press(1, 0); e.press(1, 100);
    assert.strictEqual(e.tick(500), false);
    assert.strictEqual(e.tick(1000), true);
    assert.strictEqual(e.getText(), 'b');
    assert.strictEqual(e.getPending(), '');
  },
  'same key after timeout starts a new letter': function () {
    var e = new E({ mode: 'lower' });
    e.press(1, 0); e.press(1, 1000);
    assert.strictEqual(e.getText(), 'a');
    assert.strictEqual(e.getPending(), 'a');
  },
  'different key commits pending': function () {
    var e = new E({ mode: 'lower' });
    e.press(1, 0); e.press(2, 100);
    assert.strictEqual(e.getText(), 'a');
    assert.strictEqual(e.getPending(), 'd');
  },
  'capNext capitalises only the first letter': function () {
    var e = new E();
    e.press(3, 0); e.tick(2000);
    e.press(3, 3000); e.tick(5000);
    assert.strictEqual(e.getText(), 'Gg');
  },
  'shift cycles Abc -> ABC -> abc -> Abc': function () {
    var e = new E();
    assert.strictEqual(e.getModeLabel(), 'Abc');
    e.press(11, 0); assert.strictEqual(e.getModeLabel(), 'ABC');
    e.press(11, 10); assert.strictEqual(e.getModeLabel(), 'abc');
    e.press(11, 20); assert.strictEqual(e.getModeLabel(), 'Abc');
  },
  'backspace cancels pending, then deletes committed': function () {
    var e = new E({ mode: 'lower' });
    e.press(1, 0); e.tick(2000);
    e.press(2, 3000);
    e.press(9, 3100);
    assert.strictEqual(e.getText(), 'a');
    assert.strictEqual(e.getPending(), '');
    e.press(9, 3200);
    assert.strictEqual(e.getText(), '');
  },
  'space commits pending and adds a space': function () {
    var e = new E({ mode: 'lower' });
    e.press(1, 0); e.press(10, 100);
    assert.strictEqual(e.getText(), 'a ');
  },
  'types HELLO WORLD': function () {
    var e = new E({ mode: 'upper' });
    var t = 0;
    function word(seq) { // seq: [[key, taps], ...]
      seq.forEach(function (s) {
        for (var i = 0; i < s[1]; i++) { e.press(s[0], t); t += 100; }
        t += 1000; e.tick(t);
      });
    }
    word([[3, 2], [2, 2], [4, 3], [4, 3], [5, 3]]);
    e.press(10, t); t += 100;
    word([[8, 1], [5, 3], [6, 3], [4, 3], [2, 1]]);
    assert.strictEqual(e.getText(), 'HELLO WORLD');
  },
  'pending hint marks the current character': function () {
    var e = new E({ mode: 'lower' });
    e.press(1, 0); e.press(1, 100);
    assert.strictEqual(e.getPendingHint(), 'a [b] c 2');
  },
};

var failed = 0;
Object.keys(tests).forEach(function (name) {
  try { tests[name](); console.log('ok   ' + name); }
  catch (err) { failed++; console.log('FAIL ' + name + '\n     ' + err.message); }
});
console.log(failed ? failed + ' failed' : 'all passed');
process.exit(failed ? 1 : 0);
