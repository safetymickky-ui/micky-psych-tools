import numpy as np
from hmmlearn import hmm

states = ["D", "E", "M"]
ratings = ["low", "ok", "high"]

# Hidden layer: the same chain as Part 1
A = np.array([[0.80, 0.18, 0.02],
              [0.06, 0.90, 0.04],
              [0.15, 0.25, 0.60]])
# Row = hidden state, column = rating
B = np.array([[0.70, 0.25, 0.05],
              [0.15, 0.70, 0.15],
              [0.05, 0.30, 0.65]])
# Week 1 starts from the stationary distribution
p0 = np.array([0.258, 0.663, 0.079])

week = ["ok", "low", "low", "ok", "low", "low",
        "low", "ok", "ok", "high", "high", "ok"]
o = [ratings.index(r) for r in week]

# 1. Filtering (forward algorithm)
alpha = p0 * B[:, o[0]]
alpha = alpha / alpha.sum()
belief = [alpha]
for t in range(1, len(o)):
    # predict with A, then weigh by the rating
    alpha = (alpha @ A) * B[:, o[t]]
    # rescale so the three numbers sum to 1
    alpha = alpha / alpha.sum()
    belief.append(alpha)
belief = np.array(belief)
print("filtered\n", belief.round(2))
print("filter: ", [states[i] for i in belief.argmax(1)])

# 2. Decoding (Viterbi), using all 12 weeks
logd = np.log(p0) + np.log(B[:, o[0]])
back = []
for t in range(1, len(o)):
    # m[i, j]: best path ending in i, then i -> j
    m = logd[:, None] + np.log(A)
    back.append(m.argmax(axis=0))
    logd = m.max(axis=0) + np.log(B[:, o[t]])
path = [int(logd.argmax())]
for b in reversed(back):
    path.append(int(b[path[-1]]))
path = path[::-1]
print("viterbi:", [states[i] for i in path])

# 3. Learning (Baum-Welch): fit A and B
#    from ratings alone.
#    Simulate 100 people x 52 weekly ratings.
rng = np.random.default_rng(7)
X, lengths = [], []
for person in range(100):
    s = rng.choice(3, p=p0)
    for t in range(52):
        X.append(rng.choice(3, p=B[s]))
        s = rng.choice(3, p=A[s])
    lengths.append(52)
X = np.array(X).reshape(-1, 1)

# EM finds local optima, so restart 10 times
fits = []
for seed in range(10):
    m = hmm.CategoricalHMM(n_components=3, n_iter=500,
                           tol=1e-6, random_state=seed)
    m.fit(X, lengths)
    fits.append((m.score(X, lengths), m))
print("log-likelihoods:",
      sorted(round(f[0]) for f in fits))
best = max(fits, key=lambda f: f[0])[1]

# Name states by how often they give "low"
order = np.argsort(best.emissionprob_[:, 0])[::-1]
B_fit = best.emissionprob_[order]
A_fit = best.transmat_[np.ix_(order, order)]
print("fitted B\n", B_fit.round(2))
print("fitted A\n", A_fit.round(2))
