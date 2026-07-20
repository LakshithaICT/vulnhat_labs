# VULNHAT LABS — Architecture

## Stack

React + Vite + TypeScript + Tailwind (frontend) · FastAPI + SQLAlchemy + Alembic
(backend) · Postgres 16 (all app data) · Terraform + `kreuzwerker/docker` provider (lab
orchestration) · `ttyd` (in-browser terminals) · `checkov` (IaC grading).

Firebase is identity-only (Google sign-in verification); nothing about challenges,
scoring, or lab state lives in Firestore — see `docs/THREAT_MODEL.md` for the auth flow
and `docs/SETUP.md` §6 for wiring up a real Firebase project.

## Request flow

```
Browser → nginx (single ingress, :18180)
            ├─ /              → static SPA
            ├─ /api/*         → backend:8000 (FastAPI)
            └─ /lab-proxy/<port>/* → host.docker.internal:<port> (a running lab's ttyd)

Backend → Postgres (all app state)
        → subprocess: terraform (against /var/run/docker.sock) for lab lifecycle
        → subprocess: checkov (pure static analysis, no Docker/cloud involved)
```

## Lab lifecycle

1. `POST /labs/{slug}/start` → `lab_service.start_lab()`: capacity check, allocate a ttyd
   port from the 28100-28199 pool, create a `lab_instances` row (`status=queued`), copy
   the static Terraform root wrapper (`orchestrator/terraform/instance_template/main.tf`)
   into a fresh per-instance directory, write `terraform.tfvars.json` with a freshly
   generated `VULNHAT{...}` flag, then `terraform init && apply`.
2. The `lab_instance` module (`orchestrator/terraform/modules/lab_instance/`) creates: a
   private Docker network, the target container (flag injected via `$FLAG` env var, no
   published port), and an attack-box container (`ttyd -W`, published on the allocated
   port, DNS-reachable to the target at the alias `target`).
3. `lab_instances.expires_at` is set from the challenge's `lab_ttl_minutes`. An in-process
   APScheduler job (`services/orchestrator/reaper.py`) sweeps every 30s and destroys
   anything past its expiry, via the same `destroy_lab()` the manual-destroy API uses.
4. Destroy (manual or reaper-triggered) is guarded by an atomic conditional `UPDATE`
   (`status IN (...) → 'destroying'`) so a race between the two can't double-run
   `terraform destroy` against the same workdir.

## Grading

Single dispatch point, `POST /challenges/{slug}/submit` (`app/routers/submissions.py`),
branches on `challenges.grading_method`:

- **`flag`**: dynamic → compare against the user's most recent `lab_instances.instance_flag`
  for that challenge; static → SHA-256 compare against `challenges.static_flag_hash`.
- **`checkov`**: submitted `.tf` text is written to a scratch dir *inside the backend
  container* (never touches Terraform/Docker/cloud), `checkov -f ... --output json` is
  run, and the result is compared against `challenges.checkov_check_ids`.
- **`state`**: interface only (`services/grading/state_grader.py`), not used by either
  required example challenge — wired so the admin CRUD's grading-method option is real.

A correct submission calls `services/scoring/award.py::award_solve()`, which computes
decayed + first-blood-bonused points (`services/scoring/points.py`) and upserts the
per-season materialized `scores` row used by the leaderboard.

## Data model

See `backend/app/models/` for the SQLAlchemy source of truth; the two concurrency
invariants worth knowing about are both DB-level partial unique indexes, not just
application checks:

- `lab_instances(user_id)` unique WHERE `status IN ('queued','provisioning','running')` —
  the real backstop for the per-user 1-active-lab cap.
- `submissions(user_id, challenge_id)` unique WHERE `is_correct = true` — one scoring
  solve per user/challenge, race-safe against duplicate correct submissions.

## Directory map

```
frontend/               React SPA — pages/, components/, lib/ (api client, auth, markdown)
backend/app/
  routers/               HTTP layer — thin, delegates to services/
  routers/admin/          admin-only endpoints (RBAC via require_admin dependency)
  services/auth/          AuthVerifier abstraction — dev vs Firebase, see factory.py
  services/orchestrator/  terraform_runner (subprocess wrapper), lab_service, reaper
  services/grading/       flag_grader, checkov_grader, state_grader
  services/scoring/       points (decay/first-blood math), award (Score upsert)
  models/                 SQLAlchemy ORM — source of truth for schema
  alembic/versions/       migrations
orchestrator/terraform/
  modules/lab_instance/    the one generic, reusable Terraform module
  instance_template/       static root-module wrapper, copied per lab instance
  instances/                gitignored — runtime state, one dir per live/past lab
challenges/<red|blue>/<slug>/   per-challenge content (target image source, .tf templates)
images/attack-box/               shared ttyd + recon-tools image
```
