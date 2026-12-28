#!/bin/zsh
# tall.sh <film>: the same film as a 1080x1920 project in <film>-tall (generated, not committed). film.js lays itself out from the size.
cd "$(dirname "$0")"; rm -rf "$1-tall"; cp -R $1 $1-tall
sed -i '' -e 's/1920/W_/g; s/1080/1920/g; s/W_/1080/g' -e 's/#root{position:relative/#root{--tall:1;position:relative/' $1-tall/index.html
