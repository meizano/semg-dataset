/**
 * finger-keyboard-cardboard
 * A-Frame component for VR finger keyboard using MediaPipe Hands via phone camera.
 * Designed for Google Cardboard: camera feed shown as background plane,
 * 12 buttons (A-L) overlaid on tracked hand finger segments.
 * Detects thumb-tip proximity (2D normalized distance) to register key presses.
 */
AFRAME.registerComponent('finger-keyboard-cardboard', {
  schema: {
    pressThreshold: { default: 0.03 },
    hoverThreshold: { default: 0.05 },
    debounceTime: { default: 400 },
    buttonRadius: { default: 0.06 },
    planeWidth: { default: 4 },
    planeHeight: { default: 3 },
    planeY: { default: 1.5 },
    planeZ: { default: -2 },
    smoothing: { default: 0.3 },
  },

  init: function () {
    this.buttonLayout = [
      { letter: 'A', lm1: 7,  lm2: 8 },
      { letter: 'B', lm1: 6,  lm2: 7 },
      { letter: 'C', lm1: 5,  lm2: 6 },
      { letter: 'D', lm1: 11, lm2: 12 },
      { letter: 'E', lm1: 10, lm2: 11 },
      { letter: 'F', lm1: 9,  lm2: 10 },
      { letter: 'G', lm1: 15, lm2: 16 },
      { letter: 'H', lm1: 14, lm2: 15 },
      { letter: 'I', lm1: 13, lm2: 14 },
      { letter: 'J', lm1: 19, lm2: 20 },
      { letter: 'K', lm1: 18, lm2: 19 },
      { letter: 'L', lm1: 17, lm2: 18 },
    ];

    this.landmarks = null;
    this.landmarkCache = null;
    this.typedText = '';
    this.textDisplay = document.querySelector('#typed-text');
    this.statusText = document.querySelector('#status-text');

    this.buttonEntities = [];
    this.buttonStates = [];
    var self = this;
    this.buttonLayout.forEach(function (button) {
      var entity = document.createElement('a-entity');
      entity.setAttribute('geometry', 'primitive: sphere; radius: ' + self.data.buttonRadius);
      entity.setAttribute('material', 'color: #4488ff; opacity: 0.8; transparent: true; depthWrite: false');
      entity.setAttribute('visible', false);

      var text = document.createElement('a-text');
      text.setAttribute('value', button.letter);
      text.setAttribute('align', 'center');
      text.setAttribute('color', 'white');
      text.setAttribute('width', '0.8');
      text.setAttribute('position', '0 0 ' + (self.data.buttonRadius + 0.005));
      text.setAttribute('side', 'double');
      entity.appendChild(text);

      self.el.sceneEl.appendChild(entity);
      self.buttonEntities.push(entity);
      self.buttonStates.push({ hovered: false, lastPress: 0 });
    });

    this.videoEl = document.querySelector('#camera-video');
    if (!this.videoEl) {
      this.videoEl = document.createElement('video');
      this.videoEl.id = 'camera-video';
      this.videoEl.setAttribute('autoplay', '');
      this.videoEl.setAttribute('playsinline', '');
      this.videoEl.setAttribute('muted', '');
      document.body.appendChild(this.videoEl);
    }

    this.setupCamera();
  },

  setupCamera: function () {
    var self = this;
    if (this.statusText) this.statusText.setAttribute('value', 'Requesting camera access...');
    console.log('[finger-keyboard-cardboard] Requesting camera access...');

    navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } }
    }).catch(function () {
      console.log('[finger-keyboard-cardboard] Rear camera not available, trying any camera...');
      return navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 } } });
    }).then(function (stream) {
      console.log('[finger-keyboard-cardboard] Camera stream obtained');
      self.videoEl.srcObject = stream;
      return self.videoEl.play();
    }).then(function () {
      console.log('[finger-keyboard-cardboard] Video playing:', self.videoEl.videoWidth, 'x', self.videoEl.videoHeight);
      var plane = document.querySelector('#video-plane');
      if (plane && plane.components.material && plane.components.material.material.map) {
        plane.components.material.material.map.needsUpdate = true;
      }
      if (self.statusText) self.statusText.setAttribute('value', 'Loading hand tracking model...');
      self.waitForMediaPipe();
    }).catch(function (err) {
      console.error('[finger-keyboard-cardboard] Camera access failed:', err);
      if (self.statusText) self.statusText.setAttribute('value', 'Camera access denied. Please allow camera and reload.');
    });
  },

  waitForMediaPipe: function () {
    var self = this;
    var waitStart = performance.now();

    function check() {
      if (typeof Hands !== 'undefined') {
        console.log('[finger-keyboard-cardboard] MediaPipe Hands class loaded');
        self.setupMediaPipe();
      } else if (performance.now() - waitStart > 15000) {
        console.error('[finger-keyboard-cardboard] MediaPipe Hands failed to load after 15s');
        if (self.statusText) self.statusText.setAttribute('value', 'Hand tracking model failed to load. Check connection.');
      } else {
        setTimeout(check, 100);
      }
    }
    check();
  },

  setupMediaPipe: function () {
    var self = this;
    console.log('[finger-keyboard-cardboard] Setting up MediaPipe Hands...');

    var hands = new Hands({
      locateFile: function (file) {
        return 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4/' + file;
      }
    });
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
    hands.onResults(function (results) {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        self.landmarks = results.multiHandLandmarks[0];
        if (self.statusText) self.statusText.setAttribute('value', '');
      } else {
        self.landmarks = null;
        self.landmarkCache = null;
        if (self.statusText) self.statusText.setAttribute('value', 'Show your right hand to the camera');
      }
    });
    this.hands = hands;
    console.log('[finger-keyboard-cardboard] MediaPipe Hands ready, starting frame processing');

    function processFrame() {
      if (self.hands && self.videoEl.readyState >= 2) {
        self.hands.send({ image: self.videoEl });
      }
      requestAnimationFrame(processFrame);
    }
    requestAnimationFrame(processFrame);
  },

  smoothLandmarks: function () {
    if (!this.landmarkCache) {
      this.landmarkCache = this.landmarks.map(function (lm) {
        return { x: lm.x, y: lm.y, z: lm.z };
      });
    } else {
      var s = this.data.smoothing;
      for (var i = 0; i < this.landmarks.length; i++) {
        this.landmarkCache[i].x = this.landmarkCache[i].x * s + this.landmarks[i].x * (1 - s);
        this.landmarkCache[i].y = this.landmarkCache[i].y * s + this.landmarks[i].y * (1 - s);
      }
    }
    return this.landmarkCache;
  },

  landmarkTo3D: function (x, y) {
    return new THREE.Vector3(
      (x - 0.5) * this.data.planeWidth,
      (0.5 - y) * this.data.planeHeight + this.data.planeY,
      this.data.planeZ + 0.01
    );
  },

  tick: function (time, delta) {
    if (!this.landmarks) {
      for (var i = 0; i < this.buttonEntities.length; i++) {
        this.buttonEntities[i].setAttribute('visible', false);
      }
      return;
    }

    var lm = this.smoothLandmarks();
    var thumbTip = lm[4];
    if (!thumbTip) return;

    var self = this;
    var cam = this.el.sceneEl.camera;
    var camPos = new THREE.Vector3();
    cam.getWorldPosition(camPos);

    this.buttonLayout.forEach(function (btn, idx) {
      var lm1 = lm[btn.lm1];
      var lm2 = lm[btn.lm2];
      var ent = self.buttonEntities[idx];
      var st = self.buttonStates[idx];

      if (!lm1 || !lm2) { ent.setAttribute('visible', false); return; }
      ent.setAttribute('visible', true);

      var midX = (lm1.x + lm2.x) / 2;
      var midY = (lm1.y + lm2.y) / 2;

      var pos3D = self.landmarkTo3D(midX, midY);
      ent.setAttribute('position', pos3D);

      var txt = ent.querySelector('a-text');
      if (txt) { txt.object3D.lookAt(camPos); }

      var dx = midX - thumbTip.x;
      var dy = midY - thumbTip.y;
      var dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < self.data.hoverThreshold) {
        if (!st.hovered) {
          st.hovered = true;
          ent.setAttribute('material', 'color: #ffcc00; opacity: 0.9');
        }
        if (dist < self.data.pressThreshold && time - st.lastPress > self.data.debounceTime) {
          st.lastPress = time;
          self.handlePress(btn.letter, idx);
        }
      } else {
        if (st.hovered) {
          st.hovered = false;
          ent.setAttribute('material', 'color: #4488ff; opacity: 0.8');
        }
      }
    });
  },

  handlePress: function (letter, idx) {
    this.typedText += letter;
    if (this.typedText.length > 60) this.typedText = this.typedText.slice(-60);
    if (this.textDisplay) this.textDisplay.setAttribute('value', this.typedText);

    var ent = this.buttonEntities[idx];
    ent.setAttribute('material', 'color: #00ff00; opacity: 1.0');
    var self = this;
    setTimeout(function () {
      ent.setAttribute('material', 'color: #ffcc00; opacity: 0.9');
    }, 200);

    this.el.emit('keypress', { letter: letter, text: this.typedText });
  },

  remove: function () {
    if (this.videoEl && this.videoEl.srcObject) {
      var tracks = this.videoEl.srcObject.getTracks();
      tracks.forEach(function (track) { track.stop(); });
    }
  },
});