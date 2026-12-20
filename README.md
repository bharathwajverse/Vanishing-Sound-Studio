# The Vanishing Sound
**College project: Module 4 — Linear Transformations and Rank–Nullity**

Studio revision for review. This package contains the original math and a real-time 3D scene, with CPU rendering when WebGL is unavailable. No online connection is needed for either renderer.

Real-life application: before releasing a stereo mix, an audio engineer checks how it plays in mono. The website gives you that role using a controlled set of three original clips. A stereo melody vanishes when you switch to mono. Listen, watch the same audio samples in the mixer, then use linear algebra to explain why. Audio is original and synthesized; no downloads, microphones, servers, accounts or paid dependencies are needed to use the demo.

## Run
1. Extract the entire ZIP. Open **index.html** in Chrome or Edge. Keep the extracted files together; the stylesheet, icon and 3D bundle are loaded locally.
2. Turn your volume down first and use stereo headphones if available. A phone speaker or a device with mono accessibility audio may also average “Stereo” playback, hiding the audible difference. The visual works without sound either way.
3. Click Play clip, then Mono. Try all three examples.
4. Optional: serve the folder from localhost with **python -m http.server 8080 --bind 127.0.0.1**, then open http://localhost:8080.

To run the separate assessment, install NumPy with **python -m pip install -r requirements.txt**, then run **python assessment.py**. For browser/NumPy output parity, run **node test.cjs fixtures.json** and then **python assessment.py fixtures.json**. The browser runs JavaScript, not Python; NumPy independently implements the same transformation for the assessment.

## Demo storyline / viva (~60 seconds)
1. **The disappearing melody.** “These are two channels. When I average them, a sound vanishes. Where did it go?”
2. **Same clip, new mode.** Play Opposite channels in Stereo and switch to Mono. The forms on the left and right are opposites, so their average is zero at every sample.
3. **Real-world consequence.** Choose Bass + disappearing melody. Stereo has bass and melody. In mono, the bass stays and the melody cancels. This is why a mix can sound different on a mono output.
4. **Show the Module 4 proof.** Point to A = [½, ½]. The null space is all (a, −a), the range is all ℝ and rank and nullity are 1 each. Show additivity and homogeneity in the panel, and run assessment.py.

## Syllabus checklist
- **Definition and properties:** T: ℝ² → ℝ, T(L,R) = (L+R)/2. Addition and scalar multiplication respect T.
- **Matrix:** row A = [½, ½]. A multiplies the column [L, R]ᵀ.
- **Null space and its dimension:** T(a, −a) = 0; basis {(1, −1)}, dimension one.
- **Range and rank:** any m is T(m,m), so range = ℝ (basis {1}), rank one. Actual samples are bounded to keep playback within range; the mathematical map is defined on all real input pairs.
- **Rank–nullity:** 1 + 1 = dim ℝ² = 2. This statement is per sample. The transformation runs on each pair of a real clip.
- **NumPy:** array multiplication, matrix rank, basis and property checks, optional browser parity.
- **Potential viva trick:** rank stays 1 even when a specific input gives zero. Rank describes the transformation, not the output for one input.
- **Can you reconstruct the original stereo from mono?** No. For any mono value m, both (m,m) and (m+a,m−a) give it. The missing component lies in the null space.

## Studio art direction
The opening is a full-width studio with the title and room composed together. Replay and Skip sit on the console instead of over the speakers. The room glides in with an eased camera move and restrained practical lighting. Mono reuses the mint output color across the mixer display, title accent and playback selector, with no added sound effect.

One camera in one scene: a wide establishing shot shows both speakers and the mixer; playing directs attention to the input traces; switching to Mono brings the monitor closer, keeping both inputs visible as the output goes flat. The baseline bass example then shows a nonzero mono output. Replay/Skip Intro controls are available and the site respects reduced-motion preferences. The coloured traces come from the same three arrays used for playback. On very limited browsers there is a final accessible waveform view.

Design references: [The Spark](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) (story-led camera), [Hilo Studio Lab](https://hilostudiolab.com/en/blog/interactive-3d-training-courses) (point to the detail being explained). No assets from these references are included.

Status: local review build, not published. Cloud Chrome verified the real-time software-rendered room and core interaction. The GPU path and physical device review remain open. See TEST_RESULTS.txt.

Reference: W3C Web Audio API, §4.5, Down Mixing Speaker Layouts (https://www.w3.org/TR/webaudio/).

Playback-controller regression check (simulated audio clock, not physical-device playback): `node test-playback.cjs`.

For camera-state and projection checks with a simulated canvas, run `node test-room.cjs`. This does not replace visual or device review.
