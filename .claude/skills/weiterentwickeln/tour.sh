#!/usr/bin/env bash
# bash tour.sh <port> <outdir> : one contact sheet of the whole game (stages, bosses under fire, boss death, menus).
# Bosses appear only after their intro dialog (~30 s); Space skips lines, JS sets the boss to 1 HP for the death shot.
set -e
P=$1; O=$2; D=$(dirname "$0"); U=http://localhost:$P/
mkdir -p "$O"
shot() { timeout 120 node "$D/shot.mjs" "$O" "$@" >/dev/null 2>&1 || true; }
AIM="const w=game.ui.world;if(w&&w.boss){w.player.y=w.boss.y;w.player.py=w.boss.y}"
FIGHT="Enter@1,Space@3,Space@5,Space@27,Space@29,33"
shot "$U" a-menu "2,Enter@2.5,Escape@3,Enter@3.5,4.5" &
for n in 1 2 3 4; do shot "$U?stage=$n&t=40&cls=1" b-stage$n "Enter@1,6" & done
for n in 1 2 3 4; do JS="$AIM" JSWAIT=300 shot "$U?stage=$n&boss=2&cls=$((n % 3))" c-boss$n "$FIGHT" & done
JS="const b=game.ui.world&&game.ui.world.boss;if(b&&b.onScreen>=0)b.hp=1" shot "$U?stage=1&boss=2&phase=3&cls=2" d-death "Enter@1,Space@3,Space@5,Space@26,Space@27,Space@28,Space@29,34,36" &
wait
node "$D/sheet.cjs" "$O/tour.png" 4 "$O"/*.png
echo "$O/tour.png"
