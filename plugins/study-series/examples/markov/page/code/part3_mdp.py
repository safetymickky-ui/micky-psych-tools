import numpy as np

states = ["D", "E", "M"]
actions = ["rest", "activate"]

# T[a, s, s2] = P(s2 | s, a), one matrix per action
T = np.zeros((2, 3, 3))
T[0] = [[0.85, 0.14, 0.01],   # rest
        [0.07, 0.90, 0.03],
        [0.10, 0.65, 0.25]]
T[1] = [[0.65, 0.33, 0.02],   # activate
        [0.05, 0.92, 0.03],
        [0.35, 0.10, 0.55]]
# R[s, a]: how this week feels
R = np.array([[-1.0, -1.5],
              [ 1.0,  1.0],
              [ 0.5,  1.6]])

def value_iteration(gamma, tol=1e-10):
    V = np.zeros(3)
    while True:
        # Bellman backup for every (s, a) at once
        Q = R + gamma * np.einsum("asn,n->sa", T, V)
        V_new = Q.max(axis=1)
        if np.abs(V_new - V).max() < tol:
            return V_new, Q
        V = V_new

def stationary(P):
    w, v = np.linalg.eig(P.T)
    x = np.real(v[:, np.argmin(abs(w - 1))])
    return x / x.sum()

for gamma in [0.5, 0.9]:
    V, Q = value_iteration(gamma)
    policy = Q.argmax(axis=1)
    # A fixed policy turns the MDP into a chain
    P_pi = T[policy, np.arange(3)]
    print(f"gamma = {gamma}")
    print("  policy:", [actions[a] for a in policy])
    print("  V:", V.round(2))
    print("  long-run mood:", stationary(P_pi).round(3))

# Q-learning: same problem, but the agent
# does not know T or R
rng = np.random.default_rng(7)
gamma, eta, eps = 0.9, 0.05, 0.1
Qhat = np.zeros((3, 2))
s = 1
for step in range(200_000):
    # epsilon-greedy: random action 10% of weeks
    if rng.random() < eps:
        a = rng.integers(2)
    else:
        a = Qhat[s].argmax()
    s_next = rng.choice(3, p=T[a, s])
    # reward prediction error
    delta = (R[s, a] + gamma * Qhat[s_next].max()
             - Qhat[s, a])
    Qhat[s, a] += eta * delta
    s = s_next
print("Q-learning policy:",
      [actions[a] for a in Qhat.argmax(axis=1)])
print("Qhat\n", Qhat.round(2))
print("Q from value iteration\n",
      value_iteration(0.9)[1].round(2))
