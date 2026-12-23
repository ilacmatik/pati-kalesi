# Menü simgeleri (Flow, 2 tabla, beyaz zemin): python3 tools/menu-kes.py TABLA1 TABLA2 → img/mn/*.webp ve büyük boy img/i-*.png
import sys, importlib.util, numpy as np
from PIL import Image
sp=importlib.util.spec_from_file_location('mk','tools/mo-kes.py'); mk=importlib.util.module_from_spec(sp); sp.loader.exec_module(mk); mk.O='img/mn/'
A='ordu kahraman kale savunma terhis av isci gunluk duello'.split(); B='hikaye defter kilavuz sus dolap ustalik yenilik siralama ayarlar'.split()
def kes(a):  # dış beyazla birlikte kapalı kalan bembeyaz boşluklar da (yayın içi, kupa kulpu) saydam olsun
    import cv2; q=mk.beyaz(a); g=(a.min(-1)>247).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(g); d=np.isin(l,[i for i in range(1,n) if st[i][4]>.00025*g.size]).astype(np.uint8)*255
    d=cv2.GaussianBlur(cv2.dilate(d,np.ones((5,5),np.uint8)),(5,5),0); q[...,3]=np.minimum(q[...,3],255-d); return q
for f,L in zip(sys.argv[1:3],(A,B)): mk.izgara(kes(np.array(Image.open(f).convert('RGB'))),3,3,L,176)
for ad in 'ordu kahraman kale av gunluk ayarlar siralama'.split():
    m=Image.open(f'img/mn/{ad}.webp').convert('RGBA'); k=Image.new('RGBA',(176,176)); k.alpha_composite(m,((176-m.width)//2,(176-m.height)//2)); k.quantize(200,method=2,dither=0).save(f'img/i-{ad}.png')
