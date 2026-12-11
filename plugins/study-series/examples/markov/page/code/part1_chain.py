import numpy as np

# States: depressed, euthymic, elevated
states = ["D", "E", "M"]

# Row = this week's state, column = next week's
P = np.array([[0.80, 0.18, 0.02],
              [0.06, 0.90, 0.04],
              [0.15, 0.25, 0.60]])
# Each row must be a probability distribution
assert np.allclose(P.sum(axis=1), 1)

# 1. Forecast: p_t = p_0 P^t
p0 = np.array([0.0, 1.0, 0.0])   # euthymic for sure
for t in [1, 2, 5, 20]:
    pt = p0 @ np.linalg.matrix_power(P, t)
    print(t, pt.round(3))

# 2. Stationary distribution:
#    left eigenvector of P with eigenvalue 1
w, v = np.linalg.eig(P.T)
p_star = np.real(v[:, np.argmin(abs(w - 1))])
p_star = p_star / p_star.sum()
print("stationary", p_star.round(3))

# 3. Mean length of a stay: 1 / (1 - P_ii)
stay = 1 / (1 - np.diag(P))
print("mean stay (weeks)", stay.round(1))

# 4. Simulate 200 weeks, then estimate P
#    back from the transition counts
rng = np.random.default_rng(7)
s = [1]
for _ in range(199):
    s.append(rng.choice(3, p=P[s[-1]]))

N = np.zeros((3, 3))
for a, b in zip(s[:-1], s[1:]):
    N[a, b] += 1
P_hat = N / N.sum(axis=1, keepdims=True)
print("counts\n", N.astype(int))
print("P_hat\n", P_hat.round(2))
