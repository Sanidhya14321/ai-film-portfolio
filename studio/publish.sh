#!/bin/zsh
# publish.sh [film...]: check each film with review.py, put the final score on each finished film, then write the web video, poster and thumbnail into the site.
cd "$(dirname "$0")"; P=../portfolio/public/films; typeset -A POST=(reel 19.4 memo 21.9 memo-tall 21.9 track 28.9 track-tall 30.8 facade 10.7 movement 13.4 crumb 13 second 12.4 keeling 14 yuzu 6.6 salt 12.4)
for f in ${@:-memo memo-tall track track-tall facade movement crumb second keeling yuzu salt reel}; do V=out/$f.mp4; A=()
  case $f in reel) A=(-map 0:v -map 0:a);; crumb) A=(-i crumb/public/score.wav -map 0:v -map 1:a);; *) A=(-i $f/assets/score.wav -map 0:v -map 1:a);; esac
  ffmpeg -v error -y -i $V $A -c:v libx264 -preset slow -crf 21 -g 60 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -shortest -movflags +faststart $P/$f.mp4 &&
  ffmpeg -v error -y -ss $POST[$f] -i $V -frames:v 1 -q:v 3 -vf "scale='min(1600,iw)':-2" $P/$f.jpg &&
  ffmpeg -v error -y -ss $POST[$f] -i $V -frames:v 1 -q:v 3 -vf "scale=224:126:force_original_aspect_ratio=increase,crop=224:126" $P/$f-s.jpg
  ~/.venvs/video-tools/bin/python review.py $P/$f.mp4 || { rm $P/$f.mp4; echo "$f failed review, not published"; exit 1 }
  echo $f $(ffprobe -v error -show_entries format=duration,size -of csv=p=0 $P/$f.mp4)
done
