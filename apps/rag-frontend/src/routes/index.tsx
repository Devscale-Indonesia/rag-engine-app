import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'

import { DocumentsTable, EmptyState } from '../components/DocumentViews'
import { listenForDocumentsChanged, notifyDocumentsChanged } from '../components/UploadMenu'
import { deleteDocument, listDocuments, type DocumentMetadata } from '../lib/api'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const [documents, setDocuments] = useState<Array<DocumentMetadata>>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingDocumentId, setDeletingDocumentId] = useState<string | null>(null)

  const loadDocuments = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setDocuments(await listDocuments())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load documents')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadDocuments()
    return listenForDocumentsChanged(() => void loadDocuments())
  }, [loadDocuments])

  async function handleDelete(document: DocumentMetadata) {
    const confirmed = window.confirm(`Delete ${document.name}?`)
    if (!confirmed) return

    setDeletingDocumentId(document.id)
    setError(null)
    try {
      await deleteDocument(document.id)
      notifyDocumentsChanged()
      await loadDocuments()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete document')
    } finally {
      setDeletingDocumentId(null)
    }
  }

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal text-zinc-950">Documents</h1>
          <p className="mt-1 text-sm text-zinc-500">{documents.length} documents indexed</p>
        </div>
      </div>

      {isLoading ? <LoadingBlock label="Loading documents" /> : null}
      {error ? <ErrorBlock message={error} /> : null}
      {!isLoading && !error && documents.length === 0 ? (
        <EmptyState
          title="No documents"
          body="Upload a PDF to start processing pages for search."
        />
      ) : null}
      {!isLoading && !error && documents.length > 0 ? (
        <DocumentsTable
          documents={documents}
          deletingDocumentId={deletingDocumentId}
          onDelete={(document) => void handleDelete(document)}
        />
      ) : null}
    </section>
  )
}

function LoadingBlock({ label }: { label: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-6 text-sm text-zinc-500">
      {label}
    </div>
  )
}

function ErrorBlock({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
      {message}
    </div>
  )
}
