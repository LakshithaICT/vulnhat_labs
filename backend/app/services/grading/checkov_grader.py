import json
import shutil
import subprocess
import uuid
from pathlib import Path

SCRATCH_ROOT = Path("/app/scratch")
CHECKOV_TIMEOUT_SECONDS = 30


class CheckovRunError(RuntimeError):
    pass


def grade_checkov(*, submitted_tf: str, required_check_ids: list[str]) -> tuple[bool, dict]:
    """Pure static analysis: writes the user's submitted .tf to a scratch dir
    inside the backend container, runs `checkov` against it, and compares the
    resulting passed-check set to the challenge's required list. No
    `terraform apply`, no cloud credentials, no resources are ever created."""
    run_dir = SCRATCH_ROOT / str(uuid.uuid4())
    run_dir.mkdir(parents=True, exist_ok=True)
    tf_path = run_dir / "main.tf"
    tf_path.write_text(submitted_tf)

    try:
        proc = subprocess.run(
            ["checkov", "-f", str(tf_path), "--compact", "--output", "json"],
            capture_output=True,
            text=True,
            timeout=CHECKOV_TIMEOUT_SECONDS,
            cwd=run_dir,
        )
        # checkov exits non-zero when any check fails — that's expected and
        # not itself an error; only a missing/unparseable JSON report is.
        try:
            report = json.loads(proc.stdout)
        except json.JSONDecodeError as exc:
            raise CheckovRunError(f"checkov produced no parseable output: {proc.stderr[:2000]}") from exc

        # checkov -f (single file) returns a dict; -d (directory) returns a list of dicts.
        results = report["results"] if isinstance(report, dict) else report[0]["results"]

        passed_ids = {c["check_id"] for c in results.get("passed_checks", [])}
        failed_by_id = {c["check_id"]: c.get("check_name", "") for c in results.get("failed_checks", [])}

        detail = {}
        for check_id in required_check_ids:
            detail[check_id] = {
                "passed": check_id in passed_ids,
                "check_name": failed_by_id.get(check_id, ""),
            }

        is_correct = all(detail[c]["passed"] for c in required_check_ids)
        return is_correct, detail
    except subprocess.TimeoutExpired as exc:
        raise CheckovRunError("checkov timed out") from exc
    finally:
        shutil.rmtree(run_dir, ignore_errors=True)
