from fastapi import FastAPI

from app.modules.documents.router import router as documents_router
from app.modules.pages.router import router as pages_router
from app.modules.queries.router import router as queries_router

app = FastAPI(title="RAG Engine", version="0.1.0")

app.include_router(documents_router)
app.include_router(pages_router)
app.include_router(queries_router)


@app.get("/")
def get_root() -> dict[str, str]:
    return {"message": "ok"}
