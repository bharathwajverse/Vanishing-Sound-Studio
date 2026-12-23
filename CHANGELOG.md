## V7.5.4 CI hardening, lint/integrity checks, security headers, and SEO polish

- Upgraded GitHub Actions workflow `.github/workflows/ci.yml` to Node.js 22 (dropping `--experimental-websocket`) with `FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: true`.
- Added `.editorconfig`, `scripts/check-repo.mjs` (`npm run lint` verifying `vercel.json`, `press.bundle.js` / `real-model.bundle.js` size caps, 6/6 `tracks/*.mp3` SHA-256 checksums, and `.mjs`/`.cjs` syntax), plus `pretest`, `stage`, `test:math-audio-ui`, and `test:all` scripts in `package.json`.
- Added Open Graph and Twitter summary-card meta tags in `index.html`, HTTP security/immutable caching headers in `vercel.json`, and automated checks in `test-ui-polish-fixes.mjs`.
- Updated `.gitignore` for Python/fixture temporaries and refreshed `README.md` with CI badge and unified test commands.

## V7.5.3 quality, mathematical verification, and CI hardening

- Fixed proof explorer `-0.000` display edge cases in `sample()` and the `null-a` input handler, and clamped `fixedM ± a` to `[-1, 1]`.
- Preserved already-decoded audio buffers in `studio.js` across `AbortError` cancellations and `activate` timeouts, and clamped volume gain to `[0, 1]` with closed-context guards.
- Wired existing `signal.svg` as `<link rel="icon">` in `index.html` and staged it in `publish.cjs`, eliminating `/favicon.ico` 404 requests; aligned mobile portrait hero action buttons vertically in `field-notes.css`.
- Added automated regression tests (`test-proof-zero-format.mjs`, `test-math-linearity.mjs`, `test-audio-buffer-preservation.cjs`, `test-ui-polish-fixes.mjs`, `test-e2e-browser.mjs`) and GitHub Actions CI, issue/PR templates, `CODEOWNERS`, and `CONTRIBUTING.md`.

## V7.5.2 three-color and audio reliability

- Owner-approved composition and same approved six recordings. Lighter slate-Navy, Glacier and Coral accents and layered surfaces; typography and artwork unchanged.
- Bounded activation/download/decode, cancellation, compressed preload/cache and actual progress. Added stale-operation and data-saving regression. Cold-network latency remains possible.

## V7.5.1 visual-balance review candidate (not production)

- Restores breathing room with genuine medium-weight Barlow title outlines, narrower title field, restrained Navy surfaces, softer desktop artwork boundary and Coral action. No change to camera timing, wave geometry, audio, math, or approved artwork. Entry/exit lag remains the next separate correction.

# V7.5.0 — approved photographic hybrid (2026-12-21)

- Restores the exact public approved speaker and monitor and original camera geometry as the single production experience.
- Combines the public cinematic word beats, studio reveal, native scroll, pointer response, and V7.4 Navy pressure title.
- Wave 1 now grows from the real cone through a subtle translucent curved launch, retains the overlapping satin wave and splits at the monitor.
- Retains the six music files, prepared same-source comparison, exact scope, held sample and full-screen cancellation.
- Optional spoken title uses a local browser voice only after explicit music entry; song starts from the beginning after the cue, or immediately if local speech is unavailable. Scrolling and skipping remain silent.
- Alternate 3D scene remains archived in source, outside the production runtime.

# V7.4.0 — private cinematic creative reset (2026-12-21)

- Replaced the rejected pale dashboard with a full-bleed dark multicolour studio, material-led 3D camera and layered flowing signal.
- New pressure-wave kinetic title, reversible scroll and prepared-only exact PCM convergence chapter.
- Preserved approved photo fallback, six supplied recordings, existing audio engine and mathematical implementation. Local candidate awaiting integrated native review and owner approval; no public release.

