# pelerin, yaka, broş, taç, göz, bıyık, kılıç: (köşe, yüz, uv, malzeme, kemik ağırlığı)
import numpy as np
from yont import *
P=[]
def ek(ad,V,F,U,mat,W): P.append((ad,np.array(V,float),np.array(F,int),np.array(U,float),mat,W))
def izgara(fn,nu,nv,uv,kap_=False):
    V=[];U=[];F=[]
    for i in range(nu+1):
        for j in range(nv+1): V.append(fn(i/nu,j/nv)); U.append(uv(i/nu,j/nv))
    q=nv+1
    for i in range(nu):
        for j in range(nv): a=i*q+j; F+=[(a,a+q,a+1),(a+1,a+q,a+q+1)]
    return np.array(V),F,np.array(U)
kutu=lambda u0,u1,v0,v1:(lambda a,b:(u0+a*(u1-u0),v0+b*(v1-v0)))
# pelerin
kv=[0,.12,.25,.45,.7,1]; I=lambda v,k:np.interp(v,kv,k)
def pel(a,v):
    u=a*2-1; T=I(v,[2.80,2.66,2.30,1.86,1.66,1.60]); t=u*T; k=1+.055*np.clip(v-.15,0,1)*np.cos(u*1.75*9); x=I(v,[.20,.305,.405,.440,.470,.515])*np.sin(t)*k; z=-I(v,[.18,.245,.285,.33,.39,.47])*np.cos(t)*k-.0; y=I(v,[.805,.775,.70,.52,.31,.07])-.03*np.cos(t)*0-.09*np.clip(-np.cos(t),0,1)*np.interp(v,[0,.3],[0,1])*(v<.6); return (x,y,z)
V,F,U=izgara(pel,44,18,lambda a,b:(.79+.004+b*.202,.002+a*.78))
for _ in range(14):
    d=alan(V.astype(np.float32),False); h=.006; g=np.stack([alan((V+np.eye(3)[i]*h).astype(np.float32),False)-alan((V-np.eye(3)[i]*h).astype(np.float32),False) for i in range(3)],-1); g/=np.maximum(L(g)[:,None],1e-6); g[:,1]*=.35; V=V+g*np.clip(.03-d,0,.03)[:,None]*.9
ek('pelerin',V,F,U,'kumas','pel')
# yaka: boyun çevresinde kıvrımlı kumaş
def yaka(a,b):
    t=a*2*np.pi; on=np.clip(np.cos(t),0,1)**3; f=b*2*np.pi; r=.056*(1+.12*np.sin(3*t+f*2)); ro=(1+.0*on); c=np.array([.235*np.sin(t),.80-.075*on+.012*np.cos(2*t),.222*np.cos(t)-.0]); n=np.array([np.sin(t),0,np.cos(t)]); return c+n*np.cos(f)*r*1.05+np.array([0,1,0])*np.sin(f)*r*(1-.35*on)
V,F,U=izgara(yaka,40,10,lambda a,b:(.86+b*.05,.25+a*.28)); ek('yaka',V,F,U,'kumas','gogus')
def kure(c,r,nu,nv,uv,R=np.eye(3)):
    def fn(a,b): t=a*2*np.pi; f=b*np.pi; q=np.array([np.sin(f)*np.cos(t),np.sin(f)*np.sin(t),np.cos(f)])*r; return R@q+np.array(c)
    return izgara(fn,nu,nv,uv)
al=lambda a,b:(.52+.15*a,.82+.14*b)
V,F,U=kure((0,.728,.272),(.040,.040,.018),14,8,al); ek('bros',V,F,U,'altin','gogus')
# taç
TR=np.array([[np.cos(-.07),-np.sin(-.07),0],[np.sin(-.07),np.cos(-.07),0],[0,0,1]]); TC=np.array([.012,1.300,.02]); n=36
def tac(a,b,ic):
    t=a*2*np.pi; u=(a*6)%1; dis=abs(u-.5)*2; tepe=.060+.090*(dis**1.15); y=b*tepe; r=.112+.028*(y/.15)-(.010 if ic else 0); return TR@np.array([np.sin(t)*r,y,np.cos(t)*r])+TC
for ic in(0,1):
    V,F,U=izgara(lambda a,b:tac(a,b,ic),n,3,lambda a,b:(.50+.19*a,.80+.17*b)); F=[(a,c,b) for a,b,c in F] if ic else F; ek('tac',V,F,U,'altin','bas')
