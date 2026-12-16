# uso: matrix.sh <dir> <prefisso>
D=$1; P=$2; cd /home/claude/work/t
for cfg in "667 375 0,44,21,44 m" "812 375 0,44,21,44 m" "844 390 0,47,21,47 m" "844 340 0,47,0,47 m" "852 393 0,59,21,59 m" "874 402 0,62,21,62 m" "932 430 0,59,21,59 m" "1180 820 24,0,20,0 m" "1366 768 0,0,0,0 pc" "1920 1080 0,0,0,0 pc" "390 844 47,0,34,0 m" "430 932 59,0,34,0 m"; do
 set -- $cfg
 PALIO_CHROMIUM=/usr/bin/google-chrome timeout 400 python3 /home/claude/work/tools/scene.py $D $1 $2 $3 /tmp/m_${P}_${1}x${2}.png 0 $4 2>&1 | grep -E "STATO|METRICHE|ERROR" | sed "s/^/${1}x${2} /"
done
