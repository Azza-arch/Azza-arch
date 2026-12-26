#!/bin/bash
# Gabung empat bahagian serentak, tambah muzik, hasilkan fail penuh dan fail bawah 10 MB. Guna: bash siap.sh <folder adegan> <nama keluar tanpa .mp4>
set -e; cd "$(dirname "$0")"; D=$1; K=$2; J=0; : > "$D/senarai.txt"
P=$(python3 -c "import json;print(json.load(open('pelan.json'))['panjang'])")
for i in 0 1 2 3; do A=$(python3 -c "print(round($P*60*$i/4)/60)"); B=$(python3 -c "print(round($P*60*($i+1)/4)/60)"); python3 gabung.py "$D" "$D/b$i.mkv" "$A" "$B" & echo "file 'b$i.mkv'" >> "$D/senarai.txt"; done; wait
python3 muzik.py "$D" "$D/muzik.wav"
S="-af loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.75:level=0 -ar 48000 -c:a aac"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$D/senarai.txt" -i "$D/muzik.wav" -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 $S -b:a 256k -shortest -movflags +faststart "$K.mp4"
ffmpeg -y -loglevel error -i "$K.mp4" -c:v libx264 -preset slow -b:v 1750k -maxrate 4M -bufsize 7M -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$K-kecil.mp4"
ls -l "$K.mp4" "$K-kecil.mp4"
