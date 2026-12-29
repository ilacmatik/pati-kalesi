# v182: Minik yavru: eklemli yavru kedi (gövde, baş, dört bacak, kuyruk, göz kapakları), kulaklı yuva, bahçe, biberon, mama kabı, küvet, oyuncaklar
from canli import *
q=np.random.default_rng(8); L=[]
KR,KR2,KR3=hx(0xffe9c8),hx(0xfffaf0),hx(0xf2c690); PMB=hx(0xff9fae); GOZ=hx(0x5a9ad8)
def yeni(ad): g=Ag(ad); L.append(g); return g
def boyaG(P,N): x,y,z=P.T; return kar(KR,(sm(.06,-.12,y),KR2),(sm(.10,.20,y)*sm(.10,.02,np.abs(np.sin(z*15)))*.75,KR3))
g=yeni('mk_govde'); yont(g,[('e',(0,0,-.02),(.225,.215,.32)),('e',(0,.03,.19),(.195,.20,.19)),('e',(0,.0,-.20),(.225,.215,.205)),('e',(0,.08,.27),(.15,.15,.12))],boyaG,1300,.06,.018,doku='duz')
def boyaB(P,N): x,y,z=P.T; ax=np.abs(x); ag=sm(.21,.12,np.sqrt((x/1.2)**2+((y-.155)/.9)**2+((z-.36))**2)); al=sm(.05,.0,np.minimum(np.abs(ax-.0),np.abs(ax-.085))-.012)*sm(.36,.42,y)*sm(-.10,.02,z)*sm(.40,.30,z); ku=sm(.47,.56,y)*.8; return kar(KR,(ag,KR2),(al*.9,KR3),(ku,KR3))
BASM=[('e',(0,.25,.10),(.335,.285,.285)),('e',(.14,.18,.22),(.165,.135,.15)),('e',(-.14,.18,.22),(.165,.135,.15)),('e',(0,.155,.33),(.10,.072,.085)),('e',(0,.06,.02),(.16,.12,.15))]+[('k',(s*.185,.40,.06),(s*.285,.655,.03),.135,.018,.5) for s in(-1,1)]
g=yeni('mk_bas'); yont(g,BASM,boyaB,1900,.055,.018,doku='duz')
for s in(-1,1): g.ek([(s*.145,.475,.115),(s*.285,.455,.105),(s*.280,.625,.055),(s*.215,.53,.112)],[(0,.1,1)]*4,[(.5,.5)]*4,[(0,1,3),(1,2,3)] if s>0 else [(0,3,1),(1,3,2)],'duz',PMB,2)
top(g,(0,.198,.418),1,renk=PMB*.9,n=10,m=6,s=(.034,.024,.022))
for s in(-1,1):
    P=[A(0,.176,.418),A(s*.022,.148,.412),A(s*.055,.146,.395),A(s*.074,.165,.375)]; [g.silindir(u,v,.007,n=4,doku='duz',renk=hx(0x6a3a30),kapak=False) for u,v in zip(P[:-1],P[1:])]
    [g.ek([(s*.13,.175+k*.7,.36),(s*.13,.181+k*.7,.36),(s*.36,.175+k*2.0,.29)],[(0,0,1)]*3,[(.5,.5)]*3,[(0,1,2)],'duz',BEYAZ,2) for k in(-.03,.0,.03)]; top(g,(s*.20,.165,.335),1,renk=hx(0xffc0b0),n=8,m=5,s=(.05,.03,.02),R=(0,s*.55,0))
g=yeni('mk_goz')
for s in(-1,1):
    R_=(-.06,s*.32,0); c=A(s*.142,.272,.325); n=A(math.sin(s*.32),0,math.cos(.32)); top(g,c,1,renk=hx(0x2a1c18),n=16,m=9,s=(.090,.104,.050),R=R_); top(g,c+n*.012+A(0,-.006,0),1,renk=GOZ*.75,n=16,m=9,s=(.080,.092,.048),R=R_); top(g,c+n*.018+A(0,-.026,0),1,renk=GOZ*1.35,n=12,m=7,s=(.064,.058,.046),R=R_); top(g,c+n*.024,1,renk=hx(0x0c0808),n=12,m=7,s=(.046,.066,.045),R=R_)
    top(g,c+n*.058+A(.026,.040,.0),.024,renk=BEYAZ*1.3,n=9,m=6,mat=1); top(g,c+n*.060+A(-.022,-.034,.0),.012,renk=BEYAZ*1.2,n=7,m=4,mat=1)