for yb,rr in((.012,.0085),(.050,.0065)):
    V,F,U=izgara(lambda a,b:TR@np.array([np.sin(a*2*np.pi)*(.114+.02*yb/.1+np.cos(b*2*np.pi)*rr),yb+np.sin(b*2*np.pi)*rr,np.cos(a*2*np.pi)*(.114+.02*yb/.1+np.cos(b*2*np.pi)*rr)])+TC,30,5,al); ek('tac',V,F,U,'altin','bas')
for i in range(6): t=i/6*2*np.pi; V,F,U=kure(TR@np.array([np.sin(t)*.139,.160,np.cos(t)*.139])+TC,(.0165,)*3,8,6,al); ek('tac',V,F,U,'altin','bas')
# gözler: bakış yönüne dönük, doku öne izdüşüm
for s in(-1,1):
    g=np.array([GY[0]*s*.35,GY[1],GY[2]]); g/=np.linalg.norm(g); r=np.cross([0,1,0],g); r/=np.linalg.norm(r); up=np.cross(g,r); R=np.stack([r,up,g],1); V,F,U=kure((0,0,0),(GR-.0035,)*3,24,14,lambda a,b:(0,0)); U=np.stack([.1+V[:,0]/GR*.0985,.89+V[:,1]/GR*.0985],-1); F=[f for f in F if V[list(f)][:,2].mean()>-.01]; V=V@R.T+np.array([s*GOZ[0],GOZ[1],GOZ[2]]); ek('goz',V,F,U,'goz','bas')
# bıyık
for s in(-1,1):
    for y0,dy,uz in((.972,.035,.30),(.955,-.02,.33),(.940,-.085,.30)):
        a=np.array([s*.105,y0,.315]); V=[];U=[];F=[]
        for i in range(7): t=i/6; c=a+np.array([s*uz*t,dy*t-.075*t*t+.03*t,-.02*t-.20*t*t]); w=.0030*(1-t)+.0004; V+=[c+[0,w,0],c-[0,w,0]]; U+=[(.75,.85),(.75,.86)]
        for i in range(6): F+=[(2*i,2*i+1,2*i+2),(2*i+2,2*i+1,2*i+3)]
        ek('biyik',V,F,U,'ciftyuz','bas')
# tahta kılıç (sağ el: x eksi)
el=np.array([-KOL[2][0]-.012,KOL[2][1]-.035,KOL[2][2]+.035]); y_=np.array([-.16,.93,.36]); y_/=np.linalg.norm(y_); x_=np.cross(y_,[0,0,1.]); x_/=np.linalg.norm(x_); z_=np.cross(x_,y_); SR=np.stack([x_,y_,z_],1)
def prizma(kes):  # kesit listesi: (y, yarı en, yarı kalınlık), kenarı pahlı
    V=[];F=[];U=[]
    for y,w,d in kes:
        for a,b in((1,.35),(.55,1),(-.55,1),(-1,.35),(-1,-.35),(-.55,-1),(.55,-1),(1,-.35)): V.append((a*w,y,b*d)); U.append((.23+.23*min(max((y+.2)/.75,0),1),.80+.16*(a*.5+.5)))
    m=8
    for i in range(len(kes)-1):
        for j in range(m): a=i*m+j; b=i*m+(j+1)%m; F+=[(a,b,a+m),(b,b+m,a+m)]
    for q,yon in((0,1),(len(kes)-1,0)):
        for j in range(1,m-1): f=(q*m,q*m+j,q*m+j+1); F.append(f if yon else f[::-1])
    return np.array(V),F,U
for kes,rot in(([(-.17,.020,.022),(-.15,.034,.03),(-.125,.022,.022),(.07,.022,.022)],0),([(.085,.030,.013),(.12,.052,.016),(.40,.046,.015),(.46,.034,.012),(.515,.003,.004)],0),([(-.115,.018,.020),(-.10,.027,.026),(.10,.027,.026),(.115,.018,.020)],1)):
    V,F,U=prizma(kes)
    if rot: V=np.stack([V[:,1],-V[:,0]+.085,V[:,2]],1)
    ek('kilic',V@SR.T+el,F,U,'ahsap','elD')
np.save('parca.npy',np.array(P,dtype=object),allow_pickle=True); print(sum(len(p[2]) for p in P),'üçgen',{p[0]:len(p[2]) for p in P})