## 7.3.0 - Private real-studio revision
- Owner chose genuine 3D and requested corrections to realism, entrance, waves and UI. No public deployment.
- Refined real modeled walnut speaker, woven driver, fine grille, grounded fittings, improved exact approved rear-room derivative; removed duplicate background speakers. Chromatic shaded single transmission route and smoother scope art preserve exact PCM and cancellation.
- Editorial Field Notes product-lab UI with three palettes, clear typography and coordinated accent wave; one projected signal inscribes the actual title before traveling into the monitor.
- Model-first navigation preserves early native scroll. Cached lossless procedural room-light PMREM avoids runtime prefiltering on supported browsers; fallback generates original lights. Exact approved-photo mode remains explicit/compatible fallback.
- Six supplied tracks, audio core, same-recording comparison, proof and math retained. Private only pending owner approval.

## 7.0.0 - Private Commander candidate

- Registered introductory wave to the original speaker and instrument, reduced fog and moved title away from equipment. Native scroll and explicit playback retained.
- Calibrated real perspective-relief mesh for silent approach, same original photograph and exact photo/PCM fallback. No claim of complete 360-degree reconstruction.
- Matched silk/depth/hybrid wave experiments and responsive signal art. Explicit same-recording prepared examples; bass labelled low-pass approximation, no new recordings.
- Three private palette directions and streamlined one-minute story; public 6.18 untouched pending owner approval.

## 6.18.0 - Cinematic WebGL admission

- Refined real-readiness preloader, automatic cinematic prologue, GPU-rendered spatial signal and shader-driven hero transition with a compatible fallback.
- Native scroll scrubs the introduction into the approved studio; persistent fluid pointer trails and click shockwaves do not intercept controls.
- Preserved explicit music consent, exact approved equipment photo, six supplied recordings and mathematical functions.

## 6.17.0 - Scroll-driven studio arrival

- Enter the studio with a deliberate downward scroll or swipe; keep the explicit music entry and silent Skip and keyboard accessibility.
- Added coordinated main-scene scroll motion over the approved single studio photograph, preserving all six tracks and mathematical functionality.

## 6.16.1 - Continuous pointer effect

- Preserve the single cursor reticle across admission removal, scroll, click release and pointer-driven focus restoration; retain keyboard, native input, touch and reduced-motion safeguards.
- Improve ring visibility without changing the hero, music or wave design.

## 6.16.0 — Admission-only refinement

- Reconciled approved 6.15.1 audio runtime and wave swing back into source.
- User-activated red entry cue reveals the same studio through 14 deterministic glass facets and fine luminous seams; 760ms completion, bounded cleanup, no extra sound.
- Retained silent opening, skip, replay, existing keyboard/touch/reduced-motion behavior and the existing direct hero music CTA.

## 6.15.0 — Private refinement

- Broader original copper-to-instrument silk route with tapered fixed anchors, feathered scroll reveal, 13 connected contours and true RMS-driven motion.
- Revised flowing monitor lobes and lower-opacity layered filaments; actual measured PCM remains available independently.
- Subtle, masked selected-output diaphragm response over the approved image; no new equipment.
- Brighter material-led palette, preferred Navy/Glacier/Coral default and separate same-recording comparison.
- Removed visible Photo Studio branding; no change to six MP3s or public deployment.

## 6.14.0 — Six supplied recordings

- Exact owner-supplied MP3 mappings, no other playable audio or entrance cue.
- Decode one selected recording on demand at 48 kHz; cancel stale switches and preserve full duration. Mono averages its own file and upmixes the one resulting channel to both speakers.
- Distinct recordings start at zero; no misleading cross-song cancellation claim.
- Nonloop boundary zero padding, true exact 20 ms PCM, and captured proof remain coherent.
- Existing approved image, motion, colors and silk rendering retained.

## 6.13.0 — Original recordings

- Three twelve-second compositions with synchronized Stereo and exact averaged Mono buffers.
- Preserve the original three category choices, approved artwork, kinetic opening, silk visualizer and exact PCM toggle.
- Drive sample cursor and buffer duration from the actual recording length; verify playback beyond the previous four-second fixture and at 12-second wrap.
- Keep old synthetic fixtures separate from actual original-recording math tests.

