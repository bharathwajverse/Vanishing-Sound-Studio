# The Vanishing Sound · Control Room
An interactive audio experiment for Module 4, Linear Transformations and Rank–Nullity.

Open index.html after extraction. On WebGL-capable browsers the opening is a live 3D macro camera and room, followed by the physical scope. Compatible mode is explicitly labeled and uses a model still with accurate sample traces; it is not an equivalent real-time 3D rendering. This build targets smooth motion but native sustained 60 FPS and physical device audio have not yet been certified. Press the pause bars to hold the opening, the triangle to resume, or Skip to enter immediately. Start the recording at low volume with stereo headphones. Compare the same passage in Stereo and Mono. Try all three presets. The proof lets you move along the null-space direction while preserving the average.

For each pair, T(L,R)=(L+R)/2. Equal and opposite inputs vanish. Shared bass survives. Identical inputs stay unchanged. The range is all real numbers and the kernel is spanned by (1,-1), giving rank 1 plus nullity 1 equals 2.

## Development
The offline bundle is included. Use npm ci and npm run build only for source changes. Run npm test. For parity run node test.cjs fixtures.json followed by python assessment.py fixtures.json with NumPy installed. The browser uses JavaScript. The separate Python program checks the transformation.

## Credits
AI-assisted design and implementation. Three.js MIT license included. Poly Haven CC0 Studio Small 08, walnut veneer 02, denim fabric 05 and concrete floor textures. See https://polyhaven.com/license. The studio image by Dejan Krsmanovic is credited with its source and CC BY 2.0 link in the proof. Original synthesized audio.

## Deployment
The official hosting target is Vercel, connected to the existing GitHub repository. The checked-in offline browser bundle is deployed using node publish.cjs (dist). Prior commits preserve the earlier versions. See TEST_RESULTS.txt for verification and remaining visual limitations.
