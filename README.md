# VR Finger Keyboard (12 Button)

A WebVR application for typing using 12 buttons (A–L) arranged across the segments of the right-hand fingers (excluding the thumb). Button **A** is at the tip of the index finger and continues sequentially to button **L** at the base of the little finger.

## Features

- **Landing Page** — VR menu scene to choose between two versions
- **Quest Version** — For dedicated VR headsets (Meta Quest 3, etc.) using native WebXR hand tracking
- **Cardboard Version** — For Google Cardboard using phone camera hand tracking via MediaPipe Hands
- **Gaze-based navigation** — Look at panels/buttons for 2 seconds to select (works with Cardboard, Quest, and desktop)
- **Visual feedback** — Buttons change color on hover (yellow) and press (green flash)
- **Text display** — Typed text shown on a panel in front of the user
- **Backspace & Clear** — Gaze-activated buttons to delete or clear text
- **Home navigation** — Return to landing page from either version

## Button Layout

Each of the 4 non-thumb fingers has 3 phalanges (segments), giving 4 × 3 = 12 buttons:

| Button | Finger | Segment (Phalanx) |
|--------|--------|-------------------|
| A | Index | Distal (tip) |
| B | Index | Intermediate (middle) |
| C | Index | Proximal (base) |
| D | Middle | Distal |
| E | Middle | Intermediate |
| F | Middle | Proximal |
| G | Ring | Distal |
| H | Ring | Intermediate |
| I | Ring | Proximal |
| J | Little | Distal |
| K | Little | Intermediate |
| L | Little | Proximal |

## Requirements

### Quest Version
- VR headset with hand tracking support (Meta Quest 2/3, etc.)
- WebXR-compatible browser (Meta Quest Browser, Chrome/Edge with WebXR)
- Hand tracking enabled in headset settings

### Cardboard Version
- Smartphone with rear camera
- Google Cardboard or similar phone VR viewer
- Browser with `getUserMedia` camera access (Chrome, Safari, Firefox)
- HTTPS connection or localhost (required for camera access)

## How to Run

1. **Start a local server** in the project directory:

   ```bash
   python -m http.server 8080
   ```

   Or with Node.js:

   ```bash
   npx http-server -p 8080
   ```

2. **Open the landing page** in a browser:

   ```
   http://localhost:8080
   ```

3. **Select a version**:
   - Click a panel (desktop) or look at it for 2 seconds (VR)
   - Or enter VR mode and use gaze/controller selection

### Quest Version
1. Open `quest-version.html` (or select "VR Headset" from the landing page)
2. Enter VR mode (click the VR button)
3. Enable hand tracking if prompted
4. Raise your right hand — 12 buttons will appear on your finger segments
5. Tap buttons with your thumb to type

### Cardboard Version
1. Open `cardboard-version.html` (or select "Google Cardboard" from the landing page)
2. Allow camera access when prompted
3. Hold your right hand in front of the phone's rear camera
4. Enter VR mode (place phone in Cardboard)
5. Tap buttons with your thumb to type

## File Structure

```
vr_finger_keyboard_12_button/
├── index.html                      # Landing page (VR menu)
├── quest-version.html              # Quest version (WebXR hand tracking)
├── cardboard-version.html          # Cardboard version (MediaPipe hand tracking)
├── js/
│   ├── finger-keyboard-quest.js    # Quest component (3D joint tracking)
│   └── finger-keyboard-cardboard.js # Cardboard component (2D landmark tracking)
└── README.md                        # This file
```

## Technology Stack

- **A-Frame 1.5.0** — WebXR framework for VR scene management
- **WebXR Hand Tracking API** — Native 3D hand joint tracking (Quest version)
- **MediaPipe Hands** — Camera-based 2D hand landmark tracking (Cardboard version)
- **Three.js** — 3D rendering (included with A-Frame)

## How It Works

### Quest Version (`finger-keyboard-quest.js`)

1. Accesses the WebXR `XRHand` object via `session.inputSources`
2. Reads 3D joint positions for 20 hand joints using `frame.getJointPose()`
3. Calculates each button's position as the **midpoint between two consecutive joints** for each phalanx
4. Offsets buttons to the **dorsal (back-of-hand) side** using the cross product of palm vectors
5. Tracks the `thumb-tip` joint position
6. Detects presses by measuring **3D distance** from thumb-tip to button (threshold: 18mm)
7. Applies **exponential smoothing** to reduce joint jitter
8. **Debounces** presses (400ms per-button cooldown)

### Cardboard Version (`finger-keyboard-cardboard.js`)

1. Gets camera feed via `getUserMedia({ facingMode: 'environment' })`
2. Processes video frames with **MediaPipe Hands** to get 21 hand landmarks
3. Maps 2D normalized coordinates to 3D VR positions on a plane
4. Calculates each button's position as the midpoint of two landmarks for each phalanx
5. Detects presses by measuring **2D normalized distance** from thumb-tip to button
6. Shows camera feed as background plane with overlaid buttons
7. Applies smoothing and debounce same as Quest version

## Visual Feedback

| State | Color | Opacity |
|-------|-------|----------|
| Default | Blue (#4488ff) | 0.8 |
| Hover (thumb near) | Yellow (#ffcc00) | 0.9 |
| Pressed | Green (#00ff00) | 1.0 (200ms flash) |

## Troubleshooting

### Hand tracking not working (Quest)
- Ensure hand tracking is enabled in headset settings
- Use Meta Quest Browser or a WebXR-compatible browser
- Make sure you're in VR mode (not just desktop view)
- Check that `webxr="optionalFeatures: hand-tracking"` is set on the scene

### Camera access denied (Cardboard)
- Use HTTPS or localhost (browsers block camera on HTTP)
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

Both components accept schema parameters:

### Quest Version
```html
<a-entity finger-keyboard-quest="
  pressThreshold: 0.018;
  hoverThreshold: 0.030;
  debounceTime: 400;
  dorsalOffset: 0.010;
  smoothing: 0.3;
  buttonRadius: 0.012;
"></a-entity>
```

### Cardboard Version
```html
<a-entity finger-keyboard-cardboard="
  pressThreshold: 0.03;
  hoverThreshold: 0.05;
  debounceTime: 400;
  buttonRadius: 0.06;
  planeWidth: 4;
  planeHeight: 2.5;
  planeY: 1.8;
  planeZ: -2;
  smoothing: 0.3;
"></a-entity>
```

## License

This project uses open-source libraries:
- [A-Frame](https://aframe.io/) (MIT License)
- [MediaPipe Hands](https://developers.google.com/mediapipe) (Apache 2.0 License)