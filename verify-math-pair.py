"""Independent NumPy check of V7 prepared examples from deterministic synthetic input."""
import subprocess
import numpy as np
from pathlib import Path
home=Path(__file__).resolve().parent
source=r"""
const Pair=require('./math-pair.js'),rate=48000,n=192000;
const x=Float32Array.from({length:n},(_,i)=>.57*Math.sin(2*Math.PI*80*i/rate)+.39*Math.sin(2*Math.PI*900*i/rate));
process.stdout.write(Buffer.from(x.buffer));
for(const k of ['opposite','layered','same']){
 const l=new Float32Array(n),r=new Float32Array(n),m=new Float32Array(n);
 Pair.prepare(k,x,rate,l,r,m);
 for(const a of [l,r,m])process.stdout.write(Buffer.from(a.buffer));
}
"""
raw=subprocess.check_output(['node','-e',source],cwd=home)
data=np.frombuffer(raw,dtype='<f4').reshape(10,192000)
x=data[0];rows=data[1:].reshape(3,3,192000)
Q=1048576;a=1-np.exp(-2*np.pi*150/48000)
b=np.empty_like(x);b1=b2=0.
for i,value in enumerate(x):
 b1+=a*(float(value)-b1);b2+=a*(b1-b2);b[i]=b2
res=(x.astype(np.float64)-np.array(b,dtype=np.float64))
# The JS approximation stores causal bass and residual into Float32 first;
# recompute residual from full-precision filter state for exact dyadic parity.
b1=b2=0.;res=np.empty_like(x)
for i,value in enumerate(x):
 b1+=a*(float(value)-b1);b2+=a*(b1-b2);res[i]=float(value)-b2
peak=max(np.max(np.abs(b.astype(np.float64)+res.astype(np.float64))),np.max(np.abs(b.astype(np.float64)-res.astype(np.float64))))
gain=min(1,(.98-2/Q)/max(peak,.000001))
expected_b=np.floor(b.astype(np.float64)*gain*Q+.5)/Q
expected_m=np.floor(res.astype(np.float64)*gain*Q+.5)/Q
for k,(l,r,m) in zip(('opposite','layered','same'),rows):
 assert np.array_equal(m,((l.astype(np.float64)+r.astype(np.float64))*.5).astype(np.float32))
 assert np.max(np.abs([l,r]))<=.98
 if k=='opposite':assert np.count_nonzero(m)==0 and np.array_equal(l,-r)
 if k=='same':assert np.array_equal(l,r) and np.array_equal(l,m)
 if k=='layered':
  assert np.array_equal(m,expected_b.astype(np.float32))
  assert np.array_equal(l,(expected_b+expected_m).astype(np.float32))
  assert np.array_equal(r,(expected_b-expected_m).astype(np.float32))
 print(k,'RMS',np.sqrt(np.mean(m.astype(np.float64)**2)))
print('PASS independent NumPy 576,000 prepared pairs, exact filtered approximation and digital mean.')

# Independently decode the legacy core's exact PCM (not regenerated examples).
legacy=r"""
const V=require('./core.js');
for(const k of ['opposite','layered','same']){const c=V.clip(k);for(const a of [c.L,c.R,c.M])process.stdout.write(Buffer.from(a.buffer));}
"""
legacy_raw=subprocess.check_output(['node','-e',legacy],cwd=home)
legacy_rows=np.frombuffer(legacy_raw,dtype='<f4').reshape(3,3,192000)
for k,(l,r,m) in zip(('opposite','layered','same'),legacy_rows):
    assert np.array_equal(m,((l.astype(np.float64)+r.astype(np.float64))*.5).astype(np.float32))
    print('legacy',k,'PASS',len(m))
print('PASS independent NumPy 576,000 legacy core sample pairs.')
