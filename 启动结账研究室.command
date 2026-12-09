#!/bin/zsh
set -eu
cd "$(dirname "$0")"
exec /usr/bin/python3 local_server.py --port 4173 --open
