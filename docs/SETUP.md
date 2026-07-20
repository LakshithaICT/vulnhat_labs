# VULNHAT LABS — Setup & Deployment

Single Docker-only VPS deployment. No hardware virtualization is used or required — lab
isolation comes entirely from Docker networks, resource limits, and dropped capabilities.

## Prerequisites

- Docker Engine 24+ with the Compose plugin (`docker compose version`)
- Terraform is **not** required on the host — it runs inside the `backend` container
- A user in the `docker` group (or root) to run `docker compose`
- Free host ports: `18180` (app), `18188` (API, debug), `18432` (Postgres), `28100-28199`
  (one per concurrently running lab). If this VPS runs other services, confirm none of
  these collide before proceeding.

## 1. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:
- `POSTGRES_PASSWORD`, `SESSION_SECRET` — set real values, don't ship the placeholders.
- `BOOTSTRAP_ADMIN_EMAIL` — the email that gets auto-promoted to `admin` the first time
  it logs in. Set this to your own email before first boot.
- `AUTH_MODE` — leave as `dev` until you have a Firebase project (see §5 below).

## 2. Build the challenge images

The two example challenges' Docker images are built directly against the host's Docker
daemon (referenced by name from Terraform, no registry needed):

```bash
docker build -t vulnhat-labs/attack-box:latest ./images/attack-box
docker build -t vulnhat-labs/web-cmdi-01:latest ./challenges/red/web-cmdi-01/target
```

Any future Red Team challenge needs the same treatment: build its `target/` directory to
an image tagged `vulnhat-labs/<challenge-slug>:latest` — that's the naming convention
`lab_service.py` expects (derived from `challenges.docker_config_ref`).

## 3. Bring up the core stack

```bash
docker compose up -d
```

This starts `postgres`, `backend`, and `frontend`. The `backend` container is the only
one with `/var/run/docker.sock` mounted — see `THREAT_MODEL.md` for why, and what that
means for this host.

## 4. Run migrations and seed data

```bash
docker compose exec backend alembic upgrade head
docker compose exec backend python -m scripts.seed_db
```

The seed script is idempotent — safe to re-run after content changes.

## 5. Verify

```bash
curl http://localhost:18180/api/healthz
curl http://localhost:18180/api/challenges
```

Open `http://<host>:18180/challenges` in a browser, sign in with the dev-login form using
your `BOOTSTRAP_ADMIN_EMAIL`, and confirm the `Admin` nav link appears.

## 6. Switching from dev auth to real Firebase

1. Create a Firebase project, enable Google sign-in under Authentication.
2. Download a service-account JSON (Project Settings → Service Accounts) and mount it
   into the backend container, e.g. add to `docker-compose.yml` under `backend.volumes`:
   ```yaml
   - ./secrets/firebase-service-account.json:/app/secrets/firebase-service-account.json:ro
   ```
3. In `.env`: set `AUTH_MODE=firebase`, `FIREBASE_PROJECT_ID=<your-project-id>`.
4. In `.env`: fill in `VITE_AUTH_MODE=firebase` and the four `VITE_FIREBASE_*` values from
   the Firebase web app config.
5. `docker compose build backend frontend && docker compose up -d`.

No other code changes are needed — `app/services/auth/factory.py` and
`frontend/src/lib/firebase.ts` are the two places this swap is read from.

## 7. Firewall

If this VPS is internet-facing, only `18180` needs to be open publicly (single ingress
point — the frontend nginx proxies `/api/*` to the backend and `/lab-proxy/<port>/*` to
running labs). `18188` (direct backend) and `18432` (Postgres) are debug conveniences and
should stay firewalled off from the internet in a real deployment. The `28100-28199`
range is bound to the Docker host directly by Terraform-created lab containers — it does
not need to be opened externally since nginx is the only thing that reaches it (via the
Docker bridge gateway), but firewall it anyway as defense in depth.

## Operations

- **Logs**: `docker compose logs -f backend frontend`
- **DB shell**: `make shell-db` (or `docker compose exec postgres psql -U vulnhat -d vulnhat_labs`)
- **List running labs**: `GET /admin/labs` (admin panel → Labs tab) or query
  `lab_instances` directly.
- **Stuck/orphaned lab containers**: if a lab's DB row and its actual containers ever
  diverge (e.g. after a manual `docker rm`), clean up with:
  ```bash
  docker ps -a --filter name=vlab-
  docker compose exec -u appuser backend terraform -chdir=/app/orchestrator/terraform/instances/<id> destroy -auto-approve
  ```
- **Resetting the DB**: `docker compose down -v` removes the Postgres volume entirely —
  re-run steps 3-4 after.

## Adding a new challenge

- **Flag/state challenge (no lab)**: insert via the admin panel (Challenges tab) or
  `POST /admin/challenges`. `grading_method="flag"`, `flag_type="dynamic"` or `"static"`.
- **Lab-based Red Team challenge**: create `challenges/<category>/<slug>/target/` with a
  `Dockerfile` whose entrypoint honors an injected `$FLAG` env var (see
  `challenges/red/web-cmdi-01/target/` for the pattern), build and tag it
  `vulnhat-labs/<slug>:latest`, then create the challenge with `requires_lab=true` and
  `docker_config_ref="<category>/<slug>"`. It reuses the existing `lab_instance`
  Terraform module automatically — no new Terraform needed.
- **IaC/checkov challenge**: add `challenges/blue/<slug>/submission_template.tf` with the
  intentional misconfigurations, verify the actual failing check IDs by running
  `checkov -f submission_template.tf` inside the backend container (check IDs shift
  between checkov versions — don't guess them), then create the challenge with
  `grading_method="checkov"` and `checkov_check_ids=[...]`.
