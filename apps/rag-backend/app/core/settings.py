from pathlib import Path
from typing import ClassVar

from pydantic_settings import BaseSettings, SettingsConfigDict


def _find_project_root() -> Path:
    for parent in Path(__file__).resolve().parents:
        if (parent / "pnpm-workspace.yaml").exists() or (parent / ".env").exists():
            return parent
    return Path(__file__).resolve().parents[2]


PROJECT_ROOT = _find_project_root()


class Settings(BaseSettings):
    backend_root: Path = Path(__file__).resolve().parent.parent.parent
    project_root: Path = PROJECT_ROOT

    storage_dir: Path = Path("storage")
    upload_dir: Path = Path("storage/uploads")
    ocr_dir: Path = Path("storage/ocr")
    chroma_dir: Path = Path("storage/chroma")

    mistralai_api_key: str = ""
    mistral_ocr_model: str = "mistral-ocr-2512"
    chroma_collection: str = "documents"
    celery_broker_url: str = "redis://localhost:6379/0"
    celery_result_backend: str = "redis://localhost:6379/1"

    model_config: ClassVar[SettingsConfigDict] = SettingsConfigDict(
        env_prefix="",
        env_file=PROJECT_ROOT / ".env",
        extra="ignore",
    )

    def ensure_storage(self) -> None:
        for path in (self.upload_dir, self.ocr_dir, self.chroma_dir):
            path.mkdir(parents=True, exist_ok=True)


settings = Settings()
