import json
import shutil
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.core.flags import generate_dynamic_flag
from app.models.challenge import Challenge
from app.models.lab_instance import ACTIVE_LAB_STATUSES, LabInstance
from app.models.user import User
from app.services.orchestrator import terraform_runner


class LabCapacityError(Exception):
    def __init__(self, reason: str):
        self.reason = reason  # "global_capacity" | "user_already_has_active_lab"
        super().__init__(reason)


def _active_lab_count(db: Session) -> int:
    return db.query(LabInstance).filter(LabInstance.status.in_(ACTIVE_LAB_STATUSES)).count()


def _allocate_ttyd_port(db: Session) -> int:
    settings = get_settings()
    used_ports = {
        p
        for (p,) in db.query(LabInstance.ttyd_host_port).filter(
            LabInstance.status.in_(ACTIVE_LAB_STATUSES), LabInstance.ttyd_host_port.isnot(None)
        )
    }
    for port in range(settings.ttyd_port_range_start, settings.ttyd_port_range_end + 1):
        if port not in used_ports:
            return port
    raise LabCapacityError("global_capacity")  # port pool exhausted — same user-facing effect as the cap


def _target_image_for(challenge: Challenge) -> str:
    # Convention: challenges/<category>/<slug>/ builds to vulnhat-labs/<slug>:latest
    # (see images built alongside each challenge's target/ directory).
    slug = challenge.docker_config_ref.rsplit("/", 1)[-1]
    return f"vulnhat-labs/{slug}:latest"


def start_lab(db: Session, *, user: User, challenge: Challenge) -> LabInstance:
    """The per-user concurrency cap (default 1 active lab) is enforced twice:
    the count check below is the fast path, and the partial unique index on
    lab_instances(user_id) is the real race guard — see models/lab_instance.py.
    """
    settings = get_settings()

    if _active_lab_count(db) >= settings.lab_global_cap:
        raise LabCapacityError("global_capacity")

    ttyd_port = _allocate_ttyd_port(db)
    instance_id = uuid.uuid4()
    workdir = Path(settings.tf_instances_dir) / str(instance_id)

    instance = LabInstance(
        id=instance_id,
        challenge_id=challenge.id,
        user_id=user.id,
        status="queued",
        terraform_workdir=str(workdir),
        ttyd_host_port=ttyd_port,
    )
    db.add(instance)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise LabCapacityError("user_already_has_active_lab") from exc

    instance.status = "provisioning"
    db.commit()

    try:
        _provision(instance, challenge, workdir, ttyd_port, settings)
        db.commit()
    except Exception as exc:
        instance.status = "error"
        instance.error_message = str(exc)[:4000]
        db.commit()
        raise

    return instance


def _provision(instance: LabInstance, challenge: Challenge, workdir: Path, ttyd_port: int, settings) -> None:
    workdir.mkdir(parents=True, exist_ok=True)
    shutil.copy(Path(settings.tf_instance_template_dir) / "main.tf", workdir / "main.tf")

    flag_value = generate_dynamic_flag()
    instance_label = f"{str(instance.user_id)[:8]}-{str(instance.id)[:8]}"
    tfvars = {
        "instance_label": instance_label,
        "network_name": f"vlab-net-{instance_label}",
        "attack_box_image": settings.attack_box_image,
        "target_image": _target_image_for(challenge),
        "flag_value": flag_value,
        "ttyd_host_port": ttyd_port,
    }
    (workdir / "terraform.tfvars.json").write_text(json.dumps(tfvars))

    terraform_runner.init(workdir, timeout=settings.lab_apply_timeout_seconds)
    terraform_runner.apply(workdir, timeout=settings.lab_apply_timeout_seconds)
    out = terraform_runner.outputs(workdir, timeout=settings.lab_apply_timeout_seconds)

    instance.instance_flag = flag_value
    instance.network_name = out.get("network_name")
    instance.connection_info_json = {
        "ttyd_url_path": out.get("ttyd_url_path"),
        "attack_box_container_name": out.get("attack_box_container_name"),
        "target_container_name": out.get("target_container_name"),
    }
    instance.status = "running"
    instance.started_at = datetime.now(timezone.utc)
    instance.expires_at = instance.started_at + timedelta(minutes=challenge.lab_ttl_minutes)


def destroy_lab(db: Session, instance: LabInstance) -> bool:
    """Returns False without doing anything if the instance was already
    claimed by a concurrent caller (the reaper firing at the same moment as
    a manual destroy request, most plausibly) — the atomic conditional
    UPDATE below is the actual race guard, not just a status check-then-set."""
    settings = get_settings()
    workdir = Path(instance.terraform_workdir)

    result = db.execute(
        update(LabInstance)
        .where(LabInstance.id == instance.id, LabInstance.status.in_((*ACTIVE_LAB_STATUSES, "error")))
        .values(status="destroying")
    )
    db.commit()
    if result.rowcount == 0:
        return False
    db.refresh(instance)

    try:
        if workdir.is_dir():
            terraform_runner.destroy(workdir, timeout=settings.lab_destroy_timeout_seconds)
            shutil.rmtree(workdir, ignore_errors=True)
        instance.status = "destroyed"
        instance.destroyed_at = datetime.now(timezone.utc)
        db.commit()
        return True
    except Exception as exc:
        instance.status = "error"
        instance.error_message = str(exc)[:4000]
        db.commit()
        raise


def get_active_instance(db: Session, *, user_id: uuid.UUID, challenge_id: uuid.UUID) -> LabInstance | None:
    return db.execute(
        select(LabInstance)
        .where(
            LabInstance.user_id == user_id,
            LabInstance.challenge_id == challenge_id,
            LabInstance.status.in_(ACTIVE_LAB_STATUSES),
        )
        .order_by(LabInstance.requested_at.desc())
    ).scalars().first()
