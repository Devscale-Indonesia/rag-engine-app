from chromadb.api.types import Where

from app.modules.queries.schema import (
    QueryHit,
    QueryRequest,
    QueryResponse,
    hit_from_chroma,
)
from app.utils.chroma import chroma_lock, get_collection


def search_chunks(request: QueryRequest) -> QueryResponse:
    collection = get_collection()
    where: Where | None = None

    if request.document_id is not None:
        where = {"document_id": request.document_id}

    with chroma_lock:
        raw = collection.query(
            query_texts=[request.query],
            n_results=request.n_results,
            where=where,
            include=["documents", "metadatas", "distances"],
        )

    documents = (raw.get("documents") or [[]])[0]
    ids = (raw.get("ids") or [[]])[0]
    metadatas = (raw.get("metadatas") or [[]])[0]
    distances = (raw.get("distances") or [[]])[0]

    hits: list[QueryHit] = []
    for index, document in enumerate(documents):
        metadata: dict[str, object] = (
            dict(metadatas[index]) if index < len(metadatas) and metadatas[index] else {}
        )
        distance = distances[index] if index < len(distances) else None
        page_id = ids[index] if index < len(ids) else None
        hits.append(
            hit_from_chroma(
                {
                    "id": page_id,
                    "document": document,
                    "metadata": metadata,
                    "distance": distance,
                }
            )
        )

    return QueryResponse(query=request.query, hits=hits)
