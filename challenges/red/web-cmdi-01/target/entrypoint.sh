#!/bin/bash
set -e

# FLAG is injected by the Terraform lab_instance module as a per-instance
# env var. The container runs as appuser throughout (see Dockerfile), so
# this needs no chown/privilege-drop step and works under cap_drop=["ALL"].
echo "$FLAG" > /flag/flag.txt
chmod 400 /flag/flag.txt

exec python3 app.py
