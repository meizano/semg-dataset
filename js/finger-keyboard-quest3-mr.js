/**
 * finger-keyboard-quest3-mr
 * A-Frame component for Quest 3 Mixed Reality 12-button finger keyboard.
 * - Minimalist geometric virtual hand visualization (joint spheres + bone cylinders)
 * - 12 buttons (A-L) overlaid on dorsal side of right-hand finger segments
 * - Thumb-tip proximity detection with scale-pulse and color-flash animation feedback
 * - Live status updates for hand tracking state
 */
AFRAME.registerComponent('finger-keyboard-quest3-mr', {
  schema: {
    pressThreshold: { default: 0.018 },
    hoverThreshold: { default: 0.030 },
    debounceTime: { default: 400 },
    dorsalOffset: { default: 0.010 },
    smoothing: { default: 0.3 },
    buttonRadius: { default: 0.012 },
  },

  init: function () {
    // Button layout: A at index tip -> L at little-finger base
    this.buttonLayout = [
      { letter: 'A', finger: 'index-finger',  joint1: 'phalanx-distal',       joint2: 'tip' },
      { letter: 'B', finger: 'index-finger',  joint1: 'phalanx-intermediate', joint2: 'phalanx-distal' },
      { letter: 'C', finger: 'index-finger',  joint1: 'phalanx-proximal',     joint2: 'phalanx-intermediate' },
      { letter: 'D', finger: 'middle-finger', joint1: 'phalanx-distal',       joint2: 'tip' },
      { letter: 'E', finger: 'middle-finger', joint1: 'phalanx-intermediate', joint2: 'phalanx-distal' },
      { letter: 'F', finger: 'middle-finger', joint1: 'phalanx-proximal',     joint2: 'phalanx-intermediate' },
      { letter: 'G', finger: 'ring-finger',   joint1: 'phalanx-distal',       joint2: 'tip' },
      { letter: 'H', finger: 'ring-finger',   joint1: 'phalanx-intermediate', joint2: 'phalanx-distal' },
      { letter: 'I', finger: 'ring-finger',   joint1: 'phalanx-proximal',     joint2: 'phalanx-intermediate' },
      { letter: 'J', finger: 'little-finger', joint1: 'phalanx-distal',       joint2: 'tip' },
      { letter: 'K', finger: 'little-finger', joint1: 'phalanx-intermediate', joint2: 'phalanx-distal' },
      { letter: 'L', finger: 'little-finger', joint1: 'phalanx-proximal',     joint2: 'phalanx-intermediate' },
    ];

    this.jointNames = [
      'wrist', 'thumb-tip',
      'index-finger-metacarpal', 'little-finger-metacarpal',
      'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip',
      'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip',
      'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip',
      'little-finger-phalanx-proximal', 'little-finger-phalanx-intermediate', 'little-finger-phalanx-distal', 'little-finger-tip',
    ];

    // Bone connections for minimalist hand rendering
    this.boneConnections = [
      ['wrist', 'index-finger-metacarpal'],
      ['wrist', 'little-finger-metacarpal'],
      ['index-finger-metacarpal', 'index-finger-phalanx-proximal'],
      ['index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate'],
      ['index-finger-phalanx-intermediate', 'index-finger-phalanx-distal'],
      ['index-finger-phalanx-distal', 'index-finger-tip'],
      ['middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate'],
      ['middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal'],
      ['middle-finger-phalanx-distal', 'middle-finger-tip'],
      ['ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate'],
      ['ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal'],
      ['ring-finger-phalanx-distal', 'ring-finger-tip'],
      ['little-finger-phalanx-proximal', 'little-finger-phalanx-intermediate'],
      ['little-finger-phalanx-intermediate', 'little-finger-phalanx-distal'],
      ['little-finger-phalanx-distal', 'little-finger-tip'],
      ['wrist', 'middle-finger-phalanx-proximal'],
      ['wrist', 'ring-finger-phalanx-proximal'],
      ['wrist', 'little-finger-phalanx-proximal']
    ];

    this.jointEntities = {};
    this.boneEntities = {};
    this.buttonEntities = [];
    this.buttonStates = [];
    this.jointCache = {};
    this.typedText = '';
    this.textDisplay = document.querySelector('#typed-text');
    this.status3d = document.querySelector('#status-3d a-text');
    this.lastHandConnected = false;

    var self = this;

    // Create joint spheres
    this.jointNames.forEach(function (jName) {
      var jEnt = document.createElement('a-entity');
      jEnt.setAttribute('geometry', 'primitive: sphere; radius: 0.005');
      jEnt.setAttribute('material', 'color: #00d2ff; opacity: 0.8; transparent: true; shader: flat');
      jEnt.setAttribute('visible', false);
      self.el.sceneEl.appendChild(jEnt);
      self.jointEntities[jName] = jEnt;
    });

    // Create bone cylinders
    this.boneConnections.forEach(function (bone, idx) {
      var bEnt = document.createElement('a-entity');
      bEnt.setAttribute('geometry', 'primitive: cylinder; radius: 0.0025; height: 0.1');
      bEnt.setAttribute('material', 'color: #00d2ff; opacity: 0.5; transparent: true; shader: flat');
      bEnt.setAttribute('visible', false);
      self.el.sceneEl.appendChild(bEnt);
      self.boneEntities[idx] = { el: bEnt, from: bone[0], to: bone[1] };
    });

    // Create 12 buttons
    this.buttonLayout.forEach(function (button) {
      var entity = document.createElement('a-entity');
      entity.setAttribute('geometry', 'primitive: sphere; radius: ' + self.data.buttonRadius);
      entity.setAttribute('material', 'color: #4488ff; opacity: 0.85; transparent: true; depthWrite: false');
      entity.setAttribute('visible', false);

      var text = document.createElement('a-text');
      text.setAttribute('value', button.letter);
      text.setAttribute('align', 'center');
      text.setAttribute('color', 'white');
      text.setAttribute('width', '0.4');
      text.setAttribute('position', '0 0 ' + (self.data.buttonRadius + 0.002));
      text.setAttribute('side', 'double');
      entity.appendChild(text);

      self.el.sceneEl.appendChild(entity);
      self.buttonEntities.push(entity);
      self.buttonStates.push({ hovered: false, lastPress: 0, pressing: false });
    });
  },

  getJointPosition: function (jointName, frame, hand, referenceSpace) {
    var jointSpace = hand.get(jointName);
    if (!jointSpace) return null;
    var pose = frame.getJointPose(jointSpace, referenceSpace);
    if (!pose) return null;
    var pos = pose.transform.position;
    if (this.jointCache[jointName]) {
      var c = this.jointCache[jointName];
      var s = this.data.smoothing;
      c.x = c.x * s + pos.x * (1 - s);
      c.y = c.y * s + pos.y * (1 - s);
      c.z = c.z * s + pos.z * (1 - s);
      return new THREE.Vector3(c.x, c.y, c.z);
    }
    this.jointCache[jointName] = { x: pos.x, y: pos.y, z: pos.z };
    return new THREE.Vector3(pos.x, pos.y, pos.z);
  },

  calculateDorsalNormal: function (jp) {
    var wrist = jp['wrist'];
    var iMeta = jp['index-finger-metacarpal'];
    var lMeta = jp['little-finger-metacarpal'];
    if (!wrist || !iMeta || !lMeta) return null;
    var v1 = new THREE.Vector3().subVectors(iMeta, wrist);
    var v2 = new THREE.Vector3().subVectors(lMeta, wrist);
    return new THREE.Vector3().crossVectors(v1, v2).normalize();
  },

  updateBone: function (boneObj, jp) {
    var p1 = jp[boneObj.from];
    var p2 = jp[boneObj.to];
    if (!p1 || !p2) {
      boneObj.el.setAttribute('visible', false);
      return;
    }
    boneObj.el.setAttribute('visible', true);
    var mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    var dist = p1.distanceTo(p2);
    boneObj.el.setAttribute('position', mid);
    boneObj.el.setAttribute('geometry', 'height', dist);
    boneObj.el.object3D.position.copy(mid);
    boneObj.el.object3D.lookAt(p2);
    boneObj.el.object3D.rotateX(Math.PI / 2);
  },

  tick: function (time, delta) {
    var renderer = this.el.sceneEl.renderer;
    if (!renderer || !renderer.xr) {
      if (this.status3d) this.status3d.setAttribute('value', 'Status: WebXR not active (View in AR)');
      return;
    }
    var session = renderer.xr.getSession();
    if (!session) {
      if (this.status3d) this.status3d.setAttribute('value', 'Status: Click "ENTER AR" in headset');
      return;
    }

    var hand = null;
    var inputs = session.inputSources;
    for (var i = 0; i < inputs.length; i++) {
      if (inputs[i].handedness === 'right' && inputs[i].hand) { hand = inputs[i].hand; break; }
    }

    var self = this;
    if (!hand || hand.size === 0) {
      if (this.lastHandConnected) {
        this.lastHandConnected = false;
        if (this.status3d) {
          this.status3d.setAttribute('value', 'Status: Searching for Right Hand...');
          this.status3d.setAttribute('color', '#ffaa00');
        }
        Object.keys(this.jointEntities).forEach(function(k) { self.jointEntities[k].setAttribute('visible', false); });
        Object.keys(this.boneEntities).forEach(function(k) { self.boneEntities[k].el.setAttribute('visible', false); });
        this.buttonEntities.forEach(function(e) { e.setAttribute('visible', false); });
      }
      return;
    }

    if (!this.lastHandConnected) {
      this.lastHandConnected = true;
      if (this.status3d) {
        this.status3d.setAttribute('value', 'Status: Right Hand Connected!');
        this.status3d.setAttribute('color', '#00ff00');
      }
    }

    var frame = this.el.sceneEl.frame;
    if (!frame) return;
    var refSpace = renderer.xr.getReferenceSpace();

    // Gather joint positions
    var jp = {};
    for (var j = 0; j < this.jointNames.length; j++) {
      var p = this.getJointPosition(this.jointNames[j], frame, hand, refSpace);
      if (p) jp[this.jointNames[j]] = p;
    }

    // Update joint spheres visibility and position
    Object.keys(this.jointEntities).forEach(function (jName) {
      var ent = self.jointEntities[jName];
      if (jp[jName]) {
        ent.setAttribute('visible', true);
        ent.setAttribute('position', jp[jName]);
      } else {
        ent.setAttribute('visible', false);
      }
    });

    // Update bone cylinders
    Object.keys(this.boneEntities).forEach(function (idx) {
      self.updateBone(self.boneEntities[idx], jp);
    });

    if (!jp['thumb-tip'] || !jp['wrist']) return;

    var dorsal = this.calculateDorsalNormal(jp);
    if (!dorsal) return;

    var thumbTip = jp['thumb-tip'];
    var cam = this.el.sceneEl.camera;
    var camPos = new THREE.Vector3();
    cam.getWorldPosition(camPos);

    this.buttonLayout.forEach(function (btn, idx) {
      var j1n = btn.finger + '-' + btn.joint1;
      var j2n = btn.finger + '-' + btn.joint2;
      var j1 = jp[j1n];
      var j2 = jp[j2n];
      var ent = self.buttonEntities[idx];
      var st = self.buttonStates[idx];

      if (!j1 || !j2) { ent.setAttribute('visible', false); return; }
      ent.setAttribute('visible', true);

      var mid = new THREE.Vector3().addVectors(j1, j2).multiplyScalar(0.5);
      mid.add(dorsal.clone().multiplyScalar(self.data.dorsalOffset));
      ent.setAttribute('position', mid);

      // Billboard text toward camera
      var txt = ent.querySelector('a-text');
      if (txt) { txt.object3D.lookAt(camPos); }

      var dist = mid.distanceTo(thumbTip);
      if (dist < self.data.hoverThreshold) {
        if (!st.hovered) {
          st.hovered = true;
          if (!st.pressing) ent.setAttribute('material', 'color: #ffcc00; opacity: 0.95');
        }
        if (dist < self.data.pressThreshold && time - st.lastPress > self.data.debounceTime) {
          st.lastPress = time;
          self.handlePress(btn.letter, idx);
        }
      } else {
        if (st.hovered) {
          st.hovered = false;
          if (!st.pressing) ent.setAttribute('material', 'color: #4488ff; opacity: 0.85');
        }
      }
    });
  },

  handlePress: function (letter, idx) {
    this.typedText += letter;
    if (this.typedText.length > 60) this.typedText = this.typedText.slice(-60);
    if (this.textDisplay) this.textDisplay.setAttribute('value', this.typedText);

    var ent = this.buttonEntities[idx];
    var st = this.buttonStates[idx];
    st.pressing = true;

    // Scale pulse + color flash animation feedback
    ent.setAttribute('material', 'color: #00ff00; opacity: 1.0');
    ent.setAttribute('scale', '1.3 1.3 1.3');

    var self = this;
    setTimeout(function () {
      ent.setAttribute('scale', '1 1 1');
      ent.setAttribute('material', 'color: #ffcc00; opacity: 0.95');
      st.pressing = false;
    }, 200);

    this.el.emit('keypress', { letter: letter, text: this.typedText });
  },
});
