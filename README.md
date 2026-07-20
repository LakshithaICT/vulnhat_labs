# VULNHAT LABS

A CTF-style cybersecurity training platform for **Red Team** (offensive) and **Blue Team**
(defensive) challenges, with per-user, disposable Docker lab environments provisioned on
demand and an in-browser terminal — no VPN, no local setup.

> ⚠️ This platform intentionally ships **deliberately vulnerable** challenge code
> (e.g. command injection) as training targets. Run it only in an isolated environment.

## Features

- **Red & Blue challenges** — vulnerable web/network/container targets, plus
  detection/IaC-hardening exercises.
- **Disposable labs** — each lab is an isolated per-user Docker network with an
  *attack-box* (ttyd terminal + recon tools) and the vulnerable *target*, provisioned via
  Terraform and auto-reaped on TTL expiry.
- **Dynamic anti-cheat flags** — every lab instance gets a unique `VULNHAT{...}` flag, so
  a leaked flag is useless to anyone else.
- **Grading** — dynamic/static flag checks and `checkov`-based IaC misconfiguration grading.
- **Scoring & leaderboard** — dynamic point decay, first-blood bonus, seasons, profiles,
  gated writeups.
- **Admin panel** — full challenge CRUD, lab management, user/role management, scoring
  config, announcements/MOTD.
- **Auth** — Firebase Google sign-in (with a dev-mode login path for local development).

## Tech stack

React + Vite + TypeScript + Tailwind · GSAP + Framer Motion · FastAPI + SQLAlchemy +
Alembic · PostgreSQL 16 · Terraform + `kreuzwerker/docker` · ttyd · checkov.

## Quick start

```bash
cp .env.example .env            # then edit secrets + BOOTSTRAP_ADMIN_EMAIL
# build the example challenge images (referenced by name from Terraform)
docker build -t vulnhat-labs/attack-box:latest ./images/attack-box
docker build -t vulnhat-labs/web-cmdi-01:latest ./challenges/red/web-cmdi-01/target
# bring up the stack
docker compose up -d
docker compose exec backend alembic upgrade head
docker compose exec backend python -m scripts.seed_db
```

Then open **http://localhost:18180**.

See [`docs/SETUP.md`](docs/SETUP.md) for full deployment, [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
for the design, and [`docs/THREAT_MODEL.md`](docs/THREAT_MODEL.md) for the isolation
boundaries and accepted MVP risks.

## Example challenges

- **`web-cmdi-01` — Ping Sweep** (Red): a Flask "ping this host" tool with an unsanitized
  shell command. Exploit the command injection from the attack-box terminal to read the
  flag file only the injection can reach.
- **`iac-misconfig-01` — Hardening the Bucket** (Blue): a Terraform file with intentional
  S3 / security-group misconfigurations, graded by `checkov` against a required check set.

## Repository layout

```
frontend/                 React SPA (landing page + app)
backend/                  FastAPI app, Alembic migrations, seed script
orchestrator/terraform/   reusable lab_instance module + per-instance state
challenges/               challenge content (vulnerable targets, IaC templates)
images/attack-box/        shared ttyd + recon-tools image
docs/                     SETUP, ARCHITECTURE, THREAT_MODEL
```
