import os
from threading import RLock

import chromadb
from chromadb.api import ClientAPI

from app.core.settings import settings

_client: ClientAPI | None = None
_client_pid: int | None = None
chroma_lock = RLock()


def get_client() -> ClientAPI:
    global _client, _client_pid

    with chroma_lock:
        current_pid = os.getpid()
        if _client is None or _client_pid != current_pid:
            settings.ensure_storage()
            _client = chromadb.PersistentClient(path=str(settings.chroma_dir))
            _client_pid = current_pid

        return _client


def get_collection():
    return get_client().get_or_create_collection(settings.chroma_collection)
