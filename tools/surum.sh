#!/bin/sh
# Yeni sürüm: ./tools/surum.sh 40
# Bütün modül adreslerine ?v=N ekler (sunucu/telefon önbelleğinde eski ve yeni dosyalar karışmasın),
# SURUM (main.js), önbellek adı (sw.js) ve index.html'deki ?v= değerlerini günceller.
set -e
N="$1"; [ -n "$N" ] || { echo "kullanım: $0 <sürüm-no>"; exit 1; }
cd "$(dirname "$0")/.."
sed -i -E "s#from '\./([A-Za-z0-9-]+)\.js(\?v=[0-9]+)?'#from './\1.js?v=$N'#g" src/*.js
sed -i -E "s#import\\('\./([A-Za-z0-9-]+)\.js(\\?v=[0-9]+)?'#import('./\1.js?v=$N'#g" src/*.js
sed -i -E "s/SURUM = 'v[0-9]+'/SURUM = 'v$N'/" src/main.js
sed -i -E "s/pk-v[0-9]+/pk-v$N/" sw.js
sed -i -E "s/\?v=[0-9]+/?v=$N/g" index.html
python3 tools/resim-tarih.py
echo "v$N" > surum.txt
echo "sürüm v$N hazır"
echo "yayından önce: tools/test.sh"
