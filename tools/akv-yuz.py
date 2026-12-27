# v173: Flow yüzme videoları → img/akv/y-<tür>.webp (6x4 kare). Video 360x640 geldi: hareket videodan, keskinlik başlangıç karesindeki büyük çizimden
import cv2, numpy as np, json, sys
from PIL import Image
U='/mnt/user-data/uploads/'; W=sys.argv[1] if len(sys.argv)>1 else '/home/claude/work'
V={'6d4061b6-35177':(1,['lepistes','neon','kilic']),'a788bdf4-35176':(2,['copcu','beta','japon']),'f44e75c4-35178':(3,['melek','diskus','arowana'])}
EN={'lepistes':210,'neon':190,'kilic':230,'copcu':210,'beta':270,'japon':270,'melek':230,'diskus':300,'arowana':440}; N=24; K=3
def anahtar(f): # yeşil perde → saydamlık (0..1) ve yeşili alınmış renk
    b,g,r=[f[:,:,i].astype(np.float32) for i in range(3)]; k=(g-np.maximum(r,b))/109; al=1-np.clip((k-.3)/.45,0,1)
    dol=(al>.5).astype(np.uint8); ic=cv2.erode(dol,np.ones((7,7),np.uint8)).astype(np.float32); al=np.maximum(al,cv2.GaussianBlur(ic,(0,0),1.5)*(k<.55)); g2=np.where(ic>0,g,np.minimum(g,np.maximum(r,b)*1.02+2)); return al,np.dstack([b,g2,r])
MET={}
for v,(no,L) in V.items():
    c=cv2.VideoCapture(U+v+'.mp4'); F=[]
    while 1:
        o,f=c.read()
        if not o: break
        F.append(f)
    kes=cv2.imread(f'{W}/balik-kare-{no}.png'); fl=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    for i,ad in enumerate(L):
        y0,y1=i*640//3,(i+1)*640//3; S=[f[y0:y1] for f in F]; H,Wd=S[0].shape[:2]; B=[cv2.resize(s,(Wd*K,H*K),interpolation=cv2.INTER_LANCZOS4) for s in S]; ref=cv2.resize(kes[y0*K:y0*K+H*K],(Wd*K,H*K)); g0=cv2.cvtColor(cv2.resize(ref,(Wd*2,H*2),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY)
        # videonun başı durgun: hareket miktarına göre eşit aralıkla 24 kare seç
        A=[anahtar(s)[0] for s in S]; d=np.array([0]+[np.abs(S[j].astype(int)-S[j-1]).mean() for j in range(1,len(S))]); d=cv2.GaussianBlur(d.reshape(-1,1).astype(np.float32),(1,9),0).ravel(); cum=np.cumsum(d+d.mean()*.35); cum=(cum-cum[0])/(cum[-1]-cum[0]); ix=[int(np.argmin(np.abs(cum-q/N))) for q in range(N)]
        kr=[]
        for j in ix:
            b=B[j]; g=cv2.cvtColor(cv2.resize(b,(Wd*2,H*2),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY); fw=cv2.resize(fl.calc(g,g0,None),(Wd*K,H*K))*(K/2); yy,xx=np.mgrid[0:H*K,0:Wd*K].astype(np.float32); w=cv2.remap(ref,xx+fw[:,:,0],yy+fw[:,:,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
            e=np.abs(cv2.GaussianBlur(w,(0,0),3).astype(np.float32)-cv2.GaussianBlur(b,(0,0),3)).max(2); q=cv2.GaussianBlur(np.exp(-(e/20)**2).astype(np.float32),(0,0),3)[:,:,None]; o=(w*q+b*(1-q)).clip(0,255).astype(np.uint8); al,rg=anahtar(o); kr.append(np.dstack([rg[:,:,::-1],al*255]).clip(0,255).astype(np.uint8))
        top=np.max([k[:,:,3] for k in kr],0)>40; ys,xs=np.where(top); p=6; q=(max(0,xs.min()-p),max(0,ys.min()-p),min(Wd*K,xs.max()+p),min(H*K,ys.max()+p)); w0=q[2]-q[0]; h0=q[3]-q[1]; w=EN[ad]; h=round(w*h0/w0); z=Image.new('RGBA',(w*6,h*4))
        for n,k in enumerate(kr):
            m=k[q[1]:q[3],q[0]:q[2]].astype(np.float32); m[:,:,:3]*=m[:,:,3:]/255; m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA); a=np.maximum(m[:,:,3:],1e-3); m[:,:,:3]=m[:,:,:3]*255/a; z.paste(Image.fromarray(m.clip(0,255).astype(np.uint8),'RGBA'),(n%6*w,n//6*h))
        z.save(f'img/akv/y-{ad}.webp',quality=82,method=5); MET[ad]=[w,h]; print(ad,w,h,ix)
print(json.dumps(MET))
