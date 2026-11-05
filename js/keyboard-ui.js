/**
 * keyboard-ui.js
 * Shared pieces for both finger-keyboard trackers (Quest and Android):
 *  - FK.getSession(): one TextEngine wired to the text panel, the
 *    Delete/Clear/Home buttons (3D gaze buttons and HTML toolbar) and the
 *    desktop keyboard (Space, letters, Backspace).
 *  - FK.createButtons(): 12 labelled spheres with idle/hover/press states.
 *  - FK.PressDetector: edge-triggered press with hysteresis, so a thumb that
 *    stays on a segment types once instead of repeating.
 * Requires text-engine.js. Add ?debug to the URL to show the buttons in a fixed
 * grid when no hand is tracked.
 */
(function () {
  var FK = window.FK = window.FK || {};
  FK.debug = /[?&]debug\b/.test(window.location.search);

  var COLORS = {
    idle: '#4488ff', action: '#9b59ff', hover: '#ffcc00', press: '#00ff66',
  };

  // ---------- Buttons ----------

  function ButtonView(el, textEl, baseColor) {
    this.el = el;
    this.textEl = textEl;
    this.base = baseColor;
    this.hovered = false;
    this.flashing = false;
    this.timer = null;
  }
  ButtonView.prototype.apply = function () {
    var color = this.flashing ? COLORS.press : (this.hovered ? COLORS.hover : this.base);
    var opacity = this.flashing ? 1.0 : (this.hovered ? 0.9 : 0.75);
    this.el.setAttribute('material', { color: color, opacity: opacity });
  };
  ButtonView.prototype.setHover = function (h) {
    if (h === this.hovered) return;
    this.hovered = h;
    if (!this.flashing) this.apply();
  };
  ButtonView.prototype.flash = function () {
    var self = this;
    this.flashing = true;
    this.apply();
    clearTimeout(this.timer);
    this.timer = setTimeout(function () { self.flashing = false; self.apply(); }, 180);
  };
  ButtonView.prototype.setVisible = function (v) {
    if (this.el.object3D.visible !== v) this.el.object3D.visible = v;
  };
  ButtonView.prototype.setLabel = function (s) {
    if (this.textEl.getAttribute('value') !== s) this.textEl.setAttribute('value', s);
  };

  /** Engine key index for button i (0..11) of a hand ('right' | 'left'). */
  FK.keyIndex = function (hand, i) { return TextEngine.HAND_OFFSET[hand] + i; };

  /** opts: { hand, radius, labelWidth } -> 12 ButtonView for that hand (tip..base, index..little). */
  FK.createButtons = function (parentEl, opts) {
    var off = TextEngine.HAND_OFFSET[opts.hand || 'right'];
    return TextEngine.KEYMAP.slice(off, off + 12).map(function (key) {
      var base = key.action ? COLORS.action : COLORS.idle;
      var ent = document.createElement('a-entity');
      ent.setAttribute('geometry', { primitive: 'sphere', radius: opts.radius, segmentsWidth: 16, segmentsHeight: 12 });
      ent.setAttribute('material', { color: base, opacity: 0.75, transparent: true, depthWrite: false });
      ent.object3D.visible = false;

      var txt = document.createElement('a-text');
      txt.setAttribute('value', key.label);
      txt.setAttribute('align', 'center');
      txt.setAttribute('baseline', 'center');
      txt.setAttribute('color', 'white');
      // labelWidth fits one character; longer labels (SPACE) shrink to stay on the sphere.
      txt.setAttribute('width', opts.labelWidth / Math.max(1, key.label.length / 2));
      txt.setAttribute('position', '0 0 ' + (opts.radius * 1.05));
      txt.setAttribute('side', 'double');
      ent.appendChild(txt);

      parentEl.appendChild(ent);
      var view = new ButtonView(ent, txt, base);
      ent.addEventListener('loaded', function () { view.apply(); });
      return view;
    });
  };

  // ---------- Press detection ----------

  function PressDetector() { this.contact = -1; }
  /**
   * dists: thumb distance to each of the 12 buttons (NaN/Infinity = not tracked).
   * t: { press, release, hover } thresholds in the same units.
   * Returns { pressed: index or -1, hover: index or -1 }.
   */
  PressDetector.prototype.update = function (dists, t) {
    var nearest = -1, nd = Infinity;
    for (var i = 0; i < dists.length; i++) {
      if (dists[i] < nd) { nd = dists[i]; nearest = i; }
    }
    // Re-arm only after the thumb has clearly left the key it pressed.
    if (this.contact !== -1 && !(dists[this.contact] <= t.release)) this.contact = -1;
    var pressed = -1;
    if (this.contact === -1 && nearest !== -1 && nd < t.press) {
      this.contact = nearest;
      pressed = nearest;
    }
    return { pressed: pressed, hover: nd < t.hover ? nearest : -1 };
  };
  PressDetector.prototype.reset = function () { this.contact = -1; };
  FK.PressDetector = PressDetector;

  // ---------- Typing session (singleton) ----------

  var MAX_DISPLAY = 90;

  function createSession() {
    var engine = new TextEngine.Engine();
    var listeners = [];
    var s = { engine: engine };

    s.render = function () {
      var textEl = document.querySelector('#typed-text');
      var countEl = document.querySelector('#word-count');
      var shown = engine.getText();
      if (shown.length > MAX_DISPLAY) shown = '...' + shown.slice(-MAX_DISPLAY);
      if (textEl) textEl.setAttribute('value', shown + '_');
      if (countEl) {
        var n = engine.wordCount();
        countEl.setAttribute('value', n + (n === 1 ? ' word' : ' words') + '   ' + engine.getText().length + ' chars');
      }
    };
    s.press = function (key) {
      engine.press(key);
      s.render();
      listeners.forEach(function (fn) { fn(key); });
    };
    s.backspace = function () { engine.backspace(); s.render(); };
    s.clear = function () { engine.clear(); s.render(); };
    /** fn(keyIndex) after every key press. */
    s.onChange = function (fn) { listeners.push(fn); };

    return s;
  }

  FK.getSession = function () {
    if (!FK._session) FK._session = createSession();
    return FK._session;
  };

  function goHome() { window.location.href = 'index.html'; }

  function wireDom() {
    var s = FK.getSession();
    var actions = { home: goHome, backspace: s.backspace, clear: s.clear };

    // 3D gaze buttons (click comes from the fuse cursor or a mouse).
    [['#home-btn', 'home'], ['#backspace-btn', 'backspace'], ['#clear-btn', 'clear']].forEach(function (p) {
      var el = document.querySelector(p[0]);
      if (!el) return;
      el.addEventListener('click', actions[p[1]]);
      el.addEventListener('mouseenter', function () { el.setAttribute('material', { color: '#2a2a6e', opacity: 1.0 }); });
      el.addEventListener('mouseleave', function () { el.setAttribute('material', { color: '#333333', opacity: 0.8 }); });
    });

    // HTML toolbar buttons: <button data-fk-action="clear">
    document.querySelectorAll('[data-fk-action]').forEach(function (btn) {
      var fn = actions[btn.getAttribute('data-fk-action')];
      if (fn) btn.addEventListener('click', fn);
    });

    // Desktop keyboard: Space and the letters on either hand type like the finger keys.
    window.addEventListener('keydown', function (e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') { e.preventDefault(); s.backspace(); return; }
      var key = -1;
      for (var i = 0; i < TextEngine.KEYMAP.length && key === -1; i++) {
        if (TextEngine.KEYMAP[i].char === e.key.toUpperCase()) key = i;
      }
      if (key === -1) return;
      e.preventDefault();
      s.press(key);
    });

    s.render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireDom);
  else wireDom();
})();
