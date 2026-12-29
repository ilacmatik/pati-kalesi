from kes import *
import shutil,json
F='b5d556f1 e4b60bc6 b1e39402 636b9695 1a58df58 5ce107ec 2551eb29 a9379a84 42095a0c b2636093 7d1899b6 de211c2b 0ffe7f49 97fdfec5 efcce4b7 9d0516c2 d57aad23 8c80afed cef5c4d7 ae798332'.split()
N='Y01-yilbasi Y02-simge Y03-yilbasi-kral Y04-arma Y06-dost Y07-canavar Y08-arena Y09-cerceve Y10-album Y11-eski-krallik Y12-efsane-kedi Y14-ada-yapi-b Y13-ada Y14-ada-yapi Y16-balon Y17-gok Y18-zindan Y19-guc Y20-eser Y21-muze'.split()
for f,n in zip(F,N):
    im=Image.open(U+f+'-image.jpg').convert('RGB'); im.thumbnail((2048,2048),Image.LANCZOS); im.save(H+n+'.jpg',quality=93); print(n,im.size)
