#!/bin/zsh
# previews.sh [film...]: makes the silent loop, its first frame and three stills that the site shows for each film. Run after publish.sh.
cd "$(dirname "$0")/../portfolio/public/films"; mkdir -p ../stills
typeset -A CLIP=(movement "5 8.6" salt "3.2 9.6" facade "42.6 9" track "115 10.5" memo "18 10" yuzu "0 11.5" keeling "3 9" crumb "2 11.5" second "8 10")
typeset -A STILL=(movement "2.6 7.4 11.6" salt "4.5 7.5 12.8" facade "7.5 45 73" track "40 58 124.5" memo "22.5 38 107.5" yuzu "2.6 6.6 10.6" keeling "1.4 6.6 14.5" crumb "2.6 5.2 9.6" second "4.6 10.6 19.6")
for f in ${@:-${(k)CLIP}}; do c=(${=CLIP[$f]}); s=(${=STILL[$f]}); w=1280; [[ $f = (movement|salt|memo) ]] && w=1600; [ $f = yuzu ] && w=720
  ffmpeg -v error -y -ss $c[1] -t $c[2] -i $f.mp4 -an -vf "scale=$w:-2" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -movflags +faststart $f-loop.mp4
  ffmpeg -v error -y -i $f-loop.mp4 -frames:v 1 -q:v 4 $f-loop.jpg
  for i in 1 2 3; do ffmpeg -v error -y -ss $s[$i] -i $f.mp4 -frames:v 1 -q:v 4 -vf "scale='min(1600,iw)':-2" ../stills/$f-$i.jpg; done
done
