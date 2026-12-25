#!/bin/bash
# start whatever isn't running: emulators, Script Desk :8001, The Grove :8000, Shot Plot :8002, older versions :8004 :8005
cd /home/claude/harness; curl -s -m 2 http://127.0.0.1:9099/ | grep -q ready || bash up.sh >/dev/null 2>&1
s(){ curl -s -m 2 -o /dev/null http://127.0.0.1:$1/ || (cd $2; setsid nohup python3 -m http.server $1 --bind 127.0.0.1 >/dev/null 2>&1 </dev/null &); }
s 8001 /home/claude/script-desk; s 8000 /home/claude/the-grove; s 8002 /home/claude/shot-plot; s 8004 /home/claude/sd-old; s 8005 /home/claude/sd-v59; sleep 1
