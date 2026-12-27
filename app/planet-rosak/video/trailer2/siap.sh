#!/bin/bash
# Cantum bahagian gambar dengan muzik: fail penuh dan fail bawah 10 MB. Guna: bash siap.sh <folder bahagian> <muzik.wav> <nama keluar tanpa .mp4> [saat]
set -e; V=$1; M=$2; K=$3; P=${4:-37.5}; W="-colorspace bt709 -color_primaries bt709 -color_trc bt709"; S="-af loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.75:level=0 -ar 48000 -c:a aac"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$V/senarai.txt" -i "$M" -c:v libx264 -preset medium -crf 16 -pix_fmt yuv420p $W $S -b:a 256k -t $P -movflags +faststart "$K.mp4" &
A=$!; ffmpeg -y -loglevel error -f concat -safe 0 -i "$V/senarai.txt" -i "$M" -c:v libx264 -preset medium -b:v 1750k -maxrate 4M -bufsize 7M -pix_fmt yuv420p $W $S -b:a 128k -t $P -movflags +faststart "$K-kecil.mp4"; wait $A; ls -l "$K.mp4" "$K-kecil.mp4"
