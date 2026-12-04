# User manual: semg-dataset (VR Finger Keyboard)

Bahasa Indonesia: [MANUAL_PENGGUNA.md](MANUAL_PENGGUNA.md)

Running the keyboard pages. The full key layout and file list are in the README.

## 1. Use it on a device (recommended)

Open the live page on the device:

- **Meta Quest 2, 3 or Pro:** open https://meizano.github.io/vr_finger_keyboard_12_button/ in Meta Quest Browser. Choose *Meta Quest* and tap *Enter VR*. Put the controllers down so hand tracking takes over. Hand tracking must be on in *Settings → Movement tracking*.
- **Quest 3 mixed reality:** open `quest3-mr-keyboard.html` (passthrough, A–L keys, Exit VR button).
- **Android phone:** choose *Android phone* and allow the camera. Hold one or both hands in front of the rear camera, palms towards the phone. Tap **Cardboard mode** for full screen in landscape with a side-by-side view. Exit with the *Exit Cardboard* button or the back gesture.

## 2. Type

- Each tap on a segment types its character at once.
- Lift the thumb away before tapping the same key again: a key types once per touch.
- The panel shows the word and character counts. SPACE is the index fingertip on both hands.
- Home, Delete and Clear: look at the 3D panel for 2 seconds, or use the on-screen buttons.
- Keys are listed in the README (Key Layout section).

## 3. Run on a PC for testing

```bash
python -m http.server 8080
```

Open http://localhost:8080. Camera access and WebXR need HTTPS or `localhost`, so a phone or headset cannot use a plain-HTTP address on your PC.

To test on an Android phone or Quest connected by USB (developer mode on):

```bash
adb reverse tcp:8080 tcp:8080
```

Then open http://localhost:8080 on the device.

Desktop debugging: the PC keyboard works like the finger keys (Space, the letters, Backspace). Add `?debug` to a page address to show the keys in a fixed grid when no hand is tracked.

## 4. Run the tests

```bash
node tests/text-engine.test.js
```

Expected: the tests finish without failures. Node.js is needed; no packages are installed.

## 5. Troubleshooting

| Problem | What to do |
|---|---|
| Hand tracking does not start on Quest | Turn on hand tracking in Settings → Movement tracking and put the controllers down. |
| Camera denied on Android | Allow camera access for the browser. Use HTTPS (the GitHub Pages address). |
| No buttons appear | Hold the hand in view, or add `?debug` to the address to check the layout. |
| Cardboard view not showing the camera | Make sure the page is in landscape and the browser has camera permission. |
| Slow on Android | Close other apps; the Cardboard view draws the scene twice. |

## 6. Privacy

The pages keep all data in the browser. Camera images are processed on the device and are not uploaded. Do not add recordings of participants to this repository.
