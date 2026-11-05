/**
 * text-engine.js
 * DOM-free text engine for the 12-segment finger keyboard. One character per
 * key: a tap types it immediately.
 *
 * Key index = hand offset (right 0, left 12) + finger * 3 + segment
 * (segment 0 = tip, 1 = middle, 2 = base):
 *
 *            RIGHT HAND              LEFT HAND
 *            tip    middle  base     tip    middle  base
 *   index    SPACE  A       B        SPACE  L       M
 *   middle   C      D       E        N      O       P
 *   ring     F      G       H        R      S       T
 *   little   I      J       K        U      W       Y
 *
 * Q, V, X and Z are left out: they are the rarest letters in English.
 *
 * Works as a browser global (window.TextEngine) and as a Node module.
 */
(function (root) {
  function hand(letters) {
    return [{ label: 'SPACE', char: ' ', action: true }].concat(letters.split('').map(function (c) {
      return { label: c, char: c };
    }));
  }
  var KEYMAP = hand('ABCDEFGHIJK').concat(hand('LMNOPRSTUWY'));
  var HAND_OFFSET = { right: 0, left: 12 };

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

  var api = { KEYMAP: KEYMAP, HAND_OFFSET: HAND_OFFSET, Engine: Engine };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TextEngine = api;
})(typeof window !== 'undefined' ? window : this);
