/**
 * gaze-cursor
 * Creates a visible ring cursor at the center of the camera view.
 * Ring shrinks during fuse countdown and becomes a dot on trigger.
 * Attach to the camera entity that has the cursor component.
 */
AFRAME.registerComponent('gaze-cursor', {
  init: function () {
    var ring = document.createElement('a-entity');
    ring.setAttribute('geometry', 'primitive: ring; radiusInner: 0.008; radiusOuter: 0.015');
    ring.setAttribute('material', 'color: #4488ff; shader: flat; opacity: 0.9; transparent: true');
    ring.setAttribute('position', '0 0 -1');
    this.el.appendChild(ring);
    this.ring = ring;
    this.fuseStart = 0;
    this.fusing = false;
    this.fuseTimeout = 2000;

    var self = this;

    setTimeout(function () {
      var cursor = self.el.components.cursor;
      if (cursor && cursor.data) {
        self.fuseTimeout = cursor.data.fuseTimeout || 2000;
      }
    }, 100);

    this.el.addEventListener('mouseenter', function () {
      self.fusing = false;
      self.ring.setAttribute('material', 'color: #ffcc00');
      self.ring.setAttribute('scale', '1 1 1');
    });

    this.el.addEventListener('fusing', function () {
      self.fusing = true;
      self.fuseStart = performance.now();
      self.ring.setAttribute('material', 'color: #ff6600');
    });

    this.el.addEventListener('fuse', function () {
      self.fusing = false;
      self.ring.setAttribute('scale', '0.15 0.15 0.15');
      self.ring.setAttribute('material', 'color: #00ff00');
      setTimeout(function () {
        self.ring.setAttribute('scale', '1 1 1');
        self.ring.setAttribute('material', 'color: #4488ff');
      }, 200);
    });

    this.el.addEventListener('mouseleave', function () {
      self.fusing = false;
      self.ring.setAttribute('scale', '1 1 1');
      self.ring.setAttribute('material', 'color: #4488ff');
    });
  },

  tick: function () {
    if (this.fusing) {
      var elapsed = performance.now() - this.fuseStart;
      var progress = Math.min(elapsed / this.fuseTimeout, 1);
      var scale = 1 - progress * 0.85;
      this.ring.setAttribute('scale', scale + ' ' + scale + ' ' + scale);
    }
  }
});