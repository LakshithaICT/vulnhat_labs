import json
import subprocess
from pathlib import Path


class TerraformError(RuntimeError):
    pass


def _run(args: list[str], cwd: Path, timeout: int) -> subprocess.CompletedProcess:
    try:
        proc = subprocess.run(
            ["terraform", *args],
            cwd=cwd,
            capture_output=True,
            text=True,
            timeout=timeout,
        )
    except subprocess.TimeoutExpired as exc:
        raise TerraformError(f"terraform {' '.join(args)} timed out after {timeout}s") from exc

    if proc.returncode != 0:
        raise TerraformError(f"terraform {' '.join(args)} failed:\n--- stdout ---\n{proc.stdout}\n--- stderr ---\n{proc.stderr}")
    return proc


def init(workdir: Path, timeout: int) -> None:
    _run(["init", "-input=false"], cwd=workdir, timeout=timeout)


def apply(workdir: Path, timeout: int) -> None:
    _run(["apply", "-auto-approve", "-input=false"], cwd=workdir, timeout=timeout)


def destroy(workdir: Path, timeout: int) -> None:
    _run(["destroy", "-auto-approve", "-input=false"], cwd=workdir, timeout=timeout)


def outputs(workdir: Path, timeout: int) -> dict:
    proc = _run(["output", "-json"], cwd=workdir, timeout=timeout)
    raw = json.loads(proc.stdout)
    return {key: value["value"] for key, value in raw.items()}
