"""Independent NumPy verification of exact browser-source PCM (not MP3)."""
import subprocess
import numpy as np
from pathlib import Path

source = r"""
import { getOriginalClip, renderOriginalStems, ORIGINAL_TRACKS } from './original-music.mjs';
for (const kind of Object.keys(ORIGINAL_TRACKS)) {
 const {L,R,M}=getOriginalClip(kind);
 const {shared,side}=renderOriginalStems(kind);
 for (const wave of [L,R,M,shared,side]) process.stdout.write(Buffer.from(wave.buffer));
}
"""
raw = subprocess.check_output(["node", "--input-type=module", "-e", source],cwd=Path(__file__).resolve().parent)
assert len(raw) == 3*5*576000*4
data = np.frombuffer(raw,dtype="<f4").reshape(3,5,576000)
for kind, (l,r,m,b,s) in zip(("opposite","layered","same"),data):
    projected = ((l.astype(np.float64)+r.astype(np.float64))*.5).astype(np.float32)
    assert np.array_equal(projected,m)
    assert np.allclose(m,b,rtol=0,atol=4e-8)
    assert np.array_equal(l,(b+s).astype(np.float32))
    assert np.array_equal(r,(b-s).astype(np.float32))
    assert np.all(np.isfinite((l,r,m)))
    assert np.max(np.abs((l,r))) < .48
    if kind=="opposite": assert np.count_nonzero(m)==0
    if kind=="same": assert np.array_equal(l,r)
    print(kind, "mono RMS", np.sqrt(np.mean(m.astype(np.float64)**2)), "sample count",len(m))
print("PASS: independent NumPy cross-check for 1,728,000 samples")
