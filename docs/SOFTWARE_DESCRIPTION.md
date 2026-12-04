# Software description: semg-dataset

Bahasa Indonesia: [DESKRIPSI_PERANGKAT_LUNAK.md](DESKRIPSI_PERANGKAT_LUNAK.md)

## 1. Identification

| Item | Value |
|---|---|
| Name | semg-dataset (current contents: VR Finger Keyboard, 12 Button) |
| Naming decision | The repository name `semg-dataset` and the live URL (which still uses the old name `vr_finger_keyboard_12_button`) are kept. The code is the VR keyboard today; the dataset role is planned (AGENTS.md). The live URL is not changed, so existing links keep working. |
| Type | Browser application (static web pages, no server, no build step) |
| Purpose today | A text-entry prototype for mixed reality. The user types by tapping the 12 finger segments with the thumb, tracked by WebXR hand tracking (Meta Quest) or the camera with MediaPipe (Android phone). |
| Planned purpose | Datasheet, loader and links to the archived sEMG dataset of the thesis project. Planned for Phase 4, released after data collection. |
| Part of | Thesis "Machine Learning-Based sEMG Finger-Palm Gesture Classification for One-Handed Mixed Reality Text Input" (Universiti Teknikal Malaysia Melaka) |
| Language | JavaScript (browser modules), HTML, CSS |
| Repository | https://github.com/meizano/semg-dataset (renamed from `vr_finger_keyboard_12_button`) |
| Live version | https://meizano.github.io/vr_finger_keyboard_12_button/ (GitHub Pages; the URL still uses the old name) |
| Copyright holder | Meizano |
| License | To be provided later. |

## 2. Functions (current code)

1. **Quest version** (`quest-version.html`, `quest3-mr-keyboard.html`): reads 3D hand joints through the WebXR Hand Tracking API. A key fires when the thumb tip comes within about 16 mm of a segment, and re-arms above about 26 mm.
2. **Android version** (`cardboard-version.html`): reads the rear camera with MediaPipe Hands. The same key layout, with presses detected in 2D and scaled by hand size. Supports a side-by-side Cardboard view.
3. **Text engine** (`js/text-engine.js`): a DOM-free module that maps keys to characters, counts words and characters, and handles SPACE, Backspace and Clear.
4. **Gaze fallback:** a 2-second gaze fuses an on-screen button (Home, Delete, Clear).
5. **Debug mode:** `?debug` shows the keys in a fixed grid when no hand is tracked; the PC keyboard (Space, letters, Backspace) also types.

The key layout is in the README: rows are fingers, columns are segments. Q, V, X and Z have no key.

## 3. Components

| Path | Content |
|---|---|
| `index.html` | Landing page to choose Quest or Android |
| `quest-version.html`, `quest3-mr-keyboard.html`, `cardboard-version.html` | The three pages |
| `js/text-engine.js` | Key map and text logic (no DOM) |
| `js/keyboard-ui.js` | Shared typing session, key spheres, press detection |
| `js/finger-keyboard-quest.js`, `js/finger-keyboard-cardboard.js` | Platform trackers |
| `js/cardboard-stereo.js`, `js/gaze-cursor.js` | Stereo renderer and gaze ring |
| `css/toolbar.css` | Shared overlay styles |
| `tests/text-engine.test.js` | Tests for the text engine |

## 4. Inputs and outputs

- **Inputs:** hand tracking from the headset (WebXR) or the phone camera (MediaPipe); keyboard input on the PC for debugging.
- **Outputs:** typed text and a word and character count, shown in the browser. No data is stored or sent to a server.

## 5. Technology and dependencies

- A-Frame 1.8.0 (WebXR scene), Three.js (bundled with A-Frame), MediaPipe Hands (Android version). Loaded in the browser; no install step.
- The pages need HTTPS (or `localhost`) for the camera and WebXR.

## 6. Status and verification

| Item | Status |
|---|---|
| Pages run on GitHub Pages | Live (URL above) |
| Text-engine tests | `node tests/text-engine.test.js` (run before a change is reported) |
| Quest and Android hand tracking | Tested on the devices named in the README; record the device and page for each test |
| Sensor-based typing (sEMG) | Not in this repository. Planned for Phase 4 onward. |
| Dataset contents, loader, splits | Not yet present |

## 7. Limitations

- The name and the purpose of the repository do not match yet: the code is the VR keyboard, and the dataset work is planned.
- Hand tracking depends on lighting, camera quality and headset firmware.
- The Android version needs a phone with a rear camera and a browser that supports camera access over HTTPS.

## 8. Security and privacy

- The pages do not store or transmit data. Camera frames stay in the browser.
- The repository must not contain recordings of participants. `.claude/` is git-ignored.

## 9. Authorship and development

- Developed for postgraduate research at Universiti Teknikal Malaysia Melaka. AI assistance (Claude, by Anthropic) was used for parts of the code and documentation.
- Copyright holder: Meizano. Date of first release: 2026.

## 10. Related software

- `thumb-finger-typing`: a camera prototype of the same gesture layout with multi-tap typing and a menu mode.
- `semg-device`: firmware for the sEMG band (planned input for this keyboard).