g=yeni('mk_kapali')
for s in(-1,1): P=[A(s*.142+math.cos(t)*.075,.275-math.sin(t)*.038,.378-abs(math.cos(t))*.014-(.03 if math.cos(t)*s>0 else 0)*abs(math.cos(t))) for t in np.linspace(.0,pi,8)]; [g.silindir(u,v,.012,n=5,doku='duz',renk=hx(0x4a2c24),kapak=False) for u,v in zip(P[:-1],P[1:])]
g=yeni('mk_agiz'); top(g,(0,.140,.402),1,renk=hx(0x8a2a34),n=12,m=7,s=(.042,.040,.022)); top(g,(0,.122,.412),1,renk=hx(0xff8a9a),n=9,m=5,s=(.028,.018,.018))
g=yeni('mk_on'); yont(g,[('k',(0,.02,0),(0,-.24,.005),.088,.078),('e',(0,-.275,.035),(.088,.058,.105))],lambda P,N:kar(KR,(sm(-.20,-.27,P[:,1]),KR2)),300,.04,.018,doku='duz'); top(g,(0,-.328,.045),1,renk=PMB,n=8,m=4,s=(.038,.008,.034))
g=yeni('mk_arka'); yont(g,[('e',(0,-.03,.0),(.115,.145,.140)),('k',(0,-.10,-.02),(0,-.25,-.01),.085,.075),('e',(0,-.292,.04),(.090,.056,.125))],lambda P,N:kar(KR,(sm(-.22,-.28,P[:,1]),KR2)),360,.05,.018,doku='duz'); top(g,(0,-.345,.05),1,renk=PMB,n=8,m=4,s=(.04,.007,.04))
g=yeni('mk_kuyruk'); yont(g,[('k',(0,0,0),(0,.13,-.16),.062,.066),('k',(0,.13,-.16),(0,.32,-.20),.066,.064),('k',(0,.32,-.20),(0,.46,-.12),.064,.040)],lambda P,N:kar(KR,(sm(.02,-.02,np.abs(((P[:,1]*7)%1)-.5)-.18)*.7,KR3),(sm(.38,.44,P[:,1]),KR2)),320,.04,.018,doku='duz')
g=yeni('mk_kurdele'); MV=hx(0x4a90e8); g.halka((0,0,0),.165,.034,20,6,rot_=(.35,0,0),doku='kumas',renk=MV); [top(g,(s*.075,-.045,.165),1,'kumas',MV*1.1,10,6,s=(.075,.052,.03),R=(0,0,s*.35)) for s in(-1,1)]; top(g,(0,-.05,.178),.034,'altin',n=10,m=6)
g=yeni('mk_canta'); yont(g,[('e',(0,.0,0),(.17,.19,.11)),('e',(0,-.06,-.03),(.18,.14,.12))],hx(0xd8452e),380,.05,.024,doku='kumas'); g.kutu((0,-.03,-.13),(.18,.12,.05),doku='kumas',renk=hx(0xf0a83a),pah=.02); g.kutu((0,.10,-.09),(.26,.05,.08),doku='kumas',renk=hx(0xb83420),pah=.02); [g.halka((s*.11,.02,.10),.11,.018,12,4,rot_=(0,0,pi/2),doku='kumas',renk=hx(0xf0a83a)) for s in(-1,1)]
g=yeni('mk_pelerin'); g.yuzey(lambda u,v:((u-.5)*(.34+.42*v),.02-.10*v-.30*v*v,-.05-.42*v+.035*math.sin(u*14)*v),14,8,'kumas',hx(0x2f62c8)); g.halka((0,.02,0),.17,.028,18,5,rot_=(.3,0,0),doku='altin')
g=yeni('mk_tac'); g.torna((0,0,0),[(.13,0),(.14,.06),(.13,.06),(.12,.0)],16,doku='altin'); [g.torna((math.sin(a)*.132,.05,math.cos(a)*.132),[(.032,0),(.001,.09)],6,doku='altin') for a in np.arange(6)/6*2*pi]; [top(g,(math.sin(a)*.14,.03,math.cos(a)*.14),.018,renk=hx(0xff4a6a),n=6,m=4,mat=1) for a in np.arange(3)/3*2*pi]
# ================= eşyalar
def pati(g,p,o,k,rx=0,doku='duz',kal=.02):
    with yerde(g,p,rx=rx): [g.torna((x*o,0,z*o),[(r*o,0),(r*o*.85,kal),(.001,kal)],12,doku=doku,renk=k) for x,z,r in((0,.2,.36),(-.46,-.16,.18),(-.17,-.42,.19),(.17,-.42,.19),(.46,-.16,.18))]
