from celery import Celery

from app.core.settings import settings

celery_app = Celery(
    "rag-backend",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
)
celery_app.autodiscover_tasks(["app.modules.documents"])
