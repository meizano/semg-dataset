/**
 * text-engine.js
 * DOM-free text engine for the 12-segment finger keyboard. One character per
 * key: a tap types it immediately.
 *
 * Key index = finger * 3 + segment (segment 0 = tip, 1 = middle, 2 = base):
 *
 *            tip     middle   base
 *   index    SPACE   A        B
 *   middle   C       D        E
 *   ring     F       G        H
 *   little   I       J        K
 *
 * Works as a browser global (window.TextEngine) and as a Node module.
 */
(function (root) {
  var KEYMAP = [
    { label: 'SPACE', char: ' ', action: true },
    { label: 'A', char: 'A' }, { label: 'B', char: 'B' },
    { label: 'C', char: 'C' }, { label: 'D', char: 'D' }, { label: 'E', char: 'E' },
    { label: 'F', char: 'F' }, { label: 'G', char: 'G' }, { label: 'H', char: 'H' },
    { label: 'I', char: 'I' }, { label: 'J', char: 'J' }, { label: 'K', char: 'K' },
  ];

  function Engine() { this.text = ''; }

  Engine.prototype.press = function (key) {
    var k = KEYMAP[key];
    if (k) this.text += k.char;
  };
  Engine.prototype.backspace = function () { this.text = this.text.slice(0, -1); };
  Engine.prototype.clear = function () { this.text = ''; };
  Engine.prototype.getText = function () { return this.text; };

  /** Words = runs of non-space characters. */
  Engine.prototype.wordCount = function () {
    var m = this.text.match(/\S+/g);
    return m ? m.length : 0;
  };

  var api = { KEYMAP: KEYMAP, Engine: Engine };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TextEngine = api;
})(typeof window !== 'undefined' ? window : this);