## 6.12.0 — Consistent silk visualizer

- Keep the approved photograph and ambient ribbon art throughout unplayed Stereo.
- Retain the single scroll-grown silk route through listening and Mono; taper it into three monitor-aligned paths.
- Use broad RMS-driven ribbon animation and mathematical zero output; an accessible dock toggle reveals exact 20 ms PCM at shared scale.
- No opening, photo asset, math, or audio engine replacement.

## 6.11.0 — cinematic entrance and interaction design

Preserve the approved single-photo studio and scroll-driven physical signal route. Refine the entrance with one coordinated visual timeline, kinetic text, animated background and illustrative signal effects. Add responsive pointer feedback, chapter transitions and polished UI while keeping keyboard, touch and reduced-motion support. Do not change the mathematics or add alternate equipment.

## 6.10.0 — single approved studio, scroll transmission

Owner rejected the mid-scroll replacement of the approved photo equipment with an alternate CG monitor. Remove the replacement and keep the original approved art as the sole photographic stage; all scroll and signal motion occurs on the same speaker and monitor. Use a reversible scroll-triggered single ribbon and three internal lanes, preserve true audio mixing, exact PCM, playback and proof. Keep the prior release in repository history; no alternate equipment mounted.

## 6.9.1 — native visual corrections

Native 6.9 review caught double exposures at the photo-to-3D handoff and empty portrait margins. Replace the broad crossfade with an opaque, narrowly feathered directional wipe and reframe the portrait art. The live hero's broad ribbon visualizer uses actual audio energy, visibly distinguished from the exact PCM scope in the listening bench. Keep zero output flat. Preserve the verified original art and 3D opening.

## 6.9.0 — approved art, single silk transmission

Use the exact approved original studio concept in the overview, with a live perspective-aligned PCM monitor after Play and a reversible transition into the genuine 3D instrument. Completely change the opening and loading graphic to a tapered one-way ribbon, fork into three inside the monitor, and synchronize the speaker swing with the title clock. Shared transparent ribbon styling preserves all 960 exact samples and exact zero cancellation. Distinguish the illustrative route and ambient graphic from measured PCM; preserve the earlier startup safety and audio engine. Native visual verification is separate from automated regression tests.

## 6.8.1 — private cold-start rendering review

Avoid rendering incomplete 3D scenes before the driver, room image or geometric fallback, scanned surfaces and HDR environment have settled. Decode nine embedded scan images once while preserving 15 independent UV textures; hold a genuine macro frame, cap entrance backing resolution to 0.85 DPR, restore normal/adaptive resolution before title exit, and reuse stationary-light shadows. Keep the 16-second labelled compatibility limit and immediate Skip. The paired scene, surface assets, PCM data, proof and camera rail remain unchanged. Automated startup regressions verify policy and source ordering; native cold performance requires separate review.

## 6.8.0 — approved two-object cinematic composition

The user explicitly selected the integrated concept as the artistic benchmark. This iteration focuses on simultaneously staging the real speaker at left and waveform instrument at right, warm studio depth, calibrated tactile materials, unobstructed typography, and continuous audio-led camera motion; not a static substitute for real 3D. Preserve the functional engine and previous release separately.

## 6.7.0 — user-selected studio and signal instrument

A design-focused studio update based on the three images supplied on December 21: a dark wood/linen-cone studio monitor, a professional recording-room background and an industrial multi-channel oscilloscope. The oscilloscope is guided by an ImageGen-customized Archive-theme design and the integrated room concept. Preserve real 3D movement, audio samples, sample bridge and mathematical engine, new entry ribbons and silent/skip/replay behavior. The public build replaces the privately supplied studio photograph with an original generated background inspired by the reference. Original source photo is not redistributed.

## 6.6.2 — cold entrance readiness correction

The recorded 6.6.1 cold load exposed a stale still playing before GPU readiness. Gate the title timeline and moving macro on a rendered WebGL frame; provide immediate Skip and explicit limited compatibility at timeout or failure. Replace old fallback assets with actual matte-scene captures. Preserve audio, proof, all three independent palette designs and warm replay.

