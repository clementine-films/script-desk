cd /home/claude/harness; pkill -f firebase-tools; pkill -f "http.server 800[0-9]"; pkill -f cloud-firestore-emulator; sleep 2
setsid nohup npx firebase emulators:start --only auth,firestore --project clementine-films > emu.log 2>&1 < /dev/null &
(cd /home/claude/script-desk; setsid nohup python3 -m http.server 8001 --bind 127.0.0.1 >/dev/null 2>&1 < /dev/null &)
for n in $(seq 120); do curl -s -m 2 http://127.0.0.1:8080/ >/dev/null && echo fs up && break; sleep 1; done
for n in $(seq 60); do curl -s -m 2 http://127.0.0.1:9099/ | grep -q ready && echo auth up && break; sleep 1; done
(cd /home/claude/the-grove; setsid nohup python3 -m http.server 8000 --bind 127.0.0.1 >/dev/null 2>&1 < /dev/null &)
