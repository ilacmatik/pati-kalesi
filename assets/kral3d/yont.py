# Kral Tekir gövdesi: yumuşak birleşimli mesafe alanı (y yukarı, z ön, boy ~1.4)
import numpy as np
A=lambda *a:np.array(a,np.float32); L=lambda v:np.sqrt((v*v).sum(-1))
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def el(p,c,r,rx=0,rz=0):
    q=p-A(*c); 
    if rx: c_,s=np.cos(rx),np.sin(rx); q=np.stack([q[...,0],c_*q[...,1]+s*q[...,2],-s*q[...,1]+c_*q[...,2]],-1)
    if rz: c_,s=np.cos(rz),np.sin(rz); q=np.stack([c_*q[...,0]+s*q[...,1],-s*q[...,0]+c_*q[...,1],q[...,2]],-1)
    r=A(*r); k0=L(q/r); k1=L(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def kap(p,a,b,ra,rb):
    a,b=A(*a),A(*b); ab=b-a; t=np.clip(((p-a)@ab)/(ab@ab),0,1); return L(p-a-t[...,None]*ab)-(ra+(rb-ra)*t)
GOZ=(.146,1.074,.219); GR=.083; GY=A(.2,.03,1.); GY=GY/np.linalg.norm(GY)
KOL=[(.235,.665,.0),(.375,.535,.035),(.455,.415,.085)]
KUY=[(0,.2,-.24),(0,.17,-.40),(0,.26,-.53),(0,.43,-.57),(0,.60,-.53)]
def egri(P,n):
    P=np.array(P); t=np.linspace(0,len(P)-1,n); o=[]
    for u in t:
        i=min(int(u),len(P)-2); f=u-i; p0,p1,p2,p3=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]; o.append(.5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f**3))
    return np.array(o)
KE=egri(KUY,17)
def kulak(p,ic=False):
    a=A(.203,1.215,-.02); b=A(.257,1.366,-.034); ab=b-a; q=p-a; t=np.clip((q@ab)/(ab@ab),0,1.0); d=q-t[...,None]*ab
    yan=ab/np.linalg.norm(ab); z=d[...,2]; x=d[...,0]*yan[1]-d[...,1]*yan[0]
    w=.104*(1-t)**.8+.018
    if ic: w=w*.74; return L(np.stack([x/1.0,(z-.055)/.66,(q@yan)*0],-1))-w*.98+np.maximum((q@yan)-.2,0)
    return (L(np.stack([x,z/.60,np.maximum(q@ab/np.sqrt(ab@ab)-np.sqrt(ab@ab),0)+np.minimum(q@ab/np.sqrt(ab@ab),0)],-1))-w)*.72
def alan(P,kol=True):
    p=P.copy(); p[...,0]=np.abs(p[...,0]); x,y,z=p[...,0],p[...,1],p[...,2]
    h=el(p,(0,1.07,-.01),(.312,.268,.30)); h=smin(h,el(p,(.162,.955,.03),(.203,.170,.22)),.09); h=smin(h,el(p,(0,.92,.0),(.26,.16,.25)),.08)
    h=smin(h,el(p,(.155,1.145,.17),(.105,.070,.09)),.07)                                  # kaş kemeri
    h=smin(h,el(p,(0,1.03,.265),(.062,.075,.058)),.05)                                  # burun köprüsü
    h=smin(h,el(p,(.060,.948,.268),(.092,.060,.066),rz=-.16),.034)                      # bıyık yastıkları
    h=smin(h,el(p,(0,.890,.246),(.085,.045,.06)),.035)                                   # çene
    h=smin(h,kulak(p),.045); h=smax(h,-kulak(p,True),.018)
    e=A(*GOZ); g=L(p-e); h=smin(h,g-(GR+.009),.03); q=p-e; ileri=q@GY; yan=L(q-ileri[...,None]*GY)
    kapak=np.maximum(yan-(GR-.0095)-np.clip(-(q[...,1]),0,1)*.02,-(ileri-.018)); h=smax(h,-kapak,.012); h=np.maximum(h,-(g-(GR-.0015)))
    b=el(p,(0,.425,.035),(.315,.335,.285)); b=smin(b,el(p,(0,.68,-.005),(.225,.2,.19)),.12)
    b=smin(b,kap(p,(.165,.25,0),(.172,.09,.0),.135,.115),.05); b=smin(b,el(p,(.178,.062,.075),(.108,.068,.14)),.035)
    for i in range(3): b=smin(b,el(p,(.178+(i-1)*.064,.052,.185-(abs(i-1))*.014),(.040,.046,.045)),.016)
    d=smin(h,b,.04)
    k=L(p-A(0,0,0))*0+9
    for i in range(len(KE)-1): t=i/(len(KE)-1); k=np.minimum(k,kap(p,KE[i],KE[i+1],.066+.034*t,.066+.034*(t+1/16)))
    d=smin(d,k,.05)
    c=smin(kap(p,KOL[0],KOL[1],.098,.086),kap(p,KOL[1],KOL[2],.086,.080),.03); el_=A(*KOL[2])
    c=smin(c,el(p,el_+A(.012,-.03,.02),(.082,.086,.084)),.03)
    for i in range(3): c=smin(c,L(p-(el_+A(.030,-.085,.070-.05*i)))-.036,.030)
    c=smin(c,L(p-(el_+A(-.046,-.030,.066)))-.036,.032)
    return smin(d,c,.035) if kol else d
if __name__=='__main__':
    from skimage.measure import marching_cubes
    s=.0075; lo=A(-.62,-.03,-.70); hi=A(.62,1.50,.45); ax=[np.arange(lo[i],hi[i],s,np.float32) for i in range(3)]; G=np.empty([len(a) for a in ax],np.float32)
    for i,x in enumerate(ax[0]): Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij'); G[i]=alan(np.stack([np.full_like(Y,x),Y,Z],-1))
    v,f,_,_=marching_cubes(G,0,spacing=(s,)*3); v+=lo; f=f[:,::-1]; np.savez('govde.npz',v=v,f=f); print(v.shape,f.shape,v.min(0),v.max(0))
