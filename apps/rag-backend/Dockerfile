FROM python:3.13-slim
WORKDIR /app

COPY apps/rag-backend/pyproject.toml .
RUN pip install --no-cache-dir alembic fastapi uvicorn celery[redis] chromadb mistralai pydantic-settings python-dotenv python-multipart sqlmodel

COPY apps/rag-backend/alembic.ini .
COPY apps/rag-backend/alembic/ ./alembic/
COPY apps/rag-backend/app/ ./app/

EXPOSE 8010
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8010"]
