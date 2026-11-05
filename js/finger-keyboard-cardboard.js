/**
 * finger-keyboard-cardboard
 * Finger keyboard for Android phones: MediaPipe Hands on the rear camera.
 * Put this component on a "HUD" entity that is a child of the camera. It
 * expects these children of the same entity: #video-plane, #status-text,
 * #text-display. The camera feed is head-locked (like passthrough) and the
 * 12 keys per hand (right and left) are drawn on the tracked finger segments.
 * Works full-screen or with the cardboard-stereo scene component.
 * Requires text-engine.js, keyboard-ui.js and MediaPipe Hands.
 */
var FK_MEDIAPIPE_HANDS_VERSION = '0.4.1675469240';

AFRAME.registerComponent('finger-keyboard-cardboard', {
  schema: {
    // Thresholds are fractions of hand size (wrist -> middle-finger knuckle), so
    // pressing behaves the same whether the hand is near or far from the camera.
    pressRatio: { default: 0.16 },
    releaseRatio: { default: 0.26 },
    hoverRatio: { default: 0.34 },
    smoothing: { default: 0.3 },
    // MediaPipe labels handedness as if the image were mirrored (selfie). Camera
    // frames are not mirrored, so its 'Left' is really your right hand.
    swapHandedness: { default: true },
    distance: { default: 2 },       // m, HUD plane distance from the camera
    buttonRadius: { default: 0.06 }, // m, at a 2.5 m tall video plane
  },

  init: function () {
    // Key order matches TextEngine.KEYMAP: finger * 3 + segment (tip, middle, base).
    // Each key sits between two MediaPipe landmarks.
    this.keyLandmarks = [
      [7, 8], [6, 7], [5, 6],       // index
      [11, 12], [10, 11], [9, 10],  // middle
      [15, 16], [14, 15], [13, 14], // ring
      [19, 20], [18, 19], [17, 18], // little
    ];

    this.mirror = false;
    this.layoutKey = '';
    this.plane = { w: 3.33, h: 2.5, y: 0 };

    this.videoPlane = this.el.querySelector('#video-plane');
    this.statusText = this.el.querySelector('#status-text');
    this.textDisplay = this.el.querySelector('#text-display');
    this.videoEl = document.querySelector('#camera-video');

    this.session = FK.getSession();
    // One set of 12 keys, press detector and landmark state per hand.
    this.handState = {};
    ['right', 'left'].forEach(function (hand) {
      this.handState[hand] = {
        hand: hand,
        offset: FK.keyIndex(hand, 0),
        buttons: FK.createButtons(this.el, { hand: hand, radius: this.data.buttonRadius, labelWidth: 1.6 }),
        detector: new FK.PressDetector(),
        dists: new Array(12),
        landmarks: null,
        cache: null,
      };
    }, this);
    this.allButtons = this.handState.right.buttons.concat(this.handState.left.buttons);

    var self = this;
    this.session.onChange(function (key) {
      if (self.allButtons[key]) self.allButtons[key].flash();
    });

    this.setupCamera();
  },

  setStatus: function (msg) {
    if (this.statusText && this.statusText.getAttribute('value') !== msg) this.statusText.setAttribute('value', msg);
  },

  setupCamera: function () {
    var self = this;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.setStatus('Camera not available. Open this page over HTTPS.');
      return;
    }
    this.setStatus('Requesting camera access...');
    navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
    }).catch(function () {
      return navigator.mediaDevices.getUserMedia({ audio: false, video: true });
    }).then(function (stream) {
      self.stream = stream;
      var settings = stream.getVideoTracks()[0].getSettings ? stream.getVideoTracks()[0].getSettings() : {};
      // Mirror front/desktop cameras so moving your hand right moves it right on screen.
      self.mirror = settings.facingMode !== 'environment';
      self.videoEl.srcObject = stream;
      return self.videoEl.play();
    }).then(function () {
      console.log('[finger-keyboard-cardboard] video', self.videoEl.videoWidth, 'x', self.videoEl.videoHeight, 'mirror', self.mirror);
      self.setStatus('Loading hand tracking model...');
      self.waitForMediaPipe();
    }).catch(function (err) {
      console.error('[finger-keyboard-cardboard] camera failed:', err);
      self.setStatus('Camera access denied. Allow the camera and reload.');
    });
  },

  waitForMediaPipe: function () {
    var self = this;
    var start = performance.now();
    (function check() {
      if (typeof Hands !== 'undefined') self.setupMediaPipe();
      else if (performance.now() - start > 20000) self.setStatus('Hand tracking failed to load. Check your connection.');
      else setTimeout(check, 100);
    })();
  },

  setupMediaPipe: function () {
    var self = this;
    var hands = new Hands({
      locateFile: function (file) {
        return 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@' + FK_MEDIAPIPE_HANDS_VERSION + '/' + file;
      },
    });
    hands.setOptions({ maxNumHands: 2, modelComplexity: 0, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
    hands.onResults(function (results) {
      var found = { right: null, left: null };
      var lms = results.multiHandLandmarks || [];
      var labels = results.multiHandedness || [];
      for (var i = 0; i < lms.length; i++) {
        var label = (labels[i] && labels[i].label || 'Right').toLowerCase();
        if (self.data.swapHandedness) label = label === 'left' ? 'right' : 'left';
        if (!found[label]) found[label] = lms[i];
      }
      ['right', 'left'].forEach(function (h) {
        var st = self.handState[h];
        if (!found[h]) st.cache = null;
        st.landmarks = found[h];
      });
      self.setStatus(lms.length ? '' : 'Show your hands to the camera');
    });
    this.hands = hands;

    // Send one frame at a time: wait for MediaPipe to finish before the next.
    var busy = false;
    function loop() {
      if (self.removed) return;
      if (!busy && self.videoEl.readyState >= 2) {
        busy = true;
        hands.send({ image: self.videoEl }).then(function () { busy = false; }, function (err) {
          busy = false;
          console.error('[finger-keyboard-cardboard] hands.send failed:', err);
        });
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  },

  /** Size the head-locked video plane and text panel to fit the (per-eye) view. */
  fitLayout: function () {
    var cam = this.el.sceneEl.camera;
    if (!cam) return;
    var stereoCfg = this.el.sceneEl.getAttribute('cardboard-stereo');
    var stereo = !!(stereoCfg && stereoCfg.enabled);
    var aspect = cam.aspect * (stereo ? 0.5 : 1);
    var vw = this.videoEl.videoWidth, vh = this.videoEl.videoHeight;
    var vAspect = vw && vh ? vw / vh : 4 / 3;

    var key = aspect.toFixed(3) + '|' + vAspect.toFixed(3) + '|' + cam.fov + '|' + this.mirror;
    if (key === this.layoutKey) return;
    this.layoutKey = key;

    var D = this.data.distance;
    var visH = 2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    var visW = visH * aspect;
    var availW = visW * 0.96, availH = visH * 0.74;
    var pw = availW, ph = pw / vAspect;
    if (ph > availH) { ph = availH; pw = ph * vAspect; }
    var py = -visH / 2 + visH * 0.03 + ph / 2;
    this.plane = { w: pw, h: ph, y: py };
    this.vAspect = vAspect;

    if (this.videoPlane) {
      this.videoPlane.setAttribute('geometry', { width: pw, height: ph });
      this.videoPlane.object3D.position.set(0, py, -D);
      this.videoPlane.object3D.scale.set(this.mirror ? -1 : 1, 1, 1);
    }
    if (this.statusText) {
      this.statusText.object3D.position.set(0, py, -D + 0.01);
      this.statusText.setAttribute('width', pw * 0.8);
    }
    if (this.textDisplay) {
      // Panel is authored 3 m x 0.6 m.
      var s = Math.min(availW / 3, (visH * 0.2) / 0.6);
      this.textDisplay.object3D.scale.set(s, s, s);
      this.textDisplay.object3D.position.set(0, visH / 2 - visH * 0.02 - 0.3 * s, -D + 0.02);
    }
    var bs = ph / 2.5;
    this.allButtons.forEach(function (b) { b.el.object3D.scale.set(bs, bs, bs); });
  },

  /** Normalised landmark (0..1) -> HUD-local position on the video plane. */
  placeOnPlane: function (obj, x, y) {
    if (this.mirror) x = 1 - x;
    obj.position.set((x - 0.5) * this.plane.w, this.plane.y + (0.5 - y) * this.plane.h, -this.data.distance + 0.05);
  },

  smoothLandmarks: function (st) {
    var lm = st.landmarks;
    if (!st.cache) {
      st.cache = lm.map(function (p) { return { x: p.x, y: p.y }; });
    } else {
      var s = this.data.smoothing;
      for (var i = 0; i < lm.length; i++) {
        st.cache[i].x = st.cache[i].x * s + lm[i].x * (1 - s);
        st.cache[i].y = st.cache[i].y * s + lm[i].y * (1 - s);
      }
    }
    return st.cache;
  },

  tick: function () {
    this.fitLayout();
    this.tickHand(this.handState.right);
    this.tickHand(this.handState.left);
  },

  tickHand: function (st) {
    var buttons = st.buttons;
    if (!st.landmarks) {
      st.detector.reset();
      for (var h = 0; h < 12; h++) {
        buttons[h].setHover(false);
        if (FK.debug) {
          // ?debug without a hand: each hand's keys as a 4x3 grid (left hand on the left).
          var x0 = st.hand === 'left' ? 0.1 : 0.6;
          this.placeOnPlane(buttons[h].el.object3D, x0 + (h % 3) * 0.13, 0.2 + Math.floor(h / 3) * 0.2);
          buttons[h].setVisible(true);
        } else {
          buttons[h].setVisible(false);
        }
      }
      return;
    }

    var lm = this.smoothLandmarks(st);
    var ax = this.vAspect || 4 / 3; // aspect-correct x so distances are isotropic
    var thumb = lm[4];
    var hx = (lm[0].x - lm[9].x) * ax, hy = lm[0].y - lm[9].y;
    var handSize = Math.sqrt(hx * hx + hy * hy) || 0.2;

    for (var i = 0; i < 12; i++) {
      var a = lm[this.keyLandmarks[i][0]], b = lm[this.keyLandmarks[i][1]];
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      this.placeOnPlane(buttons[i].el.object3D, mx, my);
      buttons[i].setVisible(true);
      var dx = (mx - thumb.x) * ax, dy = my - thumb.y;
      st.dists[i] = Math.sqrt(dx * dx + dy * dy);
    }

    var res = st.detector.update(st.dists, {
      press: this.data.pressRatio * handSize,
      release: this.data.releaseRatio * handSize,
      hover: this.data.hoverRatio * handSize,
    });
    for (var k = 0; k < 12; k++) buttons[k].setHover(k === res.hover);
    if (res.pressed !== -1) this.session.press(st.offset + res.pressed);
  },

  remove: function () {
    this.removed = true;
    if (this.stream) this.stream.getTracks().forEach(function (t) { t.stop(); });
  },
});
