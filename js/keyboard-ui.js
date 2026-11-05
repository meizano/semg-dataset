/**
 * keyboard-ui.js
 * Shared pieces for both finger-keyboard trackers (Quest and Android):
 *  - FK.getSession(): one MultiTapEngine wired to the text panel, the
 *    Delete/Clear/Home buttons (3D gaze buttons and HTML toolbar) and the
 *    desktop keyboard (1-9, *, 0, # / Backspace, Space, Shift).
 *  - FK.createButtons(): 12 labelled spheres with idle/hover/press states.
 *  - FK.PressDetector: edge-triggered press with hysteresis, so a thumb that
 *    stays on a segment types once instead of repeating.
 * Requires multitap.js. Add ?debug to the URL to show the buttons in a fixed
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

  /** opts: { radius, labelWidth } -> array of 12 ButtonView, in KEYMAP order. */
  FK.createButtons = function (parentEl, opts) {
    return MultiTap.KEYMAP.map(function (key) {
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
      txt.setAttribute('width', opts.labelWidth);
      txt.setAttribute('position', '0 0 ' + (opts.radius * 1.05));
      txt.setAttribute('side', 'double');
      ent.appendChild(txt);

      parentEl.appendChild(ent);
      var view = new ButtonView(ent, txt, base);
      ent.addEventListener('loaded', function () { view.apply(); });
      return view;
    });
  };

  /** Keep the shift key's label showing the current case mode. */
  FK.updateShiftLabel = function (buttons) {
    buttons[11].setLabel(FK.getSession().engine.getModeLabel());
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

  var DEBUG_KEYS = {
    '1': 0, '2': 1, '3': 2, '4': 3, '5': 4, '6': 5, '7': 6, '8': 7, '9': 8,
    '*': 9, 'Backspace': 9, '0': 10, ' ': 10, '#': 11, 'Shift': 11,
  };
  var MAX_DISPLAY = 90;

  function createSession() {
    var engine = new MultiTap.MultiTapEngine({ timeout: 900 });
    var listeners = [];
    var s = { engine: engine };

    s.render = function () {
      var textEl = document.querySelector('#typed-text');
      var hintEl = document.querySelector('#pending-text');
      var shown = engine.getDisplayText();
      if (shown.length > MAX_DISPLAY) shown = '...' + shown.slice(-MAX_DISPLAY);
      if (textEl) textEl.setAttribute('value', shown + '_');
      if (hintEl) {
        var hint = engine.getPendingHint();
        hintEl.setAttribute('value', (hint ? hint + '     ' : '') + 'mode: ' + engine.getModeLabel());
      }
      listeners.forEach(function (fn) { fn(-1); });
    };
    s.press = function (key) {
      engine.press(key, performance.now());
      s.render();
      listeners.forEach(function (fn) { fn(key); });
    };
    s.backspace = function () { s.press(9); };
    s.clear = function () { engine.clear(); s.render(); };
    /** fn(keyIndex) after every press; fn(-1) after every re-render. */
    s.onChange = function (fn) { listeners.push(fn); };

    setInterval(function () {
      if (engine.tick(performance.now())) s.render();
    }, 100);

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

    // Desktop keyboard, mapped like a phone keypad.
    window.addEventListener('keydown', function (e) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      var key = DEBUG_KEYS[e.key];
      if (key === undefined) return;
      e.preventDefault();
      s.press(key);
    });

    s.render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireDom);
  else wireDom();
})();