g=yeni('mn_biberon'); g.torna((0,0,0),[(.001,0),(.115,0),(.13,.03),(.13,.30),(.10,.36),(.085,.38)],18,doku='duz',renk=hx(0xeaf6ff),keskin=False); g.torna((0,.02,0),[(.118,0),(.118,.20),(.001,.20)],18,doku='duz',renk=BEYAZ); g.torna((0,.37,0),[(.10,0),(.105,.02),(.105,.08),(.07,.10)],18,doku='duz',renk=hx(0xff8fae)); g.torna((0,.46,0),[(.055,0),(.04,.05),(.03,.09),(.034,.115),(.018,.135),(.001,.14)],12,doku='duz',renk=hx(0xf5c98a),keskin=False); [g.kutu((0,.08+i*.055,.131),(.05 if i%2 else .08,.008,.004),doku='duz',renk=hx(0x4a90e8),pah=0) for i in range(5)]; pati(g,(0,.20,-.131),.09,hx(0xff8fae),-pi/2,kal=.006)
g=yeni('mn_kase'); g.torna((0,0,0),[(.001,0),(.36,0),(.40,.03),(.34,.20),(.30,.22),(.27,.19),(.24,.09),(.001,.07)],28,doku='duz',renk=hx(0x3f86e0),keskin=False); g.halka((0,.205,0),.32,.022,28,5,doku='duz',renk=BEYAZ); pati(g,(0,.115,.372),.14,BEYAZ,pi/2-.28,kal=.012)
g=yeni('mn_mama'); g.torna((0,0,0),[(.25,-.03),(.20,.05),(.10,.10),(.001,.12)],18,doku='toprak',renk=hx(0xe0a060)*1.2,keskin=False); [top(g,(math.cos(a)*r,.10-r*.32+q.random()*.02,math.sin(a)*r),q.uniform(.026,.036),renk=[hx(0xd8904a),hx(0xb86a34),hx(0xe8b060)][i%3],n=7,m=4,s=(1,.7,1)) for i in range(60) for a,r in [(q.random()*6.3,q.uniform(0,.24))]]
g=yeni('mn_torba'); yont(g,[('e',(0,.28,0),(.24,.30,.16)),('e',(0,.08,0),(.25,.12,.17))],hx(0xffd98a),320,.06,.03,doku='kumas'); g.kutu((0,.58,0),(.36,.10,.06),doku='kumas',renk=hx(0xe8a03a),pah=.02); g.kutu((0,.28,.155),(.28,.26,.03),doku='kumas',renk=hx(0xe0503a),pah=.03); pati(g,(0,.29,.172),.11,BEYAZ,pi/2,kal=.008)
g=yeni('mn_kuvet'); g.torna((0,0,0),[(.001,.05),(.55,.05),(.62,.10),(.76,.46),(.80,.50),(.74,.52),(.68,.46),(.55,.16),(.001,.14)],32,doku='guverte',renk=hx(0xf2b47a),ux=6,keskin=False); [g.halka((0,y,0),r,.026,32,5,doku='altin') for y,r in((.15,.655),(.40,.755))]; [g.torna((math.cos(a)*.44,0,math.sin(a)*.44),[(.07,0),(.09,.07),(.05,.08)],8,doku='altin') for a in np.arange(4)*pi/2+.8]
g=yeni('mn_top'); 
for i in range(6): a0=i*pi/3; o=len(g.V); V=[];N=[]; n=6; m=8; [V.append((math.sin(j/m*pi)*math.cos(a0+k/n*pi/3)*.17,math.cos(j/m*pi)*.17,math.sin(j/m*pi)*math.sin(a0+k/n*pi/3)*.17)) for k in range(n+1) for j in range(m+1)]; F=[t for k in range(n) for j in range(m) for t in((k*(m+1)+j,(k+1)*(m+1)+j+1,k*(m+1)+j+1),(k*(m+1)+j,(k+1)*(m+1)+j,(k+1)*(m+1)+j+1))]; g.ek(V,V,[(.5,.5)]*len(V),F,'duz',[hx(0xff5a5a),BEYAZ,hx(0x4a90e8),BEYAZ,hx(0xffc83a),BEYAZ][i],2)
[top(g,(0,s*.165,0),.035,renk=hx(0xffc83a),n=9,m=5,s=(1,.5,1)) for s in(-1,1)]
g=yeni('mn_yumak'); top(g,(0,0,0),.17,renk=hx(0xf0506a),n=16,m=10); [g.halka((0,0,0),.165,.014,26,4,rot_=(q.random()*3,q.random()*3,q.random()*3),doku='duz',renk=hx(0xf0506a)*q.uniform(.75,1.25)) for _ in range(14)]
g=yeni('mn_sepet'); g.torna((0,0,0),[(.001,.02),(.42,.02),(.50,.12),(.56,.32),(.52,.34),(.46,.20),(.36,.12),(.001,.10)],26,doku='orgu',ux=5,keskin=False); g.halka((0,.33,0),.54,.045,28,6,doku='halat'); yont(g,[('e',(0,.17,0),(.44,.10,.44))],hx(0xffb8c8),300,.05,.04,doku='kumas')
g=yeni('mn_kelebek'); [g.ek([(0,0,.03),(s*.14,.02,.11),(s*.17,.02,.0),(s*.06,0,-.02)],[(0,1,0)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)],'duz',hx(0xffb03a),2) for s in(1,)]; [g.ek([(0,0,.0),(s*.10,.01,-.02),(s*.09,.01,-.12),(s*.02,0,-.06)],[(0,1,0)]*4,[(.5,.5)]*4,[(0,1,2),(0,2,3)],'duz',hx(0xff7a5a),2) for s in(1,)]
# ================= bahçe ve yuva
g=yeni('mn_bahce'); CM,CM2=hx(0x86c24a),hx(0x6aa63a)
n=56; V=[];C=[];U=[]
for i in range(n+1):
    for j in range(n+1): x,z=(i/n-.5)*20,(j/n-.5)*18-1.5; d=math.hypot(x*.8,z*.9+.5); y=max(0,d-4.6)**1.5*.09+.04*math.sin(x*1.7)*math.cos(z*1.3)*min(1,max(0,d-3)); V.append((x,y,z)); t=.5+.25*math.sin(x*1.1+math.sin(z*.9)*2)+.25*math.sin(x*2.9+z*2.3+math.sin(x*1.7)*1.5); C.append((CM*(1-t*.6)+CM2*t*.6)*q.uniform(.95,1.05)); U.append((abs((x*.11)%2-1),abs((z*.11)%2-1)))
