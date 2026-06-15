from fastapi import APIRouter

from app.modules.queries import methods
from app.modules.queries.schema import QueryRequest, QueryResponse

router = APIRouter(prefix="/api/queries", tags=["queries"])


@router.post("", response_model=QueryResponse)
def query_chunks(request: QueryRequest) -> QueryResponse:
    return methods.search_chunks(request)
