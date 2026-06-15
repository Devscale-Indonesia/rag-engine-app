import { Link } from '@tanstack/react-router'
import { FileText, Search, Trash2 } from 'lucide-react'

import type { DocumentMetadata, DocumentStatus, PageResponse, QueryHit } from '../lib/api'

const statusClassName: Record<DocumentStatus, string> = {
  processing: 'bg-amber-50 text-amber-800 ring-amber-200',
  ready: 'bg-teal-50 text-teal-800 ring-teal-200',
  failed: 'bg-rose-50 text-rose-800 ring-rose-200',
}

export function StatusBadge({ status }: { status: DocumentStatus }) {
  return (
    <span
      className={`inline-flex h-6 items-center rounded-full px-2 text-xs font-medium ring-1 ring-inset ${statusClassName[status]}`}
    >
      {status}
    </span>
  )
}

export function EmptyState({
  icon = 'document',
  title,
  body,
}: {
  icon?: 'document' | 'search'
  title: string
  body: string
}) {
  const Icon = icon === 'search' ? Search : FileText

  return (
    <div className="grid min-h-64 place-items-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-6 text-center">
      <div>
        <Icon className="mx-auto text-zinc-400" size={28} aria-hidden="true" />
        <p className="mt-4 text-sm font-semibold text-zinc-950">{title}</p>
        <p className="mt-1 max-w-sm text-sm text-zinc-500">{body}</p>
      </div>
    </div>
  )
}

export function DocumentsTable({
  documents,
  deletingDocumentId,
  onDelete,
}: {
  documents: Array<DocumentMetadata>
  deletingDocumentId?: string | null
  onDelete?: (document: DocumentMetadata) => void
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
          <tr>
            <th className="px-4 py-3 font-semibold">Name</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Pages</th>
            <th className="px-4 py-3 font-semibold">Uploaded</th>
            {onDelete ? <th className="w-14 px-4 py-3 font-semibold">Delete</th> : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {documents.map((document) => (
            <tr key={document.id} className="transition hover:bg-zinc-50">
              <td className="px-4 py-3">
                <Link
                  to="/documents/$documentId"
                  params={{ documentId: document.id }}
                  className="font-medium text-zinc-950 hover:text-teal-700"
                >
                  {document.name}
                </Link>
                <p className="mt-1 text-xs text-zinc-500">{document.id}</p>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={document.status} />
              </td>
              <td className="px-4 py-3 text-zinc-700">{document.total_pages}</td>
              <td className="px-4 py-3 text-zinc-500">{formatDate(document.uploaded_at)}</td>
              {onDelete ? (
                <td className="px-4 py-3">
                  <button
                    type="button"
                    className="grid size-8 place-items-center rounded-md text-zinc-500 transition hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => onDelete(document)}
                    disabled={deletingDocumentId === document.id}
                    aria-label={`Delete ${document.name}`}
                    title="Delete document"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function PageList({ pages }: { pages: Array<PageResponse | QueryHit> }) {
  return (
    <div className="grid gap-3">
      {pages.map((page) => (
        <Link
          key={page.page_id}
          to="/pages/$pageId"
          params={{ pageId: page.page_id }}
          className="rounded-lg border border-zinc-200 bg-white p-4 transition hover:border-teal-300 hover:shadow-sm"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <span className="font-semibold text-zinc-950">{page.document_name}</span>
            <span>Page {page.page_number + 1}</span>
            <span>{page.total_pages} total</span>
            {'distance' in page && page.distance !== null ? (
              <span>{page.distance.toFixed(4)}</span>
            ) : null}
          </div>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-zinc-700">{page.text}</p>
        </Link>
      ))}
    </div>
  )
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}
