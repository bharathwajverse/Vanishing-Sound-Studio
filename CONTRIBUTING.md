# Contributing to The Vanishing Sound — Control Room

Thank you for helping improve **The Vanishing Sound — Control Room**. Every change must preserve the core Module 4 linear algebra demonstration ($T(L, R) = (L + R)/2$, $A = [\tfrac{1}{2}\ \tfrac{1}{2}]$, $\operatorname{rank}(A) + \operatorname{nullity}(A) = 2$), the six supplied MP3 recordings, and the silent-by-default opening experience.

## Branch & Pull Request Workflow

1. **Never commit directly to `main`.** Create a descriptive branch from `main` (e.g. `feat/...`, `fix/...`, `test/...`, `docs/...`).
2. **Use Conventional Commits** (`feat:`, `fix:`, `test:`, `perf:`, `ci:`, `docs:`). Keep commits logically separated and include regression tests with functional fixes.
3. **Preserve existing contributor history and assets.** Do not rewrite history, force-push, or modify the six MP3 files in `tracks/`.
4. **Open a Pull Request** against `main` using the PR template, verify CI passes, and request review from a maintainer before merging.

## Local Setup & Verification

```bash
npm ci
npm run build
node publish.cjs
```

Run the full verification suite before opening a PR:

```bash
npm test
npm run test:legacy-3d
node test-math-linearity.mjs
node test-proof-zero-format.mjs
node test-audio-buffer-preservation.cjs
node test-ui-polish-fixes.mjs
npm run test:e2e
```

For Python / NumPy mathematical parity verification:

```bash
pip install -r requirements.txt
python assessment.py
node test.cjs fixtures.json
python assessment.py fixtures.json
python verify-math-pair.py
```

## Local Browser Preview

Do not open `index.html` over `file://` (browsers block `fetch()` for audio). Serve `dist/` over HTTP:

- Windows: run `START-LOCAL.cmd`, then open `http://127.0.0.1:8765/`
- macOS / Linux: `cd dist && python3 -m http.server 8765 --bind 127.0.0.1`