F=[t for i in range(n) for j in range(n) for t in((i*(n+1)+j,i*(n+1)+j+1,(i+1)*(n+1)+j+1),(i*(n+1)+j,(i+1)*(n+1)+j+1,(i+1)*(n+1)+j))]; o=len(g.V); g.ek(V,[(0,1,0)]*len(V),U,F,'duz',BEYAZ); g.C[o]=np.array(C)*1.0
for i in range(9): t=i/8; x=math.sin(t*2.2)*.5*t; g.torna((x+q.normal()*.03,.0,-1.65+t*5.2),[(.34*q.uniform(.85,1.1),0),(.30,.045),(.001,.05)],9,r=(0,q.random()*6,0),doku='kaya',renk=hx(0xe8dcc8))
for x0,z0,x1,z1 in((-4.9,-3.6,-1.9,-4.4),(1.9,-4.4,4.9,-3.6),(-5.6,2.6,-5.2,-3.2),(5.6,2.6,5.2,-3.2)):
    m=max(4,int(math.hypot(x1-x0,z1-z0)/.48)); a=math.atan2(-(z1-z0),x1-x0); [ (g.kutu((x0+(x1-x0)*(i+.5)/m,.42+.03*(i%2),z0+(z1-z0)*(i+.5)/m),(.26,.80,.07),r=(0,a,0),doku='boyali',pah=.02), g.torna((x0+(x1-x0)*(i+.5)/m,.80+.03*(i%2),z0+(z1-z0)*(i+.5)/m),[(.17,0),(.001,.17)],4,r=(0,a+pi/4,0),doku='boyali')) for i in range(m)]
    [g.kutu(((x0+x1)/2,y,(z0+z1)/2),(math.hypot(x1-x0,z1-z0),.07,.11),r=(0,a,0),doku='boyali',renk=BEYAZ*.93,pah=.015) for y in(.28,.60)]
