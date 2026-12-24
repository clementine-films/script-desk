cd /home/claude/script-desk; [ -d /home/claude/sd-old ] || git worktree add /home/claude/sd-old 3012a4e
cd /home/claude/sd-old; setsid nohup python3 -m http.server 8004 --bind 127.0.0.1 >/dev/null 2>&1 </dev/null &
cd /home/claude/shot-plot; setsid nohup python3 -m http.server 8002 --bind 127.0.0.1 >/dev/null 2>&1 </dev/null &
