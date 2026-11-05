# VR Finger Keyboard (12 Button)

Type with one hand: 12 keys sit on the segments (phalanges) of the right hand's index, middle, ring and little fingers. Tap a segment with your thumb. Keys work like an old phone keypad (multi-tap).

**Live:** https://meizano.github.io/vr_finger_keyboard_12_button/

Runs in the browser on:
- **Meta Quest** (2 / 3 / Pro) in Meta Quest Browser, using WebXR hand tracking
- **Android phones** in Chrome, using the rear camera and MediaPipe Hands. Use it full screen, or switch to **Cardboard mode** (side-by-side stereo) for a phone VR viewer.

Pages:
- `quest-version.html`: Quest, multi-tap typing (this README)
- `quest3-mr-keyboard.html`: Quest 3 mixed reality (passthrough), A–L keys, scale-pulse feedback, Exit VR button
- `cardboard-version.html`: Android phone, multi-tap typing, full screen or Cardboard

## Key Layout (multi-tap)

Rows are fingers. Columns are segments, from the fingertip to the base.

| Finger | Tip (distal) | Middle (intermediate) | Base (proximal) |
|--------|--------------|-----------------------|-----------------|
| Index  | `. , ? ! ' 1` | `A B C 2` | `D E F 3` |
| Middle | `G H I 4` | `J K L 5` | `M N O 6` |
| Ring   | `P Q R S 7` | `T U V 8` | `W X Y Z 9` |
| Little | **DEL** (backspace) | **SPACE** | **Shift** (Abc → ABC → abc) |

- Tap the same key again within 0.9 s to cycle its characters. The current choice shows in yellow under the text, e.g. `a [b] c 2`.
- A pause, a different key, SPACE or DEL confirms the character. DEL on an unconfirmed character cancels it.
- `Abc` capitalises the next letter only, `ABC` is caps lock, `abc` is lower case.
- A key types **once per touch**. Lift the thumb away from the key before tapping it again.
- Home / Delete / Clear: look at the 3D panel for 2 seconds (gaze), or use the on-screen buttons.

## How to Run

Camera access and WebXR only work over **HTTPS** (or on `localhost`), so a phone or headset can't use `http://<your-PC-IP>:8080`.

### On a device (recommended)
Open the GitHub Pages URL above on the Quest or Android phone.
- **Quest**: pick *Meta Quest*, tap *Enter VR*, and put the controllers down so hand tracking takes over. Hand tracking must be on in *Settings → Movement tracking*.
- **Android**: pick *Android phone* and allow the camera. Hold your right hand in front of the rear camera, palm facing the phone. Tap **Cardboard mode** to go fullscreen in landscape with a side-by-side view. *Exit Cardboard* or the back gesture leaves it.

### Locally on a PC
```bash
python -m http.server 8080
```
Open http://localhost:8080. To test on an Android phone or Quest plugged in over USB (with developer mode on), forward the port so the device sees it as localhost:
```bash
adb reverse tcp:8080 tcp:8080
```
Then open http://localhost:8080 on the device.

### Desktop debugging
- Keys `1`–`9`, `*`/Backspace (DEL), `0`/Space (SPACE) and `#`/Shift work like the 12 keys on both pages.
- Add `?debug` to the URL, e.g. `quest-version.html?debug`, to show the keys in a fixed grid when no hand is tracked.
- Unit tests for the multi-tap engine: `node tests/multitap.test.js`

## File Structure

```
├── index.html                       # Landing page (choose Quest or Android)
├── quest-version.html               # Quest: WebXR hand tracking
├── cardboard-version.html           # Android: camera + MediaPipe, full screen / Cardboard
├── css/toolbar.css                  # Shared HTML overlay + toolbar styles
├── js/
│   ├── multitap.js                  # DOM-free multi-tap text engine (KEYMAP)
│   ├── keyboard-ui.js               # Shared: typing session, key spheres, press detection
│   ├── finger-keyboard-quest.js     # Quest tracker (3D joints)
│   ├── finger-keyboard-cardboard.js # Android tracker (2D landmarks)
│   ├── cardboard-stereo.js          # Side-by-side stereo renderer (no WebXR session)
│   └── gaze-cursor.js               # Gaze ring with fuse countdown
└── tests/multitap.test.js
```

