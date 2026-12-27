# kendi UV açıcımız: parça + bakış yönüne göre düz adacıklar, üst üste binme yok
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from yont import *
d=np.load('g1.npz'); V,F=d['V'],d['F']; n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); c=V[F].mean(1).astype(np.float32); h=.004
g=np.stack([alan(c+A(*(h if i==j else 0 for j in range(3))))-alan(c-A(*(h if i==j else 0 for j in range(3)))) for i in range(3)],-1); 
if (n*g).sum()<0: n=-n
n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-12); X,Y,Z=c.T; ax=np.abs(X); sx=(X>0).astype(int)
KDm=np.min([L(c-A(*q)) for q in KE],0); q=c.copy(); q[:,0]=ax; kd=np.minimum(kap(q,KOL[0],KOL[1],0,0),kap(q,KOL[1],KOL[2],0,0))
part=np.where(Y>.80,0,1); part=np.where((Y>1.215)&(ax>.14),2+sx,part); part=np.where((KDm<.115)&(Z<-.27),4,part); part=np.where((part==1)&(kd<.125)&(ax>.29)&(Y>.28),5+sx,part); part=np.where((part==1)&(Y<.15),7+sx,part)
E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); fi=np.tile(np.arange(len(F)),3); o=np.lexsort(E.T[::-1]); e=E[o]; fs=fi[o]; s=(e[1:]==e[:-1]).all(1); a,b=fs[:-1][s],fs[1:][s]; ks=[(a,b)]; k=np.array(ks[0])
D=np.array([[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]],float); sk=n@D.T; on=(part==0); sk[on,0]+=.28*(Z[on]>.02); sk[:,4:]-=.12
for _ in range(25): t=sk.copy(); np.add.at(t,k[0],sk[k[1]]*.0); 
yon=sk.argmax(1); 
def et(): return part*6+yon
for _ in range(30): # pürüzlü sınırları çoğunluğa uydur
    l=et(); oy=np.zeros((len(F),6)); m=part[k[0]]==part[k[1]]; np.add.at(oy,(k[0][m],yon[k[1][m]]),1); np.add.at(oy,(k[1][m],yon[k[0][m]]),1); oy[np.arange(len(F)),yon]+=.6; oy[sk<.12]=-1; y2=np.where(oy.max(1)>0,oy.argmax(1),yon)
    if (y2==yon).all(): break
    yon=y2
def ada(l): m=l[k[0]]==l[k[1]]; return connected_components(coo_matrix((np.ones(m.sum()),(k[0][m],k[1][m])),shape=(len(F),)*2),directed=False)[1]
for _ in range(6): # küçük adaları komşuya kat
    l=et(); C=ada(l); sz=np.bincount(C); kc=sz[C]<14
    if not kc.any(): break
    for i,j in np.concatenate([k.T,k.T[:,::-1]]):
        if kc[i] and not kc[j] and part[i]==part[j] and sk[i,yon[j]]>.02: yon[i]=yon[j]
C=ada(et()); nC=C.max()+1; AX={0:(0,1),1:(0,1),2:(2,1),3:(2,1),4:(0,2),5:(0,2)}; K=[]
for i in range(nC):
    f=np.nonzero(C==i)[0]; u,v=AX[yon[f[0]]]; P=V[F[f]][:,:,[u,v]].astype(float); P-=P.reshape(-1,2).min(0); ol=1.55 if part[f[0]]==0 and yon[f[0]]==0 else 1.0; K.append((f,P*ol))
def pak(s,pay=.006):
    R=[]; x=y=pay; sat=0
    for f,P in sorted(K,key=lambda q:-q[1][...,1].max()):
        w,h=P.reshape(-1,2).max(0)*s
        if x+w+pay>1: x=pay; y+=sat+pay; sat=0
        if x+w+pay>1 or y+h+pay>1: return None
        R.append((f,P*s+[x,y])); x+=w+pay; sat=max(sat,h)
    return R
lo,hi=.05,2.
for _ in range(30): m=(lo+hi)/2; lo,hi=(m,hi) if pak(m) else (lo,m)
U=np.zeros((len(F),3,2),np.float32)
for f,P in pak(lo): U[f]=P
np.savez('g1.npz',V=V,F=F,U=U); print('ada',nC,'ölçek',round(lo,3))
