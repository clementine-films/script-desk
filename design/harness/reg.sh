#!/bin/bash
# usage: reg.sh  — every Prompt 1 test at laptop, small laptop, phone and iPad sizes
mkdir -p log
export NEW=1
run(){ n=$1;w=$2;h=$3; L=log/$n-$w.txt; W=$w HH=$h OUT=out$w timeout 900 node $n.mjs > $L 2>&1 </dev/null; echo "$n $w: $(grep -E 'TOTAL' $L | tail -1)"; grep -E '^FAIL|PAGE ERR|Error:' $L | head -5; }
run keys 1440 900; run keys 1280 800
run keys2 1440 900; run keys2 1280 800; run keys2 390 844
run scroll 1440 900; run scroll 1280 800; run scroll 390 844
run twice 1440 900; run twice 1280 800; run twice 390 844
run blank 1440 900; run blank 390 844
run settings 1440 900; run undo-team 1440 900; run ink 1024 1366
run topbar 390 844; run topbar 1280 800
run offline 1280 800
run words 1440 900; run words 1280 800; run words 390 844
run fails 1440 900; run fails 390 844
run splits 1440 900; run splits 1280 800; run splits 390 844
run icno 1440 900
run p4 1440 900; run p4 1280 800; run p4 1024 768; run p4 500 844; run p4 390 844
run p5 1440 900; run p5 1280 800; run p5 1024 768; run p5 390 844; run p5ink 1024 1366; run p5team 1440 900
run p6 1440 900; run p6 1280 800; run p6 1024 768; run p6 390 844; run p6team 1440 900
run rings 1440 900; run rings 390 844
run minors 1440 900; run minors 1280 800; run minors 390 844; run grovekid 1440 900
run p7 1440 900; run p7 1280 800; run p7 1024 1366; run p7 390 844
run slink 1440 900; run slink 390 844; run blink 1440 900; run blink 1280 800; run blink 390 844
run p7grove 1440 900
run p9 1440 900; run p9 1280 800; run p9 390 844; run p9team 1440 900; run p9team 390 844; run p9old 1440 900; run p9old 390 844
run p8 1440 900; run p8 1280 800; run p8 1024 1366; run p8 390 844; run p8team 1440 900; run p8team 390 844; run p8rules 1440 900
run p10 1440 900; run p10 1280 800; run p10 390 844; run p10grove 1440 900; run p10grove 390 844; run p10team 1440 900; run p10team 390 844
run p11 1440 900; run p11 1280 800; run p11 1024 1366; run p11 390 844; run p11team 1440 900; run p11team 390 844; run p11grove 1440 900; run p11grove 390 844
run cmp12 1440 900; run p12 1440 900; run p12 1280 800; run p12 1024 1366; run p12 390 844; run p12team 1440 900; run p12team 390 844; run p12grove 1440 900
run p13 1440 900; run p13 1280 800; run p13 1024 1366; run p13 390 844; run p13team 1440 900; run p13team 390 844; run p13grove 1440 900; run p13lock 1440 900; run p13lock 1280 800; run p13lock 1024 1366; run p13lock 390 844
run p14scan 1440 900; run p14real 1440 900; run p14real 390 844; run p14 1440 900; run p14 1280 800; run p14 1024 1366; run p14 390 844; run p14lock 1440 900; run p14lock 1280 800; run p14lock 1024 1366; run p14lock 390 844; run p14team 1440 900; run p14team 390 844
run p15 1440 900; run p15 1280 800; run p15 1024 1366; run p15 390 844; run p15lock 1440 900; run p15lock 1280 800; run p15lock 1024 1366; run p15lock 390 844; run p15team 1440 900; run p15team 390 844
run p16 1440 900; run p16 1280 800; run p16 1024 1366; run p16 390 844; run p16lock 1440 900; run p16lock 1280 800; run p16lock 1024 1366; run p16lock 390 844; run p16team 1440 900; run p16team 390 844
run p17 1440 900; run p17 1280 800; run p17 1024 1366; run p17 390 844; run p17lock 1440 900; run p17lock 1280 800; run p17lock 1024 1366; run p17lock 390 844; run p17team 1440 900; run p17team 390 844
run p18 1440 900; run p18 1280 800; run p18 1024 1366; run p18 390 844; run p18lock 1440 900; run p18lock 1280 800; run p18lock 1024 1366; run p18lock 390 844; run p18team 1440 900; run p18team 390 844; run p18caps 1440 900
python3 gen19.py; run p19 1440 900; run p19 1280 800; run p19 1024 1366; run p19 390 844; run p19lock 1440 900; run p19lock 1280 800; run p19lock 1024 1366; run p19lock 390 844; run p19team 1440 900; run p19team 390 844
python3 gen20.py; run p20 1440 900; run p20 1280 800; run p20 1024 1366; run p20 390 844
run p21 1440 900; run p21 1280 800; run p21 1024 1366; run p21 390 844

run p22 1440 900; run p22 1280 800; run p22 1024 1366; run p22 390 844; run p22team 1440 900; run p22team 390 844
run p23 1440 900; run p23 1280 800; run p23 1024 1366; run p23 390 844; run p23team 1440 900; run p23team 390 844; run p23grove 1440 900
python3 gen24.py; run p24 1440 900; run p24 1280 800; run p24 1024 1366; run p24 390 844; run p24lock 1440 900; run p24lock 1280 800; run p24lock 1024 1366; run p24lock 390 844; run p24team 1440 900; run p24team 390 844; run p24grove 1440 900; run cmp24 1440 900
python3 gen25.py; run p25scan 1440 900; for z in '1440 900' '1280 800' '1024 1366' '390 844'; do run p25 $z; run p25lock $z; run p25el $z; done; run p25team 1440 900; run p25team 390 844; run p26team 1440 900; run p26team 390 844; run cmp24 1440 900
echo ALLDONE
