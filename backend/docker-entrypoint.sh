#!/bin/sh
set -e

# The docker.sock GID is only known at runtime (host-dependent), so we can't
# bake group membership into the image. Detect it here, create/reuse a
# matching group, and add appuser to it before dropping privileges — this is
# what lets the backend drive Terraform's docker provider without running the
# whole process as root. See docs/THREAT_MODEL.md.
if [ -S /var/run/docker.sock ]; then
    DOCKER_GID=$(stat -c '%g' /var/run/docker.sock)
    if ! getent group "$DOCKER_GID" >/dev/null 2>&1; then
        groupadd -g "$DOCKER_GID" dockerhost
    fi
    DOCKER_GROUP=$(getent group "$DOCKER_GID" | cut -d: -f1)
    usermod -aG "$DOCKER_GROUP" appuser
fi

exec gosu appuser "$@"
