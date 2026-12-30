# tuzlu su balıklarının yan görünüşü: gövde piksel piksel gölgelenir, yüzgeçler ışın ışın çizilir (eski resimlerin diliyle)
import numpy as np, math, sys
from PIL import Image, ImageDraw, ImageFilter
S=3; W0=640; W=W0*S; rg=np.random.default_rng(4)
def hx(h): return np.array([(h>>16)&255,(h>>8)&255,h&255],float)
def mix(a,b,t): t=np.clip(t,0,1); t=t[...,None] if np.ndim(t) else t; return a*(1-t)+b*t
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def spl(P,n=160):
    P=np.array(P,float); Q=[]; N=len(P); E=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]])
    for i in range(N-1):
        p0,p1,p2,p3=E[i:i+4]
        for t in np.linspace(0,1,max(2,n//(N-1)),endpoint=i==N-2): Q.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
    return np.array(Q)
class R:
    def __init__(s,o): s.h=int(W*o); s.im=np.zeros((s.h,W,3)); s.a=np.zeros((s.h,W)); s.Y,s.X=np.mgrid[0:s.h,0:W]/W
    def ort(s,c,a): a=np.clip(a,0,1)[...,None]; na=a+s.a[...,None]*(1-a); s.im=np.where(na>1e-6,(c*a+s.im*s.a[...,None]*(1-a))/np.maximum(na,1e-6),s.im); s.a=na[...,0]
    def yuzgec(s,ic,dis,renk,isin=16,dis_=.0,kenar=None,kat=.9,uc=0): # ic/dis: kök ve uç eğrisi
        n=isin*8; I=spl(ic,n+1); D=spl(dis,n+1); m=min(len(I),len(D)); idx=np.linspace(0,1,n+1); I=np.array([[np.interp(t,np.linspace(0,1,len(I)),I[:,k]) for k in(0,1)] for t in idx]); D=np.array([[np.interp(t,np.linspace(0,1,len(D)),D[:,k]) for k in(0,1)] for t in idx])
        im=Image.new('RGBA',(W,s.h),(0,0,0,0)); d=ImageDraw.Draw(im); M=18
        E=[1-dis_*(1-abs(math.sin(t*isin*math.pi)))-0*t for t in idx]
        P=lambda i,j:tuple((I[i]+(D[i]-I[i])*(j/M*E[i])+np.array([0,.006*math.sin(j/M*5+i*.05)]))*W)
        for j in range(M):
            for i in range(n):
                t=(j+.5)/M; ray=abs(math.sin((i+.5)/n*isin*math.pi)); c=renk((i+.5)/n,t)*(.80+.30*ray**.6)*(1.02-.12*t+.10*math.sin(i*.9)*t)
                if kenar is not None: c=mix(c,kenar,sm(.80,.93,np.float64(t)))
                a=int(255*(1-(uc*max(0,t-.55)/.45))); d.polygon([P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],fill=tuple(int(v) for v in np.clip(c,0,255))+(a,))
        for k in range(0,n+1,8): d.line([P(k,j) for j in range(M+1)],fill=tuple(int(v) for v in np.clip(renk(k/n,.4)*.55,0,255))+(120,),width=max(2,S))
        kn=[P(i,M) for i in range(n+1)]; d.line(kn,fill=(40,20,20,170),width=S+1); d.line([P(0,j) for j in range(M+1)],fill=(40,20,20,170),width=S+1); d.line([P(n,j) for j in range(M+1)],fill=(40,20,20,170),width=S+1)
        A=np.asarray(im,float); s.ort(A[...,:3],A[...,3]/255*kat if kat<1 else A[...,3]/255)
    def govde(s,G,renk,pul=.022,pg=.13,parlak=.35):
        G=np.array(G); x=np.clip(s.X,G[0,0],G[-1,0]); xs=np.linspace(G[0,0],G[-1,0],600); from scipy.interpolate import PchipInterpolator as Pc; yc=Pc(G[:,0],G[:,1])(xs); k=np.ones(61)/61; r=np.sqrt(np.maximum(0,Pc(G[:,0],G[:,2]**2)(xs))); r2=np.convolve(np.pad(r,30,mode='edge'),k,'valid'); r=np.where(xs-xs[0]<.06,r*sm(.06,.03,xs-xs[0])+r2*(1-sm(.06,.03,xs-xs[0])),r2); C=np.interp(x,xs,yc); Rr=np.maximum(np.interp(x,xs,r),1e-4); v=(s.Y-C)/Rr; ic=(s.X>=G[0,0])&(s.X<=G[-1,0]); d=(1-np.abs(v))*Rr; a=np.clip(d*W/1.5,0,1)*ic
        c=renk(s.X,v,s.Y); z=np.sqrt(np.clip(1-v*v,0,1)); isk=.50+.52*z+.20*sm(.2,-.8,v)*z-.16*sm(.1,1,v)
        if pg: # pul: kaydırılmış yarım daireler
            px,py=s.X/pul,(s.Y)/(pul*.62); sat=np.floor(py); fx=(px+.5*(sat%2))%1-.5; fy=py-sat; q=np.sqrt(fx**2*3.2+(fy-0)**2); isk=isk*(1-pg*sm(.62,.95,q)*sm(.12,.25,s.X-G[0,0])*z+pg*.6*sm(.5,.1,q)*z)
        par=parlak*np.exp(-((v+.52)/.16)**2)*sm(0,.12,s.X-G[0,0])*sm(0,.15,G[-1,0]-s.X); c=c*isk[...,None]; c=c+(255-c)*par[...,None]; ed=sm(.0075,.0015,d); c=mix(c,hx(0x2a1418),ed*.75); s.ort(c,a); s.v=v; return C,Rr
    def goz(s,x,y,r,iris,k=1): 
        d=np.hypot(s.X-x,s.Y-y)/r; c=np.zeros(s.im.shape)+hx(0x1a1010); c=mix(c,iris,sm(1.0,.93,d)); c=mix(c,iris*1.35,sm(.9,.55,d)*sm(-.2,.9,(s.Y-y)/r)); c=mix(c,hx(0x080608),sm(.62,.55,d)); h=np.hypot(s.X-x+r*.24,s.Y-y+r*.28)/r; c=mix(c,hx(0xffffff),sm(.24,.17,h)); h2=np.hypot(s.X-x-r*.25,s.Y-y-r*.25)/r; c=mix(c,hx(0xffffff),sm(.12,.06,h2)*.8); s.ort(c,np.clip((1.06-d)*r*W/2,0,1))
    def cizgi(s,P,k=(60,25,20),w=.004,a=.8): im=Image.new('L',(W,s.h),0); Q=spl(P,60)*W; ImageDraw.Draw(im).line([tuple(p) for p in Q],fill=255,width=max(1,int(w*W)),joint='curve'); s.ort(np.zeros(s.im.shape)+np.array(k,float),np.asarray(im.filter(ImageFilter.GaussianBlur(S*.6)),float)/255*a)
    def bitir(s,ad,rot=0):
        A=np.dstack([np.clip(s.im,0,255),s.a*255]).astype(np.uint8); m=Image.fromarray(A,'RGBA').resize((W0,s.h//S),Image.LANCZOS); m.save(f'/home/claude/work/tuz/{ad}.png'); m.save(f'/home/claude/pati-kalesi/img/akv/{ad}.webp',quality=88); return m
G={'palyaco':[[.02,.32,0],[.08,.32,.12],[.22,.315,.195],[.45,.31,.20],[.66,.31,.125],[.77,.31,.07],[.83,.31,.015]],'cerrah':[[.02,.33,0],[.09,.33,.12],[.25,.33,.215],[.48,.33,.22],[.70,.33,.11],[.79,.33,.045],[.84,.33,.012]],'kelebek':[[.02,.42,0],[.10,.42,.05],[.20,.42,.20],[.45,.41,.32],[.68,.41,.20],[.80,.41,.06],[.85,.41,.015]],'balon':[[.03,.40,0],[.09,.40,.16],[.25,.40,.27],[.48,.40,.29],[.68,.40,.17],[.80,.40,.06],[.86,.40,.015]],'aslan':[[.12,.44,0],[.18,.44,.09],[.32,.435,.145],[.52,.43,.13],[.72,.42,.07],[.80,.42,.045],[.86,.42,.012]]}
def ton(*K): return lambda s,t:(lambda q:K[int(q)]*(1-(q%1))+K[min(len(K)-1,int(q)+1)]*(q%1))(min(t,.999)*(len(K)-1))
BYZ=hx(0xfffaf2); SYH=hx(0x18141c)
def palyaco():
    s=R(.64); T,T2=hx(0xff7a1c),hx(0xffb03a); f=ton(T,T2,T)
    s.yuzgec([(.24,.13),(.42,.115),(.58,.17)],[(.22,.05),(.40,.015),(.56,.09)],f,14,.10,SYH); s.yuzgec([(.54,.19),(.62,.20),(.69,.235)],[(.56,.07),(.70,.07),(.765,.19)],f,9,.10,SYH)
    s.yuzgec([(.40,.50),(.52,.475),(.62,.44)],[(.44,.60),(.60,.61),(.70,.51)],f,9,.10,SYH); s.yuzgec([(.24,.49),(.30,.50),(.35,.51)],[(.22,.60),(.30,.635),(.38,.60)],f,7,.12,SYH)
    s.yuzgec([(.79,.255),(.80,.31),(.79,.365)],[(.93,.14),(.985,.31),(.93,.48)],ton(T,T2,T),12,.05,SYH)
    def r(x,v,y):
        c=mix(hx(0xff6a12),hx(0xffa030),sm(-.6,.9,v)); 
        for x0,w,b in((.235,.036,.035),(.50,.042,-.045),(.765,.020,.0)): d=np.abs(x-(x0+b*(1-v*v)))-w*(1-.12*np.abs(v)); c=mix(c,SYH,sm(.016,.010,d)); c=mix(c,BYZ,sm(.004,-.002,d))
        return c
    s.govde(G['palyaco'],r); s.yuzgec([(.36,.35),(.375,.39),(.36,.43)],[(.46,.30),(.51,.40),(.45,.50)],f,9,.08,SYH); s.goz(.115,.275,.040,hx(0xff9a30)); s.cizgi([(.03,.345),(.06,.36),(.085,.352)]); return s.bitir('palyaco')
def cerrah():
    s=R(.66); M,M2=hx(0x1d56e8),hx(0x4a8cff); f=ton(M,M2,M)
    s.yuzgec([(.17,.18),(.42,.115),(.72,.24)],[(.18,.10),(.42,.02),(.76,.17)],f,26,.05,SYH); s.yuzgec([(.34,.54),(.52,.54),(.72,.42)],[(.36,.61),(.54,.645),(.76,.49)],f,18,.05,SYH); s.yuzgec([(.24,.52),(.28,.535),(.32,.545)],[(.27,.62),(.32,.65),(.38,.61)],f,6,.08,SYH)
    Sr=hx(0xffd21a); s.yuzgec([(.79,.285),(.80,.33),(.79,.375)],[(.985,.09),(.90,.33),(.985,.57)],ton(Sr*.95,Sr,Sr*1.05),12,.0,Sr); s.yuzgec([(.79,.285),(.795,.295),(.80,.30)],[(.985,.09),(.955,.15),(.935,.20)],ton(SYH,SYH),3,0,SYH); s.yuzgec([(.79,.375),(.795,.365),(.80,.36)],[(.985,.57),(.955,.51),(.935,.46)],ton(SYH,SYH),3,0,SYH)
    def r(x,v,y):
        c=mix(hx(0x1a4ee0),hx(0x3f86ff),sm(-.7,.8,v)); u=(x-.02)/.8; k=sm(.10,.0,np.abs(v+.42-.25*np.sin(u*3.3))-.26*sm(.12,.3,u)*sm(1.05,.75,u)); k=np.maximum(k,sm(.02,.0,np.abs(np.hypot((x-.44)/1.25,(y-.345))-.115)-.026)); k=np.maximum(k,sm(.06,.0,np.abs(v)-.45)*sm(.60,.72,x)*sm(.80,.74,x)*1.0); c=mix(c,hx(0x10102a),k); c=mix(c,Sr,sm(.765,.80,x)); return c
    s.govde(G['cerrah'],r,.016,.09); s.yuzgec([(.27,.35),(.285,.385),(.27,.42)],[(.38,.30),(.43,.40),(.36,.48)],ton(M,M2,hx(0xffd84a)),9,.06); s.goz(.125,.275,.036,hx(0xffd060)); s.cizgi([(.03,.35),(.052,.362),(.075,.355)]); return s.bitir('cerrah')
def kelebek():
    s=R(.84); Sr,S2=hx(0xffc814),hx(0xffe667); f=ton(Sr,S2,Sr)
    s.yuzgec([(.24,.19),(.44,.09),(.72,.25)],[(.22,.10),(.50,.015),(.82,.20)],f,24,.07,hx(0xfff4c0)); s.yuzgec([(.42,.73),(.58,.68),(.73,.56)],[(.44,.80),(.66,.80),(.82,.63)],f,18,.07,hx(0xfff4c0)); s.yuzgec([(.29,.62),(.33,.64),(.38,.67)],[(.33,.80),(.38,.83),(.44,.79)],f,7,.1)
    s.yuzgec([(.80,.355),(.81,.41),(.80,.465)],[(.94,.28),(.975,.41),(.94,.54)],ton(Sr,S2,BYZ),12,.04)
    def r(x,v,y):
        c=mix(hx(0xfff8e6),Sr,sm(.30,.62,x+.10*v*0)); c=mix(c,Sr,sm(.45,.9,np.abs(v))*.8); st=np.sin((x*.72+y*.55)*92); st2=np.sin((x*.72-y*.55)*92); c=mix(c,hx(0x6a5a70),sm(.72,.95,np.where(y<.40,st,st2))*.55*sm(.24,.30,x)*sm(.70,.60,x)); c=mix(c,SYH,sm(.030,.022,np.abs(x-(.185+.03*v)))); c=mix(c,hx(0xffffff),sm(.012,.006,np.abs(x-(.235+.03*v)))*.9); c=mix(c,Sr,sm(.14,.10,x)*.5); d=np.hypot(x-.665,(y-.30)); c=mix(c,hx(0xffffff),sm(.062,.056,d)); c=mix(c,SYH,sm(.050,.044,d)); return c
    s.govde(G['kelebek'],r,.018,.10); s.yuzgec([(.34,.44),(.355,.48),(.34,.52)],[(.45,.39),(.50,.49),(.43,.58)],ton(Sr,S2,BYZ),9,.06); s.goz(.185,.365,.034,hx(0xf0e0c0)); s.cizgi([(.03,.425),(.055,.432),(.08,.428)]); return s.bitir('kelebek')
def balon():
    s=R(.80); K,K2=hx(0xe8a84a),hx(0xffd890); f=ton(K,K2,K)
    s.yuzgec([(.60,.17),(.65,.20),(.70,.24)],[(.68,.06),(.77,.08),(.80,.19)],f,8,.08); s.yuzgec([(.60,.63),(.65,.60),(.70,.56)],[(.67,.73),(.75,.72),(.79,.62)],f,8,.08); s.yuzgec([(.81,.35),(.82,.40),(.81,.45)],[(.95,.27),(.985,.40),(.95,.53)],ton(K,K2,K),11,.05)
    im=Image.new('RGBA',(W,s.h),(0,0,0,0)); d=ImageDraw.Draw(im)
    for a in np.linspace(.25,2.95,21):
        for q in(-1,1): cx,cy=.40-.33*math.cos(a)*1.0,.40+q*.265*math.sin(a)**.8; nx,ny=-math.cos(a)*.8,q*math.sin(a); l=math.hypot(nx,ny); nx,ny=nx/l,ny/l; d.polygon([((cx-ny*.011)*W,(cy+nx*.011)*W),((cx+ny*.011)*W,(cy-nx*.011)*W),((cx+nx*.05)*W,(cy+ny*.05)*W)],fill=(250,236,200,255) if q>0 else (205,140,60,255),outline=(70,40,20,255))
    A=np.asarray(im,float); s.ort(A[...,:3],A[...,3]/255); BN=[(rg.uniform(.22,.76),rg.uniform(-.92,-.02),rg.uniform(.012,.030)) for _ in range(34)]
    def r(x,v,y):
        c=mix(hx(0xd8923a),hx(0xf8c86a),sm(-1,-.1,v)); c=mix(c,hx(0xfffaf0),sm(-.02,.32,v+.05*np.sin(x*30))); 
        for a,b,q in BN: yb=.40+b*.26; c=mix(c,hx(0x7a4418),sm(q+.006,q-.004,np.hypot(x-a,y-yb))*sm(.3,.0,v))
        for i in range(9):
            for j in range(3): a,b=.20+i*.065+.03*(j%2),.49+j*.06; dd=np.hypot((x-a),(y-b)*1.2); c=mix(c,hx(0xd8c8a8),sm(.010,.004,dd)*.9)
        c=mix(c,hx(0xff9a8a),sm(.07,.02,np.hypot(x-.20,y-.47))*.55); return c
    s.govde(G['balon'],r,.02,.0,.40); s.yuzgec([(.41,.42),(.425,.455),(.41,.49)],[(.50,.37),(.545,.46),(.49,.54)],f,8,.08); s.goz(.165,.305,.062,hx(0x5ad0c8)); s.cizgi([(.035,.415),(.055,.435),(.085,.436),(.11,.425)],w=.006); return s.bitir('balon')
def aslan():
    s=R(.92); K,B=hx(0xb02a1c),hx(0xfff0dc); cz=lambda n,o=0:(lambda q,t:B if (t*n+o)%1<.38 else K*(.9+.35*t))
    def dik(x0,y0,x1,y1,w,uc=.0): s.yuzgec([(x0-w,y0),(x0,y0-.004),(x0+w,y0)],[(x1-w*.55,y1),(x1,y1-.012),(x1+w*.55,y1+.004)],cz(6),3,.0,None,.96)
    for i in range(11): t=i/10; dik(.27+t*.38,.31+t*.05,.18+t*.54,.06+.08*abs(t-.35)*2+.05*(i%2),.017)
    for i in range(5): t=i/4; dik(.52+t*.16,.55-t*.05,.55+t*.23,.74-t*.10,.014)
    s.yuzgec([(.62,.355),(.67,.365),(.72,.37)],[(.72,.21),(.80,.23),(.83,.31)],cz(6),8,.08); s.yuzgec([(.80,.375),(.81,.42),(.80,.465)],[(.95,.29),(.985,.42),(.95,.55)],cz(7),12,.05)
    def r(x,v,y): w=np.sin((x+.035*v*v)*108+.6*np.sin(v*3)); c=mix(B,K,sm(-.25,.15,w)); c=mix(c,hx(0x7a1410),sm(.55,.9,w)*.6); return c
    s.govde(G['aslan'],r,.018,.07,.25)
    for i in range(9): t=i/8; a=-.55+t*2.0; s.yuzgec([(.36,.44+t*.05),(.365,.45+t*.05),(.37,.46+t*.05)],[(.36+math.cos(a)*.34-.02,.47+math.sin(a)*.34-.022),(.36+math.cos(a)*.36,.47+math.sin(a)*.36),(.36+math.cos(a)*.34+.005,.47+math.sin(a)*.34+.03)],cz(7,i*.1),2,.0,None,.97)
    for x,y,x1,y1 in((.20,.375,.15,.27),(.235,.36,.225,.25),(.14,.49,.09,.56),(.175,.51,.15,.60)): dik(x,y,x1,y1,.009)
    s.goz(.205,.405,.030,hx(0xffc040)); s.cizgi([(.125,.45),(.15,.468),(.18,.462)]); return s.bitir('aslan')
def denizati(): # dik duran: omurga eğrisi boyunca halka halka
    s=R(1.62); Sr,T,A=hx(0xffb21e),hx(0xe8721a),hx(0xffe690); P=spl([(.50,.17),(.66,.24),(.70,.40),(.58,.56),(.50,.72),(.55,.92),(.62,1.10),(.55,1.27),(.40,1.33),(.31,1.24),(.37,1.16),(.45,1.20)],700); n=len(P); q=np.linspace(0,1,n); Rr=np.interp(q,[0,.10,.22,.34,.46,.60,.75,.9,1],[.10,.105,.135,.175,.165,.10,.062,.035,.015])
    s.yuzgec([(.80,.45),(.79,.56),(.70,.66)],[(.93,.42),(.97,.56),(.86,.72)],ton(Sr,A,hx(0xfff4c8)),12,.08)
    best=np.full((s.h,W),9.); T_=np.zeros((s.h,W)); V=np.zeros((s.h,W)); X,Y=s.X,s.Y
    for i in range(0,n,2):
        d=np.hypot(X-P[i,0],Y-P[i,1])/Rr[i]; m=d<best; best=np.where(m,d,best); T_=np.where(m,q[i],T_); j=min(n-1,i+1); tx,ty=P[j]-P[max(0,i-1)]; l=math.hypot(tx,ty)+1e-9; V=np.where(m,((X-P[i,0])*(ty/l)-(Y-P[i,1])*(tx/l))/Rr[i],V)
    a=np.clip((1-best)*.10*W/1.5,0,1); hl=np.abs(np.sin(T_*np.pi*30)); c=mix(np.zeros(s.im.shape)+Sr,A,sm(.1,.8,-V)); c=mix(c,T,sm(.2,.95,V)*.8); c=c*(.62+.5*np.sqrt(np.clip(1-best**2,0,1)))[...,None]*(.80+.25*hl)[...,None]; c=mix(c,hx(0xfff8dc),np.exp(-((V+.35)/.13)**2)*.35*hl); c=mix(c,hx(0x3a1a10),sm(.86,.99,best)*.7); s.ort(c,a)
    for i in range(6,40): # sırt dikenleri
        k=int(i/46*n*.98); t=P[min(n-1,k+3)]-P[max(0,k-3)]; t/=np.hypot(*t)+1e-9; nn=np.array([-t[1],t[0]])*-1; r=Rr[k]; 
        if i%2==0: b=P[k]+nn*r*.96*-1; s.yuzgec([b-t*.012,b,b+t*.012],[b-nn*.032-t*.003,b-nn*.036,b-nn*.032+t*.003],ton(T,Sr),2,0)
    # baş ve boru ağız
    hd=np.hypot((X-.44)/1.12,(Y-.185)/1.0); c=mix(np.zeros(s.im.shape)+Sr,A,sm(.15,.24,Y)); c=c*(.62+.5*np.sqrt(np.clip(1-(hd/.135)**2,0,1)))[...,None]; c=mix(c,hx(0x3a1a10),sm(.120,.134,hd)*.7); 
    u=np.clip((.36-X)/.27,0,1); yy=.225+u*.045; rr=.050-.018*sm(0,.6,u)+.012*sm(.85,1,u); v=(Y-yy)/rr; m=(X<.38)&(X>.075); cb=mix(np.zeros(s.im.shape)+Sr,A,sm(-.2,.9,v))*(.58+.5*np.sqrt(np.clip(1-v*v,0,1)))[...,None]; cb=mix(cb,hx(0x3a1a10),sm(.82,1,np.abs(v))*.7); s.ort(cb,np.clip((1-np.abs(v))*rr*W/1.5,0,1)*m*sm(.075,.085,X)); s.ort(c,np.clip((.135-hd)*W/1.5,0,1))
    for x,y,x1,y1 in((.40,.075,.34,.0),(.46,.06,.45,-.015+.03),(.52,.075,.56,.02),(.565,.12,.64,.07)): s.yuzgec([(x-.022,y),(x,y-.004),(x+.022,y)],[(x1-.006,y1+.01),(x1,y1+.006),(x1+.006,y1+.01)],ton(T,Sr,A),2,0)
    s.yuzgec([(.55,.25),(.575,.28),(.585,.31)],[(.64,.21),(.69,.28),(.66,.35)],ton(Sr,A,hx(0xfff4c8)),7,.08); s.goz(.405,.165,.046,hx(0x6ad8d0)); s.cizgi([(.08,.272),(.10,.275),(.118,.271)]); return s.bitir('denizati')
L=[f() for f in(palyaco,cerrah,kelebek,balon,aslan,denizati)]
o=Image.new('RGB',(3*660,2*700),(20,80,120)); [o.paste(m if m.height<690 else m.resize((int(m.width*690/m.height),690)),(i%3*660+10,i//3*700+10),m if m.height<690 else m.resize((int(m.width*690/m.height),690))) for i,m in enumerate(L)]; o.resize((1320,934)).save('/tmp/tz.jpg')
