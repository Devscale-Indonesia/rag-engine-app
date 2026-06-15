import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'

import { EmptyState, PageList, StatusBadge, formatDate } from '../components/DocumentViews'
import { listenForDocumentsChanged, notifyDocumentsChanged } from '../components/UploadMenu'
import {
  deleteDocument,
  getDocument,
  getPage,
  type DocumentMetadata,
  type PageResponse,
} from '../lib/api'

export const Route = createFileRoute('/documents/$documentId')({
  component: DocumentDetailPage,
})

function DocumentDetailPage() {
  const { documentId } = Route.useParams()
  const navigate = useNavigate()
  const [document, setDocument] = useState<DocumentMetadata | null>(null)
  const [pages, setPages] = useState<Array<PageResponse>>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadDocument = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const nextDocument = await getDocument(documentId)
      setDocument(nextDocument)

      if (nextDocument.status === 'ready') {
        const nextPages = await Promise.all(
          Array.from({ length: nextDocument.total_pages }, (_, pageNumber) =>
            getPage(nextDocument.id, pageNumber),
          ),
        )
        setPages(nextPages)
      } else {
        setPages([])
      }
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load document')
    } finally {
      setIsLoading(false)
    }
  }, [documentId])

  useEffect(() => {
    void loadDocument()
    return listenForDocumentsChanged(() => void loadDocument())
  }, [loadDocument])

  async function handleDelete() {
    if (!document) return

    const confirmed = window.confirm(`Delete ${document.name}?`)
    if (!confirmed) return

    setIsDeleting(true)
    setError(null)
    try {
      await deleteDocument(document.id)
      notifyDocumentsChanged()
      await navigate({ to: '/' })
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Unable to delete document')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <section>
      {isLoading ? <StateBlock>Loading document</StateBlock> : null}
      {error ? <StateBlock tone="error">{error}</StateBlock> : null}

      {!isLoading && !error && document ? (
        <>
          <div className="mb-6 rounded-lg border border-zinc-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-normal text-zinc-950">
                  {document.name}
                </h1>
                <p className="mt-2 text-sm text-zinc-500">{document.id}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={document.status} />
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-rose-200 bg-white px-3 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={() => void handleDelete()}
                  disabled={isDeleting}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Delete
                </button>
              </div>
            </div>

            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              <Metric label="Pages" value={String(document.total_pages)} />
              <Metric label="Uploaded" value={formatDate(document.uploaded_at)} />
              <Metric label="Status" value={document.status} />
            </dl>
          </div>

          {pages.length > 0 ? (
            <PageList pages={pages} />
          ) : (
            <EmptyState
              title="No page text"
              body="Page text appears after the document reaches ready status."
            />
          )}
        </>
      ) : null}
    </section>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-zinc-950">{value}</dd>
    </div>
  )
}

function StateBlock({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode
  tone?: 'neutral' | 'error'
}) {
  const className =
    tone === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-800'
      : 'border-zinc-200 bg-white text-zinc-500'

  return <div className={`rounded-lg border p-6 text-sm ${className}`}>{children}</div>
}
