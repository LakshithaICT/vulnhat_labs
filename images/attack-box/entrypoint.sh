#!/bin/bash
set -e

# TTYD_BASE_PATH is set by the Terraform module to the exact nginx
# /lab-proxy/<port>/ path this instance is published under, so ttyd's own
# asset/websocket URLs line up with the single-ingress proxy in front of it.
BASE_PATH="${TTYD_BASE_PATH:-/}"

exec ttyd -p 7681 -W -b "$BASE_PATH" bash -l