## Technology Stack

- **A-Frame 1.8.0** — WebXR framework for VR scene management
- **WebXR Hand Tracking API** — Native 3D hand joint tracking (Quest version)
- **MediaPipe Hands** — Camera-based 2D hand landmark tracking (Cardboard version)
- **Three.js** — 3D rendering (included with A-Frame)

## How It Works

### Quest Version (`finger-keyboard-quest.js`)

1. Accesses the WebXR `XRHand` object via `session.inputSources`
2. Reads 3D joint positions for 20 hand joints using `frame.getJointPose()`
3. Calculates each button's position as the **midpoint between two consecutive joints** for each phalanx
4. Offsets keys slightly toward the **palm side** (where the thumb touches) using the cross product of palm vectors
5. Tracks the `thumb-tip` joint position
6. Detects presses by **3D distance** from thumb tip to key: press under 16 mm, re-arm above 26 mm
7. Applies **exponential smoothing** to reduce joint jitter
8. Only the nearest key can fire, once per thumb contact (hysteresis)

### Cardboard Version (`finger-keyboard-cardboard.js`)

1. Gets camera feed via `getUserMedia({ facingMode: 'environment' })`
2. Processes video frames with **MediaPipe Hands** to get 21 hand landmarks
3. Maps 2D normalized coordinates onto a head-locked video plane sized to the camera aspect
4. Calculates each button's position as the midpoint of two landmarks for each phalanx
5. Detects presses by **2D distance** from thumb tip to key, scaled by hand size (wrist → middle knuckle)
6. Shows camera feed as background plane with overlaid buttons
7. Applies smoothing and the same once-per-contact rule as the Quest version
8. Cardboard mode renders the scene twice (left/right eye) with `THREE.StereoCamera`, without starting a WebXR session, so the camera loop keeps running

## Visual Feedback

| State | Color |
|-------|-------|
| Letter key | Blue (#4488ff) |
| DEL / SPACE / Shift key | Purple (#9b59ff) |
| Hover (thumb near) | Yellow (#ffcc00) |
| Pressed | Green flash (180 ms) |

## Troubleshooting

### Hand tracking not working (Quest)
- Ensure hand tracking is enabled in headset settings
- Use Meta Quest Browser or a WebXR-compatible browser
- Make sure you're in VR mode (not just desktop view)
- Put the controllers down; the Quest switches to hands after a moment

### Camera access denied (Android)
- Use the HTTPS (GitHub Pages) URL, or localhost via `adb reverse`. Browsers block the camera on plain HTTP.
- Check browser permissions for camera access
- Try a different browser (Chrome recommended)
- Ensure no other app is using the camera

### Buttons not appearing
- **Quest**: Make sure your right hand is visible to the headset's cameras
- **Cardboard**: Make sure your right hand is in front of the phone's rear camera
- Check browser console for errors

### Video feed not showing (Cardboard)
- Ensure the video element has camera stream
- Check that `material="src: #camera-video; shader: flat"` is set on the video plane
- Try refreshing the page after granting camera permission

### Performance issues (Cardboard)
- MediaPipe model complexity is set to 0 (lite) for performance
- Camera resolution is 640×480
- If still slow, try closing other browser tabs

## Customization

If presses are too easy or too hard to trigger, tune the thresholds:

```html
<!-- Quest (metres) -->
<a-entity finger-keyboard-quest="pressThreshold: 0.016; releaseThreshold: 0.026; hoverThreshold: 0.035;
                                 surfaceOffset: 0.008; smoothing: 0.3; buttonRadius: 0.014"></a-entity>

<!-- Android (fractions of hand size) -->
<a-entity finger-keyboard-cardboard="pressRatio: 0.16; releaseRatio: 0.26; hoverRatio: 0.34;
                                     smoothing: 0.3; buttonRadius: 0.06"></a-entity>
```

The multi-tap timeout is set in `js/keyboard-ui.js` (`timeout: 900`).

## License

This project uses open-source libraries:
- [A-Frame](https://aframe.io/) (MIT License)
- [MediaPipe Hands](https://developers.google.com/mediapipe) (Apache 2.0 License)