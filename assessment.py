"""Run with Python 3 and NumPy: python assessment.py."""
import json
import sys
import numpy as np

A = np.array([[0.5, 0.5]])
NULL = np.array([[1.0], [-1.0]])
RANGE = np.array([[1.0]])

def transform(v):
    """Accept a single shape (2,) pair, or shape (2,N) of stereo samples."""
    return A @ np.asarray(v)

def main():
    rng = np.random.default_rng(42)
    u, v = rng.normal(size=(2, 2, 1000))
    c = -2.5
    rank = int(np.linalg.matrix_rank(A))
    nullity = A.shape[1] - rank
    np.testing.assert_allclose(transform(u+v), transform(u)+transform(v), atol=1e-12)
    np.testing.assert_allclose(transform(c*u), c*transform(u), atol=1e-12)
    np.testing.assert_array_equal(A@NULL, [[0]])
    np.testing.assert_array_equal(transform([1, 1]), RANGE[:,0])
    assert int(np.linalg.matrix_rank(NULL)) == nullity == 1
    assert int(np.linalg.matrix_rank(RANGE)) == rank == 1
    assert rank + nullity == A.shape[1] == 2
    for channels, out in [((.6,-.6), 0), ((.6,.6), .6), ((.8,-.2), .3)]:
        np.testing.assert_allclose(transform(channels), [out])
    print(f"A = {A.tolist()}, rank = {rank}, nullity = {nullity}, 1+1=2")
    print("PASS: additivity and homogeneity across 1,000 stereo pairs each.")
    print("PASS: matrix, kernel basis, range basis, rank–nullity, and 3 example outputs.")
    if len(sys.argv) == 2:
        with open(sys.argv[1], encoding="utf-8") as f:
            samples=json.load(f)
        for name, triple in samples.items():
            left, right, mono=triple
            np.testing.assert_allclose(transform([left,right])[0], mono, atol=3e-8)
            print(f"PASS: NumPy agrees with {len(mono):,} browser samples ({name}).")

if __name__=="__main__":
    main()
