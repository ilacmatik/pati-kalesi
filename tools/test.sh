#!/bin/sh
# Yayın öncesi otomatik test: ./tools/test.sh   (hızlı, tarayıcısız: ./tools/test.sh hizli)
cd "$(dirname "$0")/.."; K=0
for f in src/*.js sw.js; do node --check --input-type=module < "$f" || { echo "HATA yazım: $f"; K=1; }; done
for f in src/*.js; do n=$(basename "$f"); grep -q "$n" sw.js || { echo "HATA $n sw.js listesinde yok"; K=1; }; done
s=$(cat surum.txt); grep -q "SURUM = '$s'" src/main.js && grep -q "pk-$s" sw.js || { echo "HATA sürüm numaraları tutmuyor"; K=1; }
[ "$(grep -hoE "\.js\?v=[0-9]+" src/*.js index.html | sort -u | wc -l)" = 1 ] || { echo "HATA karışık ?v= numarası"; K=1; }
for t in testler/*.mjs; do C=$(node "$t" 2>&1) || K=1; echo "$C" | grep -E "^(OK|HATA)|Error"; echo "$C" | grep -qE "^HATA|Error" && K=1; done
[ "$1" = hizli ] || python3 testler/tarayici.py || K=1
[ $K = 0 ] && echo "✅ TEMİZ: yayınlanabilir" || echo "❌ SORUN VAR: yayınlama"; exit $K
