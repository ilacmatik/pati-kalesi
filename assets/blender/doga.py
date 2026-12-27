from parca import *
Y0,Y1=hx(0x3f8a2e),hx(0xa5dd55); L=[agacG('agac0',1,Y0,Y1),agacG('agac1',2,hx(0x4a9430),hx(0xb4e05a),.95,meyve=hx(0xe8323c)),agacG('agac2',3,hx(0x2f7d38),hx(0x8fd257),1.12),agacG('agac3',4,hx(0x58963a),hx(0xbfe26a),.92,cicek=hx(0xffa8cc))]
L+=[caliG('cali0',5,Y0,Y1,hx(0xff6f91)),caliG('cali1',6,hx(0x4a9430),hx(0xb4e05a),hx(0xffd23c)),caliG('cali2',7,hx(0x2f7d38),hx(0x8fd257),BEYAZ)]
for i in range(3):
    q=np.random.default_rng(20+i); g=Ag('kaya%d'%i); kaya(g,(0,.16,0),.44,(1.2,.82,1.02),hx(0xe4dccd),.9,q=q); kaya(g,(.44,.08,.16),.24,(1,.8,1),hx(0xd6cfc2),.6,9,5,q); kaya(g,(-.40,.06,.20),.17,(1,.8,1),hx(0xf0e8da),0,8,5,q); [ot(g,x,z,5,.26,q=q) for x,z in((.2,.42),(-.45,-.1),(.5,-.2))]; g.M=[np.full(len(m),2) for m in g.M]; L.append(g)

# ---- yol kenarı eşyaları ----
g=Ag('bank')
for z in(-.14,0,.14): g.kutu((0,.40,z),(1.3,.05,.125),doku='tahta',renk=tj(k=.08),pah=.012)
for y,z in((.60,-.215),(.80,-.245)): g.kutu((0,y,z),(1.3,.14,.05),r=(-.12,0,0),doku='tahta',renk=tj(k=.08),pah=.012)
for s in(-.52,.52): g.kutu((s,.20,.13),(.07,.40,.07),doku='metal',pah=.015); g.kutu((s,.46,-.20),(.07,.92,.07),r=(-.10,0,0),doku='metal',pah=.015); g.kutu((s,.36,0),(.07,.05,.42),doku='metal',pah=.012); g.kutu((s,.60,.02),(.08,.045,.40),doku='koyu',pah=.012)
L.append(g)
g=Ag('fener'); g.torna((0,0,0),[(.19,0),(.19,.08),(.13,.12),(.10,.26),(.05,.30),(.042,1.45),(.08,1.50),(.13,1.55)],10,doku='metal'); g.halka((0,.9,0),.055,.018,10,4,doku='altin'); g.torna((0,1.56,0),[(.10,0),(.15,.30),(.13,.33)],6,doku='duz',renk=hx(0xffe29a),mat=1)
for i in range(6): a=i/6*2*pi; g.silindir((math.sin(a)*.105,1.55,math.cos(a)*.105),(math.sin(a)*.16,1.88,math.cos(a)*.16),.013,n=4,doku='metal')
g.torna((0,1.87,0),[(.21,0),(.20,.04),(.10,.16),(.03,.20),(.001,.27)],8,doku='metal'); top(g,(0,2.15,0),.035,'altin',n=6,m=4); cicek(g,.2,.1,0,.2,hx(0xff8fb0)); ot(g,-.2,.08,6,.22); L.append(g)
def cicekobek(g,y,R,n,sd):
    q=np.random.default_rng(sd); yaprakTopu(g,(0,y,0),R,hx(0x3f8a2e),hx(0x9ad452),q,14,s=(1,.6,1),n=8,m=5)
    for i in range(n): a=i*2.4; e=R*.92*math.sqrt((i+.5)/n); k=[hx(0xff7fae),hx(0xffd23c),BEYAZ,hx(0xb58cff),hx(0xff6a5a)][i%5]; p=(math.cos(a)*e,y+R*.62-e*e*1.1,math.sin(a)*e); [top(g,(p[0]+math.cos(t)*.045,p[1],p[2]+math.sin(t)*.045),.042,renk=k,n=5,m=3) for t in(0,1.26,2.5,3.8,5.0)]; top(g,(p[0],p[1]+.025,p[2]),.03,renk=hx(0xffb020),n=5,m=3)
g=Ag('esfici'); fici(g,0,0,0,1.2); cicekobek(g,.64,.27,9,3); L.append(g)
g=Ag('comlek')
for x,h,k,sd in((-.24,.42,hx(0xd9704a),1),(.22,.30,hx(0x4fa8c8),2)):
    T0=g.T; g.yer((x,0,0)); g.torna((0,0,0),[(h*.32,0),(h*.50,h*.55),(h*.44,h*.88),(h*.54,h*.94),(h*.54,h),(h*.44,h)],12,doku='siva',renk=k,keskin=False); g.halka((0,h*.62,0),h*.50,.014,14,4,doku='duz',renk=KRM); cicekobek(g,h+.04,h*.62,6,sd); g.T=T0
L.append(g)
g=Ag('yontabela'); g.silindir((0,0,0),(0,1.55,0),.065,.055,n=7); top(g,(0,1.58,0),.075,'altin',n=7,m=5)
for y,x,w,a in((1.30,.14,.88,.06),(1.0,-.12,.74,-.08)):
    g.kutu((x,y,.065),(w,.22,.055),r=(0,0,a),doku='tahta',pah=.015); s=1 if x>0 else -1; g.kutu((x+s*w/2,y+s*w/2*a,.065),(.155,.155,.05),r=(0,0,pi/4+a),doku='tahta',pah=.012); [g.kutu((x+i*.13,y+i*.13*a,.10),(.09,.05,.012),r=(0,0,a),doku='koyu',pah=0) for i in(-1,0,1)]
kaya(g,(.12,.03,.05),.13,(1,.8,1),hx(0xe0d8c8),.5,8,5); ot(g,-.12,.05,6,.26); L.append(g)
cikis(L,'/home/claude/work/liman3d/doga')
