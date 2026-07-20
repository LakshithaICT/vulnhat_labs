#!/bin/sh
set -e

# nginx's variable-based proxy_pass resolves hostnames via its own `resolver`
# directive (Docker's embedded DNS), which never consults /etc/hosts — so
# host.docker.internal (populated in /etc/hosts by compose's extra_hosts)
# can't be used there directly. Resolve it once here, at container startup,
# via the normal libc resolver (which does read /etc/hosts) and bake the
# literal IP into nginx.conf instead.
GATEWAY_IP=$(getent hosts host.docker.internal | awk '{print $1}' | head -n1)

if [ -z "$GATEWAY_IP" ]; then
    echo "resolve-host-gateway.sh: could not resolve host.docker.internal, lab-proxy will not work" >&2
    exit 0
fi

sed -i "s/HOST_GATEWAY_IP/${GATEWAY_IP}/g" /etc/nginx/conf.d/default.conf
echo "resolve-host-gateway.sh: lab-proxy upstream set to ${GATEWAY_IP}"
