set -e
cp /home/claude/work/g3.js /home/claude/kit/cc/src/original.js
cd /home/claude/kit/cc && python3 src/build.py 5 2>&1 | grep -i "error\|assert" || true
node --check game/game.js
cp game/game.js /home/claude/work/web3/game.js
python3 /home/claude/work/tools/make_index.py
python3 /home/claude/work/tools/mkemu.py /home/claude/work/web3 /home/claude/work/t/e_after >/dev/null
echo rebuilt
