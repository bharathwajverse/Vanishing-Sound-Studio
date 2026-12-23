# The Vanishing Sound — Control Room

[![CI](https://github.com/bharathwajverse/Vanishing-Sound-Studio/actions/workflows/ci.yml/badge.svg)](https://github.com/bharathwajverse/Vanishing-Sound-Studio/actions/workflows/ci.yml)

An interactive web-based audio experiment built for **Module 4: Linear Transformations and Rank–Nullity**.

The app turns a core linear algebra theorem into something you can **hear, inspect, and manipulate** in the browser: stereo-to-mono downmixing averages left and right audio channels, projecting a 2D stereo signal `(L, R)` onto a 1D mono output `(L + R) / 2`—causing equal-and-opposite components to cancel out completely while shared signals survive.

> **Version note:** `package.json` is versioned `7.5.0` (the selected V7.5.x hybrid production line). Recent surface-palette and audio-resilience refinements are documented up through **V7.5.2** in [CHANGELOG.md](CHANGELOG.md).

---

## Table of Contents

- [Core Concept & Mathematics](#core-concept--mathematics)
- [How the Experience Works](#how-the-experience-works)
  - [Three Listening & Comparison Modes](#three-listening--comparison-modes)
  - [Visualizer vs. Exact PCM Scope](#visualizer-vs-exact-pcm-scope)
  - [Controls & Interactive Proof Explorer](#controls--interactive-proof-explorer)
- [Included Tracks](#included-tracks)
- [Opening Behavior, Themes & Accessibility](#opening-behavior-themes--accessibility)
- [Running Locally](#running-locally)
- [Build, Test & Verification](#build-test--verification)
- [Deployment (Vercel)](#deployment-vercel)
- [Repository Structure](#repository-structure)
- [Visual Design & Technical Scope](#visual-design--technical-scope)
- [Credits & Licensing](#credits--licensing)
- [Limitations & Historical Notes](#limitations--historical-notes)

---

## Core Concept & Mathematics

Stereo audio stores two independent channel values per sample: **Left (`L`)** and **Right (`R`)**. Converting stereo to mono applies the linear transformation:

$$
T(L, R) = \frac{L + R}{2}
$$

In matrix form, mapping $\mathbb{R}^2 \to \mathbb{R}$:

$$
A = \begin{bmatrix} \tfrac{1}{2} & \tfrac{1}{2} \end{bmatrix}
$$

| Property | Mathematical Result | Audio Meaning |
| --- | --- | --- |
| **Linearity** | $T(u + v) = T(u) + T(v)$ and $T(cu) = cT(u)$ | Averaging preserves signal addition and volume scaling. |
| **Range (Column Space)** | $\mathbb{R}$ (dimension **1**) | Mono produces one scalar value per sample (the shared average). |
| **Null Space (Kernel)** | $\operatorname{span}\{(1, -1)\}$ (dimension **1**) | Any equal-and-opposite pair $(a, -a)$ maps to `0` and vanishes. |
| **Rank–Nullity Theorem** | $\operatorname{rank}(A) + \operatorname{nullity}(A) = 1 + 1 = 2$ | One dimension survives; one independent direction is lost irreversibly. |

### Worked Sample Examples

| Input $(L, R)$ | Output $T(L, R) = (L + R)/2$ | Result |
| --- | --- | --- |
| `(0.6, -0.6)` | `0.0` | **Complete cancellation** — vector lies purely in the null space. |
| `(0.6, 0.6)` | `0.6` | **Unchanged** — both channels are identical. |
| `(0.8, -0.2)` | `0.3` | **Partial survival** — shared average survives; opposing part cancels. |

In the proof section, the **null-family slider** varies the opposing component `a` while holding the average `m` fixed:

$$
L = m + a, \qquad R = m - a \quad \Longrightarrow \quad \frac{L + R}{2} = m
$$

Because many distinct stereo pairs collapse to the same mono average `m`, the lost opposing information cannot be recovered from a mono recording alone. Audio engineers check mono compatibility before releasing a mix for this exact reason.

---

## How the Experience Works

The page guides you through a single continuous studio narrative driven by native vertical scrolling:

1. **01 / The Object** — Silent opening and approved studio hero composition showing the monitor speaker and signal instrument, connected by a scroll-driven illustrative signal route.
2. **02 / The Sound** — Listening bench with playback controls, Stereo/Mono switching, RMS readout, visualizer/exact PCM scope toggle, and comparison tools.
3. **03 / The Proof (`#proof`)** — Frozen sample bridge carrying exact `L`, `R`, and `Mono` values into the interactive 2D coordinate projection diagram, channel sliders, null-space slider, presets, and Module 4 mathematical summary.

### Three Listening & Comparison Modes

To keep the demonstration mathematically honest, the app explicitly separates three workflows:

1. **Default Six-Song Playlist (Stereo vs. Mono)**
   - Switching between **Stereo** and **Mono** selects a *different* MP3 file within the chosen category (see [Included Tracks](#included-tracks)).
   - **Important:** Because these are six different songs, switching modes in this default view does **not** demonstrate cancellation, bass isolation, or unchanged sound across the two songs. Mode switching resets playback to the start of the newly selected song (continuing playback only if the previous song was already playing).
   - If a decoded file peaks above `0.98 FS`, a single shared headroom gain is applied to both channels before averaging and measurement. Mono averages that selected song's own normalized channels and sends the result to both speakers.

2. **Compare this recording** *(Same-recording raw downmix)*
   - Uses **one** selected recording so you can compare its own Stereo playback directly against its own averaged Mono downmix at the same listening position.
   - Toggling this off returns to the six-song playlist.

3. **Prepare exact example** *(Available when **Compare this recording** is active)*
   - Uses `math-pair.js` to mathematically construct exact stereo test buffers from the selected recording's normalized left channel `x`:
     - **Opposite channels:** `L = v`, `R = -v` → exact `Mono = 0`.
     - **Bass approximation + opposite remainder (`layered`):** Applies two cascaded causal first-order low-pass filter stages at **150 Hz** to form a bass approximation `b` and residual `m = x - b`, then sets `L = b + m` and `R = b - m` so `Mono = b`. Uses dyadic quantization (`grid = 1,048,576`, headroom cap `0.98`) for exact `Float32` recovery. *This is a spectral approximation, not isolated commercial stem separation.*
     - **Identical channels:** `L = v`, `R = v` → exact `Mono = v`.

### Visualizer vs. Exact PCM Scope

- **Visualizer mode (default):** Displays layered, RMS-driven ambient silk ribbons and subtle masked speaker-cone response. Explicitly labeled `VISUALIZER · NOT PCM`.
- **Show exact PCM toggle:** Switches to a calibrated **20 ms (960-sample at 48 kHz)** exact PCM view using the same normalized samples that drive playback and the proof section. A cancelled Mono signal renders completely flat at zero.

### Controls & Interactive Proof Explorer

| Control | Function |
| --- | --- |
| **Enter & play music** | Enters the studio and starts playback. Only this explicit action may first speak the website title via a lower-register local browser voice (if available); otherwise music starts right away. |
| **Play clip / Play recording** | Starts or pauses playback of the active track/mode without the spoken title cue. |
| **Stereo / Mono** | Switches between Stereo and Mono output (separate songs in default mode; same song when **Compare this recording** is active). |
| **Recording dropdown** | Selects one of the three categories: `Opposite channels`, `Bass + melody`, or `Identical channels`. |
| **Volume slider** | Adjusts output level (default `45`). Start at low volume with stereo headphones for best clarity. |
| **Replay (dock)** | Restarts the currently selected recording from the beginning. |
| **Replay opening (header)** | Replays the visual opening silently. |
| **Show exact PCM** | Toggles between the ambient RMS visualizer and exact 20 ms PCM samples. |
| **Compare this recording** | Locks Stereo/Mono switching to the single active recording. |
| **Prepare exact example** | Generates mathematically constructed `L`, `R`, and `Mono` buffers from the active recording. |
| **Left / Right sliders & `a` slider** | Explore `T(L, R) = (L + R) / 2` and the null-space family `L = m + a, R = m - a` in `#proof`. |
| **Capture now / Restore sample** | Freezes the current playhead sample into the proof explorer, or restores the held sample. |
| **Opposites / Same / Layered sample** | Loads canonical frozen examples `(0.6, -0.6)`, `(0.6, 0.6)`, or `(0.8, -0.2)`. |

> Manual changes inside `#proof` are frozen for mathematical exploration and do **not** alter the audio currently playing.

---

## Included Tracks

The project uses six unchanged MP3 files located in `tracks/`, decoded on demand one at a time at 48 kHz (full duration, no looping):

| Category | Stereo selection | Mono selection |
| --- | --- | --- |
| **Opposite channels** | `tracks/01-perfect.mp3` (Perfect) | `tracks/02-night-changes.mp3` (Night Changes) |
| **Bass + melody** | `tracks/03-starboy.mp3` (Starboy) | `tracks/04-heat-waves.mp3` (Heat Waves) |
| **Identical channels** | `tracks/05-believer.mp3` (Believer) | `tracks/06-shape-of-you.mp3` (Shape of You) |

*Rights transparency:* These six MP3 files were supplied and approved by the project owner for this website. This repository does not independently document external recording rights. No additional music recordings or sound-effect files are introduced.

---

## Opening Behavior, Themes & Accessibility

- **Silent entrance by default:** Loading, scrolling, swiping, and skipping never play audio automatically. Only explicit playback actions start sound.
- **Native scroll & skip:** You can scroll down, swipe up, press `ArrowDown`/`PageDown`, or click **Skip opening** / **Skip animation** (or press `Escape` during boot) to enter the studio immediately. A 16-second boot timeout automatically clears the preloader as a fallback.
- **Reduced motion & keyboard support:** Respects `prefers-reduced-motion: reduce`, skips the boot animation automatically when reduced motion or a URL hash is present, and preserves focus management, keyboard controls, and touch interactions.
- **Continuous pointer reticle:** Subtle fine-pointer cursor ring carries from admission into the studio without intercepting UI controls.
- **Color themes via URL query parameter:**

| Query Parameter | Alias | Theme Palette |
| --- | --- | --- |
| `?theme=mineral` *(default)* | `?theme=navy` | Midnight Navy (`#081629`), Glacier Blue, Coral accents |
| `?theme=analog` | `?theme=ink` | Charcoal (`#101014`), warm bone, subdued brass |
| `?theme=archive` | `?theme=slate` | Slate / Archive (`#192331`) |

---

## Running Locally

> **Do not open `index.html` directly with `file://`.** Browsers block audio `fetch()` requests from `file://` URLs. Always serve the built `dist/` folder over HTTP.

### Prerequisites

- **Python 3** (to run the local static HTTP server, and **NumPy >= 1.24** for math parity checks)
- **Node.js 20+** (only needed if rebuilding bundles or running the JS test suite)

### Windows (Quickest)

Double-click or run:

```cmd
START-LOCAL.cmd
```

This starts `python -m http.server 8765 --bind 127.0.0.1` inside `dist/`. Then open:

```text
http://127.0.0.1:8765/
```

### macOS / Linux (or Manual)

If `dist/` has not been built yet, generate it first with `node publish.cjs`. Then run:

```bash
cd dist
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/` in your browser.

---

## Build, Test & Verification

The repository pins **Three.js `0.184.0`** and **esbuild `0.27.4`** in `package-lock.json` and includes pre-built bundles so you can run `node publish.cjs` directly or rebuild from source.

### 1. Install dependencies & rebuild bundles *(needed only after editing source files)*

```bash
npm ci
npm run build
node publish.cjs
```

- `npm run build` bundles `press-entry.js` → `press.bundle.js` (IIFE, minified) and `real-model-entry.mjs` → `real-model.bundle.js` (ESM, minified).
- `node publish.cjs` copies all active runtime HTML, JS, CSS, font, hero image, and MP3 files into `dist/`.

### 2. Run automated tests

```bash
# Repository integrity check (vercel.json, 6/6 MP3 SHA-256 hashes, bundle sizes, JS syntax)
npm run lint

# Main regression suite (auto-stages dist/ via pretest hook: node publish.cjs)
npm test

# Targeted math, audio buffer resilience, and Open Graph / UI polish suites
npm run test:math-audio-ui

# Run lint + main + math/audio/UI + archived legacy 3D tests together
npm run test:all

# Headless Chrome/Edge browser E2E suite (auto-uses native Node 22+ WebSocket)
npm run test:e2e

# Archived legacy 3D scene/layout tests (not part of the active photo runtime)
npm run test:legacy-3d
```

### 3. Run independent Python / NumPy mathematical verification

Install Python requirement (`requirements.txt`):

```bash
pip install -r requirements.txt
```

Verify the linear transformation, rank–nullity, and parity with JavaScript:

```bash
# Standalone NumPy verification of A = [[0.5, 0.5]], linearity, kernel, range, rank–nullity
python assessment.py

# Browser/JS-to-NumPy parity check across generated audio fixtures
node test.cjs fixtures.json
python assessment.py fixtures.json

# Independent NumPy parity check for math-pair.js (576,000 prepared pairs) and core.js (576,000 legacy pairs)
python verify-math-pair.py
```

Historical verification logs are recorded in [TEST_RESULTS.txt](TEST_RESULTS.txt).

---

## Deployment (Vercel)

Static deployment is configured in [vercel.json](vercel.json) (`buildCommand: "node publish.cjs"`, `outputDirectory: "dist"`, `installCommand: ""`), along with HTTP security headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) and immutable 1-year cache headers for `/assets/fonts/*` and `/tracks/*`.

- No npm install step is required during Vercel builds because the bundled assets are committed.
- `.gitattributes` keeps runtime text files byte-identical across Windows, Git archives, and Vercel.
- `release-manifest.json` records hashes for the release artifacts.

---

## Repository Structure

```text
Vanishing-Sound-Studio/
├── index.html                    # Main application entry point (chapters, controls, #proof)
├── studio.js                     # Core audio decoding, playback orchestration, scope & proof wiring
├── core.js                       # Legacy synthetic 4-second PCM generator & mix/rms helpers
├── math-pair.js                  # Exact same-recording pair generator (opposite / layered / same)
├── transport.js                  # Playback transport controller
├── press-entry.js / press.bundle.js  # Bundled interactive UI, wave, entrance & motion logic
├── *.css                         # Modular styling (bench, theme, editorial, proof-bridge, etc.)
├── *.mjs                         # ES modules for wave geometry, scope, motion, theme, title cue
│
├── tracks/                       # Six owner-supplied MP3 recordings
│   ├── 01-perfect.mp3            #   Opposite channels (Stereo)
│   ├── 02-night-changes.mp3      #   Opposite channels (Mono)
│   ├── 03-starboy.mp3            #   Bass + melody (Stereo)
│   ├── 04-heat-waves.mp3         #   Bass + melody (Mono)
│   ├── 05-believer.mp3           #   Identical channels (Stereo)
│   └── 06-shape-of-you.mp3       #   Identical channels (Mono)
│
├── assets/
│   ├── approved-studio-hero.png  # Active approved studio artwork
│   ├── fonts/                    # Barlow Condensed & Space Grotesk TTFs + OFL licenses
│   └── ...                       # Archived/reference textures & rear-room plates
│
├── publish.cjs                   # Stages active production runtime into dist/
├── START-LOCAL.cmd               # Windows launcher serving dist/ on http://127.0.0.1:8765/
├── vercel.json                   # Vercel static deployment config
├── package.json / package-lock.json
├── release-manifest.json         # File integrity manifest
│
├── assessment.py                 # NumPy verification of T(L,R), rank–nullity & fixture parity
├── verify-math-pair.py           # NumPy verification of math-pair.js and core.js outputs
├── test.cjs / test-*.mjs / test-*.cjs  # Automated JS/Node test suites
├── requirements.txt              # Python dependency (numpy>=1.24)
│
├── real-model-entry.mjs / real-model.bundle.js / room.bundle.js / rigged-monitor/ / research-assets/
│                                 # Archived 3D experiments (kept in source, not published in dist/)
├── CHANGELOG.md                  # Full version history (6.x through 7.5.2)
├── TEST_RESULTS.txt              # Recorded test & QA summaries
├── THIRD_PARTY_ASSETS.md         # Asset provenance and licensing notes
└── THIRD_PARTY_THREE_LICENSE.txt # Three.js MIT license
```

---

## Visual Design & Technical Scope

The active production runtime (`dist/`) uses the **approved studio photograph** (`assets/approved-studio-hero.png`) paired with:

- Scroll-linked signal routing and a layered Wave 1 flowing membrane
- Subtle masked cone response tied to actual output energy
- Exact 20 ms PCM oscilloscope rendering and the frozen sample bridge into `#proof`
- Kinetic typography using local **Barlow Condensed** and **Space Grotesk** fonts

> **Important distinction:** The active public site is a **photo-based animated studio**, not a live photorealistic 3D reconstruction. Earlier Three.js / WebGL 3D studio experiments (`real-model.bundle.js`, `room.bundle.js`, `studio-v72.mjs`, `rigged-monitor/`, etc.) remain archived in the repository source for reference and rollback, but are excluded from `publish.cjs` and the published runtime.

---

## Credits & Licensing

- **Design & Implementation:** AI-assisted design and implementation for Module 4 (Linear Transformations and Rank–Nullity).
- **Fonts:** [Barlow Condensed](assets/fonts/OFL-Barlow.txt) (Bold & Medium) and [Space Grotesk](assets/fonts/OFL-Space-Grotesk.txt) (Regular & Bold), SIL Open Font License 1.1.
- **3D Engine (source/archive):** [Three.js](THIRD_PARTY_THREE_LICENSE.txt) (`0.184.0`), MIT License.
- **Textures & Environments (historical/archived source):** Poly Haven CC0 (`studio_small_08`, `studio_small_04`, walnut veneer 02, denim fabric 05, concrete floor) — see [polyhaven.com/license](https://polyhaven.com/license).
- **Reference Documentary Photo:** Dejan Krsmanovic, CC BY 2.0 — see [THIRD_PARTY_ASSETS.md](THIRD_PARTY_ASSETS.md) for source link and attribution details.
- **Technical References:** [W3C Web Audio channel down-mixing](https://www.w3.org/TR/webaudio/#down-mix) and [Ableton Live Utility](https://www.ableton.com/en/live-manual/12/live-audio-effect-reference/#utility).
- **Audio:** Six owner-supplied MP3 recordings preserved byte-for-byte in `tracks/`. Legacy `core.js` uses original synthesized waveforms for deterministic testing.

Full asset provenance is documented in [THIRD_PARTY_ASSETS.md](THIRD_PARTY_ASSETS.md).

---

## Limitations & Historical Notes

- **Different songs in default mode:** Comparing Stereo vs. Mono in the default playlist switches between two different recordings. Use **Compare this recording** (and **Prepare exact example**) for valid same-signal mathematical comparisons.
- **Spectral bass approximation:** The `layered` prepared example uses a 150 Hz two-stage causal low-pass filter to approximate shared bass. It is not commercial stem separation.
- **Cross-device QA:** Automated Node and Python/NumPy suites verify math parity, signal routing, and logic. Sustained native 60 FPS performance, cold-network audio latency, and physical headphone/speaker listening depend on the visitor's device and browser.
- **Older versions (6.6 – 7.5.2):** Detailed release-by-release development notes have been kept in [CHANGELOG.md](CHANGELOG.md) rather than duplicated here.