## 6.6.1 — matte studio review

Native reviewer rejected the 6.6.0 over-reflective cabinet, wall seams and desk. Retains the geometry but restores restrained Studio Small 08 lighting, matte wood/fabric, smoother shell seam and non-crossing sample routing.

## 6.6.0 — private material-led creative review

- Independently researched, distinct Analog, Mineral and Archive palettes; semantic signal colors and accessible type remain consistent, Archive has a light proof chapter.
- Original live speaker refit: recessed baffle, realistic fasteners, shaped waveguide, subtle surface, grounded contact and physically aligned power cable; improved studio structures and verified CC0 Studio Small 04 environment light.
- Tracked live diaphragm point, shared sample cursor and true PCM scope convergence rail; matching centered full-width Mono composition on larger screens.
- New registered opening typography and a carried frozen-sample proof ribbon. Previous live 3D entry, audio engine and independent math remain.
- No public release or artistic final approval implied.

## 6.5.0 — private cinematic art-direction candidate

Localized cinematic studio lighting, neutral materials and dark room depth; Barlow Condensed and Space Grotesk licensed and locally hosted. Retains 6.4.1 compact instrument and exact proof continuity. Private visual review required.

## 6.4.1 — private compact instrument candidate

Simplify mobile scope markings, use thicker actual PCM traces, maintain shared scale, align bridge to responsive screen coordinates, and preserve paused redraw. Pending native visual approval.

## 6.4.0 — private creative review (not production)

- Three alternative color directions with matched camera, physical speaker geometry, and controls.
- Restore exact held sample into proof; separate Restore and Capture now; mode-dependent narrative and explicit prediction.
- Responsive projected instrument framing, larger scope strokes and semantic legend, resize progress preservation.
- Original procedural monitor micro-surface detail and palette-coordinated 3D lighting.
- Reversible sample-driven cone-to-analyzer bridge and real studio context after discovery.
- Existing 6.3 public release retained. Evidence must distinguish unit/projection assertions, browser render checks, physical hardware listening, and artistic approval.

## 6.3.0 restoration candidate — private review only

Restores the actual 6.0.0 live three-dimensional macro-to-studio admission and connected physical scope journey, rather than the rejected photographic 6.2 creative direction. No prior source snapshot is overwritten. The photographic 6.1.0 (private d3b58b9) and rejected 6.2.0 (private 61759ae, archive SHA-256 b4965dce478664a90adf6dc459f04f175135713947bf92568d37eca28879e2cb) remain recoverable. They replaced the previously accepted admission animation and were not chosen as the creative foundation. Removes per-chapter forced layout, updates scroll-linked camera in the owning scroll frame, uses one live WebGL playback loop with actual audio output timestamps when available, calibrates exact PCM traces, caches shadow maps and uses adaptive capped pixel ratio. Reuses existing verified graphitic monitor refinement and narrow viewport scope framing. No artistic final approval, native sustained performance or device audio certification implied.

# The Vanishing Sound · Release history
## 6.0.0 — Control Room | 20 December 2026
A graphite monitor, studio reflections, a continuous dolly to the scope and a softer title reveal. The previous metal wipe is retired. The opening and recording each have independent icon controls. Skip, Escape, replay and reduced motion remain available.

## Earlier design milestones
- Real Materials and Editorial Acoustic — scanned studio surfaces and audio-controlled driver.
- Editorial Crafted, Continuity, Admission, Cinema and Bench — listening desk, title sequence, scene continuity, physical camera and waveform studies.
- Realism V3 and Material Motion — material and lighting comparisons.
- Two Trace Press — a passage through the diaphragm to a signal chamber.
- Signal Bus (including review 5 and 6) — aligned traces, phase cancellation and interactive proof.
- Motion and Motion Review 2 — reversible camera and chapter animation.
- Continuous Room, Signal Film, Studio Depth, Atmosphere, Textured Studio, Cinematic Rebuild, Studio Review, World First and Lighting Study — earlier design experiments.

These milestones record design history. Superseded review builds are retained privately.
