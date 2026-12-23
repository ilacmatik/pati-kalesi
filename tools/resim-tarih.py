# Değişen resimlerin tarihini sw.js'e yazar; telefon kendi kopyası bundan eskiyse yenisini indirir. surum.sh çağırır.
import glob, hashlib, json, os, re, time
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); K = 'tools/resim-tarih.json'
D = json.load(open(K)) if os.path.exists(K) else {}; now = int((time.time() + 1200) * 1000)
Y = {}
for f in sorted(glob.glob('img/**/*.*', recursive=True)):
  if not f.endswith(('jpg', 'png', 'webp')): continue
  h = hashlib.md5(open(f, 'rb').read()).hexdigest()[:10]; e = D.get(f); Y[f] = e if e and e[0] == h else [h, now if e else 0]
json.dump(Y, open(K, 'w'), indent=0); T = {f: t for f, (h, t) in Y.items() if t > (time.time() - 60 * 86400) * 1000}
s = open('sw.js').read(); s = re.sub(r'const RESIM_TARIH = .*', lambda m: 'const RESIM_TARIH = ' + json.dumps(T, separators=(',', ':')) + ';', s); open('sw.js', 'w').write(s); print(len(T), 'değişen resim işaretli')
