FROM python:3.12-slim

RUN apt-get update && apt-get install -y --no-install-recommends iputils-ping \
    && rm -rf /var/lib/apt/lists/*

RUN useradd -m -s /usr/sbin/nologin appuser

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py .
COPY templates ./templates

RUN mkdir -p /flag && chown appuser:appuser /flag /app

COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN chmod +x /usr/local/bin/entrypoint.sh

# Runs as appuser from the start — no root step, no chown/setuid at runtime,
# so this works cleanly under Terraform's cap_drop=["ALL"]. The flag file is
# still only obtainable through the command-injection bug, since the app's
# HTTP responses never read or return it — permission separation between
# appuser and root was never what made that true.
USER appuser

EXPOSE 5000
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
