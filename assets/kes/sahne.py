# büyük resimler: sahneler, arenalar, kart resimleri, kostüm
from kes import *
D=P+'img/'
def im(n): return Image.open(H+n+'.jpg').convert('RGB')
def kay(i,ad,w,h,q=82): i.resize((w,h),Image.LANCZOS).save(ad,quality=q,optimize=True,progressive=True)
for n,ad in (('Y01-yilbasi','sahne-yilbasi'),('Y13-ada','sahne-ada'),('Y24-tombala','sahne-tombala'),('Y25-sahne','sahne-podyum')): i=im(n); kay(i,D+ad+'.jpg',800,round(800*i.height/i.width))
for n,ad in (('Y17-gok','bg-gok'),('Y18-zindan','bg-zindan'),('Y21-muze','bg-muze')): kay(im(n),D+ad+'.jpg',720,1290,80)
i=im('Y03-yilbasi-kral'); s=2048; kay(i.crop((round(.16*s),round(.055*s),round(.90*s),round(.795*s)+round(.15*s)-round(.15*s))) if 0 else i.crop((round(.12*s),round(.06*s),round(.97*s),round(.91*s))),D+'ks-yilbasi.jpg',256,256,86)
def izg(n,c,r,adlar,kb):
    a=im(n); W,H_=a.size; g=np.asarray(a).min(2)>236
    def seri(v,uz): # beyaz ayraçların orta noktaları
        k=np.nonzero(v>.9)[0]; o=[]; 
        for x in k:
            if o and x-o[-1][1]<=3: o[-1][1]=x
            else: o.append([x,x])
        return [q for q in o if q[1]-q[0]>=2 and 40<q[0]<uz-40]
    X=[[-1,-1]]+seri(g.mean(0),W)+[[W,W]]; Y=[[-1,-1]]+seri(g.mean(1),H_)+[[H_,H_]]; assert len(X)==c+1 and len(Y)==r+1,(n,X,Y)
    for j,ad in enumerate(adlar):
        x,y=j%c,j//c; k=a.crop((X[x][1]+3,Y[y][1]+3,X[x+1][0]-2,Y[y+1][0]-2)); q=min(k.size); k=k.crop(((k.width-q)//2,(k.height-q)//2,(k.width+q)//2,(k.height+q)//2)); kay(k,D+ad+'.jpg',kb,kb)
izg('Y08-arena',2,2,['arena-buz','arena-deniz','arena-orman','arena-lav'],640)
izg('Y11-eski-krallik',3,2,[f'kr-eski-{i}' for i in range(1,7)],360)
izg('Y12-efsane-kedi',3,2,[f'kr-efsane-{i}' for i in range(1,7)],360)
L=['sahne-yilbasi','sahne-ada','sahne-tombala','sahne-podyum','bg-gok','bg-zindan','bg-muze','ks-yilbasi','arena-buz','arena-lav','kr-eski-1','kr-eski-6','kr-efsane-2','kr-efsane-6']
o=Image.new('RGB',(7*200,2*220),'white')
for k,f in enumerate(L): q=Image.open(D+f+'.jpg'); q.thumbnail((195,215)); o.paste(q,(k%7*200,k//7*220))
o.save('/tmp/k4.jpg')
