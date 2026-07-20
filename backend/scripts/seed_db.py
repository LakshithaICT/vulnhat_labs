"""Idempotent dev/demo data: categories, tags, scoring config, an active
season, and the two required example challenges. Safe to re-run."""

from sqlalchemy import select

from app.db.session import SessionLocal
from app.models.challenge import Category, Challenge, Tag
from app.models.scoring_config import ScoringConfig
from app.models.season import Season

CATEGORIES = [("red", "Red Team"), ("blue", "Blue Team")]

TAGS = [
    "web",
    "command-injection",
    "network",
    "container-privesc",
    "active-directory",
    "iac",
    "terraform",
    "cloud",
    "misconfig",
    "log-analysis",
]

RED_WEB_CMDI_DESCRIPTION = """\
## Ping Sweep

The ops team stood up a quick network diagnostics tool so support staff can
check host reachability without shelling into the jump box. It's a single
"ping this host" form.

You get a terminal on an attack box that can reach the target over its own
private network at the hostname `target`, port 5000. The target is not
directly reachable from your browser — route everything through the terminal,
e.g. `curl http://target:5000/`.

Find the flag. It's not readable by the web app itself — only by whatever
runs the ping.
"""

BLUE_IAC_DESCRIPTION = """\
## Hardening the Bucket

Someone on the infra team wrote this Terraform for a new S3 bucket and a
security group, then shipped it straight to review. Your job: fix the
misconfigurations so the file passes policy scanning.

Download the starter file, fix it, and submit your corrected `.tf`. Grading
runs `checkov` against your submission and checks a specific set of controls
— you don't need to fix every possible finding, just the ones listed in the
challenge sidebar.

No cloud resources are ever created — this is pure static analysis.
"""

# Verified against the checkov version pinned in backend/requirements.txt by
# actually running checkov against the starter/fixed files — see
# challenges/blue/iac-misconfig-01/checkov_policy.yaml for the source of
# truth and why CKV_AWS_19 (encryption) is deliberately not in this list.
BLUE_CHECKOV_CHECK_IDS = [
    "CKV_AWS_21",  # S3 bucket versioning enabled
    "CKV2_AWS_6",  # S3 bucket has a public access block
    "CKV_AWS_20",  # S3 bucket ACL does not allow public read
    "CKV_AWS_24",  # Security group does not allow ingress from 0.0.0.0/0 to port 22
]


def get_or_create_category(db, slug: str, name: str) -> Category:
    cat = db.execute(select(Category).where(Category.slug == slug)).scalars().one_or_none()
    if cat is None:
        cat = Category(slug=slug, name=name)
        db.add(cat)
        db.flush()
    return cat


def get_or_create_tag(db, slug: str) -> Tag:
    tag = db.execute(select(Tag).where(Tag.slug == slug)).scalars().one_or_none()
    if tag is None:
        tag = Tag(slug=slug, name=slug.replace("-", " ").title())
        db.add(tag)
        db.flush()
    return tag


def upsert_challenge(db, *, slug: str, defaults: dict) -> Challenge:
    challenge = db.execute(select(Challenge).where(Challenge.slug == slug)).scalars().one_or_none()
    if challenge is None:
        challenge = Challenge(slug=slug, **defaults)
        db.add(challenge)
    else:
        for key, value in defaults.items():
            if key == "tags":
                continue
            setattr(challenge, key, value)
    db.flush()
    if "tags" in defaults:
        challenge.tags = defaults["tags"]
    return challenge


def main() -> None:
    db = SessionLocal()
    try:
        categories = {slug: get_or_create_category(db, slug, name) for slug, name in CATEGORIES}
        tags = {slug: get_or_create_tag(db, slug) for slug in TAGS}

        if db.execute(select(ScoringConfig)).scalars().one_or_none() is None:
            db.add(ScoringConfig(id=True))

        if db.execute(select(Season).where(Season.is_active.is_(True))).scalars().one_or_none() is None:
            db.add(Season(name="Season 1", is_active=True))

        upsert_challenge(
            db,
            slug="web-cmdi-01",
            defaults=dict(
                title="Ping Sweep",
                description_md=RED_WEB_CMDI_DESCRIPTION,
                category_id=categories["red"].id,
                difficulty="easy",
                points_base=100,
                flag_type="dynamic",
                static_flag_hash=None,
                grading_method="flag",
                checkov_check_ids=None,
                docker_config_ref="red/web-cmdi-01",
                terraform_module_ref="lab_instance",
                requires_lab=True,
                lab_ttl_minutes=45,
                hints_json=[
                    {"text": "The diagnostics tool builds a shell command from your input.", "point_cost": 10},
                    {"text": "Try chaining a second command with `;` or `$()`.", "point_cost": 15},
                ],
                attachments_json=[],
                is_enabled=True,
                is_coming_soon=False,
                is_featured=True,
                tags=[tags["web"], tags["command-injection"]],
            ),
        )

        upsert_challenge(
            db,
            slug="iac-misconfig-01",
            defaults=dict(
                title="Hardening the Bucket",
                description_md=BLUE_IAC_DESCRIPTION,
                category_id=categories["blue"].id,
                difficulty="medium",
                points_base=150,
                flag_type=None,
                static_flag_hash=None,
                grading_method="checkov",
                checkov_check_ids=BLUE_CHECKOV_CHECK_IDS,
                docker_config_ref=None,
                terraform_module_ref=None,
                requires_lab=False,
                lab_ttl_minutes=45,
                hints_json=[
                    {"text": "checkov's failed_checks list tells you exactly which control and resource.", "point_cost": 10},
                ],
                attachments_json=[
                    {"filename": "submission_template.tf", "url": "/api/challenges/iac-misconfig-01/template"}
                ],
                is_enabled=True,
                is_coming_soon=False,
                is_featured=True,
                tags=[tags["iac"], tags["terraform"], tags["cloud"], tags["misconfig"]],
            ),
        )

        db.commit()
        print("Seed complete.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