for i in range(120):
    x,z=q.uniform(-6.5,6.5),q.uniform(-6.3,5.5); d=math.hypot(x*.8,z*.9+.5)
    if d<2.5 and i%3: ot(g,x,z,4,.10,hx(0x9ad85a),q,0) if abs(x)>.6 and math.hypot(x+1.75,z-.9)>.6 and math.hypot(x-1.85,z-.55)>.95 and z>-1.4 else None; continue
    if d<3.2 or abs(x)<1.8 or i>75: continue
    y=max(0,d-4.6)**1.5*.09; ot(g,x,z,7,.26,hx(0x8fd04a),q,y); 
    if i%2: cicek(g,x+.1,z,y,.30,[hx(0xff7a9a),SARI,BEYAZ,hx(0xb48aff),hx(0xff9a4a)][i%5])
with yerde(g,(-5.9,.35,-5.2),.4,1.15): L0=agacG('t',5,hx(0x5aa03a),hx(0x9ad05a),1.1,cicek=hx(0xffb8d0)); 
for a in('V','N','U','C'): getattr(g,a).extend([ (x@g.T[0].T+0) for x in []])
def ekle(g,h,p,a=0,o=1): # hazır parçayı başka parçaya yerleştir
    R=rot(0,a,0)*o; n0=g.n
    for v,nn,u,c,f,m in zip(h.V,h.N,h.U,h.C,h.F,h.M): g.V.append(v@R.T+A(*p)); g.N.append(nn@rot(0,a,0).T); g.U.append(u); g.C.append(c); g.F.append(f+n0); g.M.append(m)
    g.n+=h.n
