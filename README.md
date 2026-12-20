# The Vanishing Sound

An interactive Module 4 mathematics project about what disappears in a stereo-to-mono mix.

The mono map applies `T(L, R) = (L + R) / 2` to each pair of samples. Equal and opposite inputs cancel; a shared component survives. The proof connects this to the range, the null-space direction `(a, -a)`, and rank 1 + nullity 1 = input dimension 2.

## Try it

Open `index.html` in a browser. Use headphones at a comfortable level for the clearest Stereo/Mono comparison. Play **Opposite**, switch to **Mono**, then try **Layered** and **Identical**. The production bundle is included; no npm installation is needed to open the demo. The responsive browser fallback keeps the audio and proof usable when WebGL is unavailable.

## Rebuild and verify

With Node.js and npm:

```sh
npm ci
npm run build
npm test
```

The independent Python assessment uses NumPy:

```sh
python -m pip install -r requirements.txt
python assessment.py
```

The implementation includes a physically modelled speaker, a reversible entry into the signal view, and a held-sample proof. The Realism V3 review covered the tested Windows Chrome desktop and 390 × 844 browser viewport paths, not a physical-phone or continuous FPS claim.

## Development

This project was developed with AI assistance. Three.js is distributed under the notice in `THIRD_PARTY_THREE_LICENSE.txt`.
