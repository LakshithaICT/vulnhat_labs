FROM debian:bookworm-slim

ARG TTYD_VERSION=1.7.7

RUN apt-get update && apt-get install -y --no-install-recommends \
        curl ca-certificates bash nmap iputils-ping dnsutils netcat-openbsd jq python3 openssh-client \
    && curl -fsSL -o /usr/local/bin/ttyd "https://github.com/tsl0922/ttyd/releases/download/${TTYD_VERSION}/ttyd.x86_64" \
    && chmod +x /usr/local/bin/ttyd \
    && rm -rf /var/lib/apt/lists/*

RUN useradd -m -s /bin/bash hacker
USER hacker
WORKDIR /home/hacker

COPY --chown=hacker:hacker entrypoint.sh /usr/local/bin/entrypoint.sh
USER root
RUN chmod +x /usr/local/bin/entrypoint.sh
USER hacker

EXPOSE 7681
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