ekle(g,agacG('t',5,hx(0x5aa03a),hx(0x9ad05a),1.1,cicek=hx(0xffb8d0)),(-5.7,.35,-5.4),.4,1.2); ekle(g,agacG('t',9,hx(0x4e9636),hx(0x8cc850),1.0),(5.9,.35,-5.6),2,1.25); ekle(g,caliG('t',4,hx(0x5aa03a),hx(0x9ad05a),hx(0xff8fb0)),(-3.0,.0,-4.9),0,1.1); ekle(g,caliG('t',7,hx(0x5aa03a),hx(0x9ad05a),BEYAZ),(3.1,.0,-4.9),1,1.1)
# oyuncak sandığı, yalak, top
sandikci(g,3.5,-2.6,.85,a=-.35,k=hx(0xffd0a0)); [top(g,(3.5+dx,.92+dy,-2.6+dz),r,renk=k,n=9,m=6) for dx,dy,dz,r,k in((-.2,0,.1,.17,hx(0x4a90e8)),(.15,.03,-.1,.19,hx(0xff6a8a)),(.1,.02,.2,.14,SARI))]
# --- kulaklı yuva (kapısı +z yüzünde, eşik z=-1.95)
g=yeni('mn_yuva'); DV=hx(0xfff0d8); DM=hx(0xff8a6a)
with yerde(g,(0,0,-3.2)):
    g.kutu((0,.09,0),(3.3,.18,2.7),doku='parke',pah=.05,olcek=1.4)
    # duvar: yuvarlak kapılı ön yüz dilimlerden
    W,H,D=2.8,1.75,2.2
    for s in(-1,1): g.kutu((s*(W/2-.05),.18+H/2,0),(.12,H,D),doku='siva',renk=DV,pah=.03)
    g.kutu((0,.18+H/2,-D/2+.05),(W,H,.12),doku='siva',renk=DV*.95,pah=.03); kr=.72; ky=.18+.66
    nn=22
    for i in range(nn):
        x0=-W/2+i*W/nn; x1=x0+W/nn; xm=(x0+x1)/2; t=kr*kr-xm*xm; yu=.18+H
        if t<=0: g.kutu((xm,.18+H/2,D/2-.05),(W/nn+.012,H,.12),doku='siva',renk=DV,pah=0); continue
        h=math.sqrt(t); ust=ky+h; g.kutu((xm,(ust+yu)/2,D/2-.05),(W/nn+.012,yu-ust,.12),doku='siva',renk=DV,pah=0)
    g.halka((0,ky,D/2+.02),kr+.03,.095,30,7,rot_=(-pi/2,0,0),doku='koyu',renk=hx(0xffb07a),ay=.5); [g.kutu((s*(kr+.03),.18+.33,D/2+.02),(.18,.68,.19),doku='koyu',renk=hx(0xffb07a),pah=.04) for s in(-1,1)]
    g.kutu((0,.21,0),(W-.2,.06,D-.1),doku='tahta',pah=.01); g.torna((0,.24,-.10),[(.82,0),(.86,.08),(.78,.17),(.60,.14),(.001,.11)],26,doku='kumas',renk=hx(0xff9ab0),keskin=False); g.torna((0,.33,-.10),[(.62,0),(.001,.05)],22,doku='kumas',renk=hx(0xffe0e8))
    g.halka((0,.30,-.10),.80,.09,28,7,doku='kumas',renk=hx(0xff7a98)); top(g,(0,1.75,-.1),.12,renk=hx(0xffe09a),n=10,m=7,mat=1); [top(g,((i-2)*.42,1.45-.10*abs(i-2)%2,-D/2+.16),.055,renk=[hx(0xff8a9a),SARI,hx(0x8ad0ff)][i%3],n=7,m=5,mat=1) for i in range(5)]
    # çatı ve kulaklar
    Y=.18+H; ry=1.15; zs=D/2+.32; e=ry/(D/2)
    for sx in(-1,1):
        for i in range(6): ww=D*(1-(i+.5)/6); g.kutu((sx*(W/2-.05),Y+(i+.5)*ry/6,0),(.12,ry/6+.01,max(ww,.12)),doku='siva',renk=DV,pah=.006)
        for sz in(-1,1): l=math.hypot(zs,ry+.32*e); g.kutu((sx*(W/2+.26),(Y-.32*e+Y+ry)/2+.02,sz*zs/2),(.10,.16,l+.05),r=(sz*math.atan2(ry+.32*e,zs),0,0),doku='boyali',renk=BEYAZ,pah=.02)
    for sz in(-1,1): catiP(g,W+.5,zs,Y-.32*e,0,Y+ry,sz,'kiremit',DM,0,0,5,6,.6)
    g.silindir((-W/2-.30,Y+ry+.06,0),(W/2+.30,Y+ry+.06,0),.10,n=9,doku='boyali')
    for s in(-1,1): g.silindir((s*.92,Y+ry-.10,.05),(s*1.08,Y+ry+.68,.05),.36,.02,n=4,doku='kiremit',renk=DM); g.silindir((s*.92,Y+ry-.02,.19),(s*1.05,Y+ry+.50,.13),.20,.012,n=4,doku='duz',renk=hx(0xffc0c8))
    # ön yüzde kedi yüzü tabela, pencere, fener
    with yerde(g,(0,Y+.36,zs-.36),rx=0): pati(g,(0,.02,.02),.42,hx(0xff8a6a),pi/2,kal=.05)
    for s in(-1,1): g.silindir((s*1.22,1.55,D/2+.02),(s*1.22,1.62,D/2+.30),.025,n=5,doku='metal'); g.torna((s*1.22,1.28,D/2+.30),[(.07,0),(.10,.04),(.10,.24),(.05,.32)],8,doku='altin'); top(g,(s*1.22,1.42,D/2+.30),.085,renk=hx(0xffe09a),n=8,m=6,mat=1)
    for s in(-1,1): g.kutu((s*1.62,.30,.75),(.42,.34,.42),doku='koyu',renk=hx(0xffc08a),pah=.03); [cicek(g,s*1.62+dx,.75+dz,.44,.20,k) for dx,dz,k in((-.1,.05,hx(0xff7a9a)),(.1,.0,SARI),(.0,-.1,BEYAZ),(.02,.12,hx(0xb48aff)))]
    baca(g,.75,-.55,Y+.55,.75,.30)
cikis(L,'/home/claude/work/liman3d/minik')
