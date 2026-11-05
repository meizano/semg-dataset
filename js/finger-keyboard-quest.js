/**
 * finger-keyboard-quest
 * A-Frame component for the finger keyboard using WebXR hand tracking (Meta Quest).
 * Places 12 keys on one hand's finger segments (excluding thumb) and types
 * when that hand's thumb tip touches a segment. Use one entity per hand:
 *   <a-entity hand-tracking-controls="hand: left" finger-keyboard-quest="hand: left">
 * Requires text-engine.js and keyboard-ui.js.
 */
AFRAME.registerComponent('finger-keyboard-quest', {
  schema: {
    hand: { default: 'right', oneOf: ['right', 'left'] },
    pressThreshold: { default: 0.016 },   // m, thumb tip -> key centre to press
    releaseThreshold: { default: 0.026 }, // m, thumb must move this far away to re-arm
    hoverThreshold: { default: 0.035 },
    surfaceOffset: { default: 0.008 },    // m, shift keys from bone centre toward the palm side
    smoothing: { default: 0.3 },
    buttonRadius: { default: 0.014 },
  },

  init: function () {
    // Key order matches TextEngine.KEYMAP: finger * 3 + segment (tip, middle, base).
    var fingers = ['index-finger', 'middle-finger', 'ring-finger', 'little-finger'];
    var segments = [['phalanx-distal', 'tip'], ['phalanx-intermediate', 'phalanx-distal'], ['phalanx-proximal', 'phalanx-intermediate']];
    this.keyJoints = [];
    fingers.forEach(function (f) {
      segments.forEach(function (s) { this.keyJoints.push([f + '-' + s[0], f + '-' + s[1]]); }, this);
    }, this);

    this.jointNames = ['wrist', 'thumb-tip', 'index-finger-metacarpal', 'little-finger-metacarpal'];
    fingers.forEach(function (f) {
      ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].forEach(function (j) {
        this.jointNames.push(f + '-' + j);
      }, this);
    }, this);

    this.joints = {};      // name -> smoothed THREE.Vector3 (reused every frame)
    this.jointValid = {};
    this.dists = new Array(12);
    this.keyPos = [];
    for (var i = 0; i < 12; i++) this.keyPos.push(new THREE.Vector3());
    this.v1 = new THREE.Vector3();
    this.v2 = new THREE.Vector3();
    this.palmNormal = new THREE.Vector3();
    this.camPos = new THREE.Vector3();

    this.session = FK.getSession();
    this.detector = new FK.PressDetector();
    this.buttons = FK.createButtons(this.el.sceneEl, { hand: this.data.hand, radius: this.data.buttonRadius, labelWidth: 0.4 });
    this.keyOffset = FK.keyIndex(this.data.hand, 0);

    var self = this;
    this.session.onChange(function (key) {
      var i = key - self.keyOffset;
      if (i >= 0 && i < 12) self.buttons[i].flash();
    });
  },

  readJoint: function (name, frame, hand, refSpace) {
    this.jointValid[name] = false;
    var space = hand.get(name);
    if (!space) return;
    var pose = frame.getJointPose(space, refSpace);
    if (!pose) return;
    var p = pose.transform.position;
    var v = this.joints[name];
    if (!v) {
      this.joints[name] = new THREE.Vector3(p.x, p.y, p.z);
    } else {
      var s = this.data.smoothing;
      v.set(v.x * s + p.x * (1 - s), v.y * s + p.y * (1 - s), v.z * s + p.z * (1 - s));
    }
    this.jointValid[name] = true;
  },

  findHand: function () {
    var renderer = this.el.sceneEl.renderer;
    if (!renderer || !renderer.xr || !renderer.xr.isPresenting) return null;
    var session = renderer.xr.getSession();
    if (!session) return null;
    for (var i = 0; i < session.inputSources.length; i++) {
      var src = session.inputSources[i];
      if (src.handedness === this.data.hand && src.hand) return src.hand;
    }
    return null;
  },

  tick: function () {
    var sceneEl = this.el.sceneEl;
    sceneEl.camera.getWorldPosition(this.camPos);

    var hand = this.findHand();
    var frame = sceneEl.frame;
    if (!hand || !frame) {
      this.joints = {};
      if (FK.debug) this.showDebugGrid();
      else this.hideAll();
      return;
    }

    var refSpace = sceneEl.renderer.xr.getReferenceSpace();
    for (var j = 0; j < this.jointNames.length; j++) this.readJoint(this.jointNames[j], frame, hand, refSpace);

    var ok = this.jointValid;
    if (!ok['thumb-tip'] || !ok['wrist'] || !ok['index-finger-metacarpal'] || !ok['little-finger-metacarpal']) {
      this.hideAll();
      return;
    }

    // For a right hand, (indexMeta - wrist) x (littleMeta - wrist) points out of the palm;
    // a left hand is mirrored, so the same product points out of the back: flip it.
    var J = this.joints;
    this.v1.subVectors(J['index-finger-metacarpal'], J['wrist']);
    this.v2.subVectors(J['little-finger-metacarpal'], J['wrist']);
    this.palmNormal.crossVectors(this.v1, this.v2).normalize();
    if (this.data.hand === 'left') this.palmNormal.negate();

    var thumb = J['thumb-tip'];
    for (var i = 0; i < 12; i++) {
      var a = this.keyJoints[i][0], b = this.keyJoints[i][1];
      var btn = this.buttons[i];
      if (!ok[a] || !ok[b]) { btn.setVisible(false); this.dists[i] = Infinity; continue; }
      var pos = this.keyPos[i].addVectors(J[a], J[b]).multiplyScalar(0.5)
        .addScaledVector(this.palmNormal, this.data.surfaceOffset);
      btn.el.object3D.position.copy(pos);
      btn.el.object3D.lookAt(this.camPos);
      btn.setVisible(true);
      this.dists[i] = pos.distanceTo(thumb);
    }

    var res = this.detector.update(this.dists, {
      press: this.data.pressThreshold,
      release: this.data.releaseThreshold,
      hover: this.data.hoverThreshold,
    });
    for (var k = 0; k < 12; k++) this.buttons[k].setHover(k === res.hover);
    if (res.pressed !== -1) this.session.press(this.keyOffset + res.pressed);
  },

  hideAll: function () {
    this.detector.reset();
    for (var i = 0; i < 12; i++) { this.buttons[i].setVisible(false); this.buttons[i].setHover(false); }
  },

  /** ?debug without hand tracking: keys in a 4x3 grid in front of the viewer (left hand on the left). */
  showDebugGrid: function () {
    for (var i = 0; i < 12; i++) {
      var row = Math.floor(i / 3), col = i % 3;
      var o = this.buttons[i].el.object3D;
      var side = this.data.hand === 'left' ? -0.09 : 0.09;
      o.position.set(side + (col - 1) * 0.04, 1.42 - row * 0.04, -0.45);
      o.lookAt(this.camPos);
      this.buttons[i].setVisible(true);
    }
  },
});
