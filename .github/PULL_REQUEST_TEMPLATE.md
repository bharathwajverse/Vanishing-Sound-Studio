## Summary
Describe the changes made and why they improve correctness, reliability, accessibility, or maintainability.

## Related Issues
- Closes #

## Mathematical / Audio / UI Impact
- [ ] Preserves $T(L, R) = (L + R)/2$, $A = [\tfrac{1}{2}\ \tfrac{1}{2}]$, $\operatorname{rank}(A) + \operatorname{nullity}(A) = 2$
- [ ] Preserves the six supplied MP3 recordings and silent-by-default opening
- [ ] Preserves existing visual identity and reduced-motion support

## Verification Checklist
- [ ] `npm run build`
- [ ] `node publish.cjs`
- [ ] `npm test`
- [ ] `npm run test:legacy-3d`
- [ ] `node test-math-linearity.mjs`
- [ ] `npm run test:e2e`
- [ ] `python assessment.py` & `python verify-math-pair.py` (with NumPy installed)
