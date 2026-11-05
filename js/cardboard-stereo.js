/**
 * cardboard-stereo
 * Scene component that renders side-by-side stereo for a Cardboard viewer
 * without starting a WebXR session (so the camera + MediaPipe loop keeps
 * running on window.requestAnimationFrame). Head rotation comes from
 * look-controls (device orientation on phones).
 *
 *   <a-scene cardboard-stereo="enabled: false">
 *   scene.setAttribute('cardboard-stereo', 'enabled', true)
 */
AFRAME.registerComponent('cardboard-stereo', {
  schema: {
    enabled: { default: false },
    eyeSeparation: { default: 0.064 },
  },

  init: function () {
    this.stereo = new THREE.StereoCamera();
    this.stereo.aspect = 0.5;
    this.size = new THREE.Vector2();
    var self = this;
    var sceneEl = this.el;

    function hook() {
      var renderer = sceneEl.renderer;
      if (!renderer || renderer.__fkStereoHooked) return;
      renderer.__fkStereoHooked = true;
      var original = renderer.render.bind(renderer);
      renderer.render = function (scene, camera) {
        if (!self.data.enabled || renderer.xr.isPresenting || camera !== sceneEl.camera) {
          return original(scene, camera);
        }
        renderer.getSize(self.size);
        var w = self.size.x, h = self.size.y, half = Math.floor(w / 2);
        camera.updateMatrixWorld();
        self.stereo.eyeSep = self.data.eyeSeparation;
        self.stereo.update(camera);
        renderer.setScissorTest(true);
        renderer.setScissor(0, 0, half, h);
        renderer.setViewport(0, 0, half, h);
        original(scene, self.stereo.cameraL);
        renderer.setScissor(half, 0, w - half, h);
        renderer.setViewport(half, 0, w - half, h);
        original(scene, self.stereo.cameraR);
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, w, h);
      };
    }

    if (sceneEl.renderer) hook();
    sceneEl.addEventListener('renderstart', hook);
  },

  update: function () {
    this.el.emit('stereo-changed', { enabled: this.data.enabled });
  },
});
