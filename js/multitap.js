/**
 * multitap.js
 * DOM-free, phone-style multi-tap text engine for the 12-segment finger keyboard.
 *
 * Key index = finger * 3 + segment (segment 0 = tip, 1 = middle, 2 = base):
 *
 *            tip        middle      base
 *   index   .,?!'1      ABC2        DEF3
 *   middle  GHI4        JKL5        MNO6
 *   ring    PQRS7       TUV8        WXYZ9
 *   little  DEL         SPACE       Shift (Abc -> ABC -> abc)
 *
 * Works as a browser global (window.MultiTap) and as a Node module.
 */
(function (root) {
  var KEYMAP = [
    { label: '.,?!', chars: ".,?!'1" },
    { label: 'ABC',  chars: 'abc2' },
    { label: 'DEF',  chars: 'def3' },
    { label: 'GHI',  chars: 'ghi4' },
    { label: 'JKL',  chars: 'jkl5' },
    { label: 'MNO',  chars: 'mno6' },
    { label: 'PQRS', chars: 'pqrs7' },
    { label: 'TUV',  chars: 'tuv8' },
    { label: 'WXYZ', chars: 'wxyz9' },
    { label: 'DEL',  action: 'backspace' },
    { label: 'SPACE', action: 'space' },
    { label: 'Abc',  action: 'shift' },
  ];

  // Shift cycles in this order. 'capNext' capitalises only the next letter.
  var MODES = ['capNext', 'upper', 'lower'];
  var MODE_LABELS = { capNext: 'Abc', upper: 'ABC', lower: 'abc' };

  function isLetter(ch) { return /[a-z]/i.test(ch); }

  function MultiTapEngine(opts) {
    opts = opts || {};
    this.timeout = opts.timeout || 900;
    this.mode = opts.mode || 'capNext';
    this.text = '';
    this.pending = null; // { key, index }
    this.lastTime = -Infinity;
  }

  MultiTapEngine.prototype._applyCase = function (ch) {
    if (!isLetter(ch) || this.mode === 'lower') return ch;
    return ch.toUpperCase();
  };

  MultiTapEngine.prototype.getPending = function () {
    if (!this.pending) return '';
    return this._applyCase(KEYMAP[this.pending.key].chars[this.pending.index]);
  };

  /** Commit the pending character, if any. Returns true when text changed. */
  MultiTapEngine.prototype.commit = function () {
    if (!this.pending) return false;
    var ch = this.getPending();
    this.text += ch;
    this.pending = null;
    if (this.mode === 'capNext' && isLetter(ch)) this.mode = 'lower';
    return true;
  };

  MultiTapEngine.prototype.press = function (key, now) {
    if (now == null) now = Date.now();
    var k = KEYMAP[key];
    if (!k) return;

    if (k.action === 'backspace') {
      if (this.pending) this.pending = null;
      else this.text = this.text.slice(0, -1);
    } else if (k.action === 'space') {
      this.commit();
      this.text += ' ';
    } else if (k.action === 'shift') {
      this.commit();
      this.mode = MODES[(MODES.indexOf(this.mode) + 1) % MODES.length];
    } else if (this.pending && this.pending.key === key && now - this.lastTime < this.timeout) {
      this.pending.index = (this.pending.index + 1) % k.chars.length;
    } else {
      this.commit();
      this.pending = { key: key, index: 0 };
    }
    this.lastTime = now;
  };

  /** Commit the pending character once the multi-tap timeout has passed. */
  MultiTapEngine.prototype.tick = function (now) {
    if (now == null) now = Date.now();
    if (this.pending && now - this.lastTime >= this.timeout) return this.commit();
    return false;
  };

  MultiTapEngine.prototype.backspace = function () { this.press(9, this.lastTime); };

  MultiTapEngine.prototype.clear = function () {
    this.text = '';
    this.pending = null;
  };

  MultiTapEngine.prototype.getText = function () { return this.text; };
  MultiTapEngine.prototype.getDisplayText = function () { return this.text + this.getPending(); };
  MultiTapEngine.prototype.getModeLabel = function () { return MODE_LABELS[this.mode]; };

  /** e.g. "a [b] c 2" for the pending key, or '' when nothing is pending. */
  MultiTapEngine.prototype.getPendingHint = function () {
    if (!this.pending) return '';
    var self = this;
    var p = this.pending;
    return KEYMAP[p.key].chars.split('').map(function (c, i) {
      c = self._applyCase(c);
      return i === p.index ? '[' + c + ']' : c;
    }).join(' ');
  };

  var api = { KEYMAP: KEYMAP, MultiTapEngine: MultiTapEngine, MODE_LABELS: MODE_LABELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MultiTap = api;
})(typeof window !== 'undefined' ? window : this);
