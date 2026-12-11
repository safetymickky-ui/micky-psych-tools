import numpy as np
S=["D","E","M"]; RAT=["low","ok","high"]; ACT=["rest","activate"]
P=np.array([[0.80,0.18,0.02],[0.06,0.90,0.04],[0.15,0.25,0.60]])
B=np.array([[0.70,0.25,0.05],[0.15,0.70,0.15],[0.05,0.30,0.65]])
T=np.zeros((2,3,3))
T[0]=[[0.85,0.14,0.01],[0.07,0.90,0.03],[0.10,0.65,0.25]]
T[1]=[[0.65,0.33,0.02],[0.05,0.92,0.03],[0.35,0.10,0.55]]
R=np.array([[-1.0,-1.5],[1.0,1.0],[0.5,1.6]])
WEEKS=["ok","low","low","ok","low","low","low","ok","ok","high","high","ok"]
def stationary(M):
    w,v=np.linalg.eig(M.T); x=np.real(v[:,np.argmin(abs(w-1))]); return x/x.sum()
PSTAR=stationary(P)
P0=np.array([0.258,0.663,0.079])
def forward(obs,p0=P0):
    a=p0*B[:,obs[0]]; a=a/a.sum(); out=[a]
    for o in obs[1:]:
        a=(a@P)*B[:,o]; a=a/a.sum(); out.append(a)
    return np.array(out)
def viterbi(obs,p0=P0):
    ld=np.log(p0)+np.log(B[:,obs[0]]); bk=[]
    for o in obs[1:]:
        m=ld[:,None]+np.log(P); bk.append(m.argmax(0)); ld=m.max(0)+np.log(B[:,o])
    path=[int(ld.argmax())]
    for b in reversed(bk): path.append(int(b[path[-1]]))
    return path[::-1]
def vi(g,R=R,tol=1e-12):
    V=np.zeros(3)
    while True:
        Q=R+g*np.einsum("asn,n->sa",T,V); Vn=Q.max(1)
        if abs(Vn-V).max()<tol: return Vn,Q
        V=Vn
def threshold(s):
    lo,hi=0.05,0.99; p_lo=vi(lo)[1][s].argmax()
    for _ in range(60):
        mid=(lo+hi)/2
        if vi(mid)[1][s].argmax()==p_lo: lo=mid
        else: hi=mid
    return (lo+hi)/2
if __name__=="__main__":
    np.set_printoptions(precision=4,suppress=True)
    print("stationary",PSTAR)
    o=[RAT.index(w) for w in WEEKS]
    F=forward(o); print(F.round(3)); print(viterbi(o))
    a1=P0*B[:,1]; print("w1 raw",a1,a1.sum(),a1/a1.sum())
    a1n=a1/a1.sum(); pred=a1n@P; print("w2 pred",pred); raw=pred*B[:,0]; print("w2 raw",raw,raw.sum(),raw/raw.sum())
    print("thresholds D",threshold(0),"M",threshold(2))
    for g in [0.5,0.9]:
        V,Q=vi(g); pol=Q.argmax(1); Pp=T[pol,np.arange(3)]
        print(g,V,Q,pol,stationary(Pp))
    # geometric
    k=np.arange(1,16); print((0.8**(k-1)*0.2).round(3))
