from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Database
    db_url: str = "postgresql+psycopg2://vulnhat:change-me@postgres:5432/vulnhat_labs"

    # Auth
    auth_mode: str = "dev"  # "dev" | "firebase"
    session_secret: str = "change-me-too"
    session_ttl_hours: int = 24
    google_application_credentials: str = "/app/secrets/firebase-service-account.json"
    firebase_project_id: str = ""

    # Lab orchestration
    tf_instances_dir: str = "/app/orchestrator/terraform/instances"
    tf_instance_template_dir: str = "/app/orchestrator/terraform/instance_template"
    challenges_dir: str = "/app/challenges"
    lab_global_cap: int = 20
    lab_per_user_cap: int = 1  # not currently tunable beyond 1 — see lab_service docstring
    ttyd_port_range_start: int = 28100
    ttyd_port_range_end: int = 28199
    reaper_interval_seconds: int = 30
    lab_apply_timeout_seconds: int = 180
    lab_destroy_timeout_seconds: int = 120
    attack_box_image: str = "vulnhat-labs/attack-box:latest"

    # First admin bootstrap (dev convenience: this email is auto-promoted to admin on first login)
    bootstrap_admin_email: str = ""


@lru_cache
def get_settings() -> Settings:
    return Settings()
