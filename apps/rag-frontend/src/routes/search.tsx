import { createFileRoute } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'

import { EmptyState, PageList } from '../components/DocumentViews'
import {
  listDocuments,
  searchDocuments,
  type DocumentMetadata,
  type QueryHit,
} from '../lib/api'

export const Route = createFileRoute('/search')({ component: SearchPage })

function SearchPage() {
  const [documents, setDocuments] = useState<Array<DocumentMetadata>>([])
  const [query, setQuery] = useState('')
  const [documentId, setDocumentId] = useState('')
  const [resultLimit, setResultLimit] = useState(5)
  const [hits, setHits] = useState<Array<QueryHit>>([])
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void listDocuments().then(setDocuments).catch(() => setDocuments([]))
  }, [])

  async function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedQuery = query.trim()
    if (!trimmedQuery) return

    setIsSearching(true)
    setError(null)
    try {
      const response = await searchDocuments({
        query: trimmedQuery,
        n_results: resultLimit,
        document_id: documentId || undefined,
      })
      setHits(response.hits)
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : 'Search failed')
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-normal text-zinc-950">Search</h1>
        <p className="mt-1 text-sm text-zinc-500">{hits.length} matches</p>
      </div>

      <form
        onSubmit={(event) => void submitSearch(event)}
        className="mb-6 rounded-lg border border-zinc-200 bg-white p-4"
      >
        <div className="grid gap-3 lg:grid-cols-[1fr_220px_140px_auto]">
          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500">
              Query
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              placeholder="Ask about indexed pages"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500">
              Document
            </span>
            <select
              value={documentId}
              onChange={(event) => setDocumentId(event.target.value)}
              className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            >
              <option value="">All documents</option>
              {documents.map((document) => (
                <option key={document.id} value={document.id}>
                  {document.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500">
              Results
            </span>
            <input
              type="number"
              min={1}
              max={50}
              value={resultLimit}
              onChange={(event) => setResultLimit(Number(event.target.value))}
              className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
            />
          </label>

          <button
            type="submit"
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 lg:mt-6"
            disabled={isSearching || !query.trim()}
          >
            <Search size={16} aria-hidden="true" />
            Search
          </button>
        </div>
      </form>

      {error ? (
        <div className="mb-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      ) : null}

      {hits.length > 0 ? (
        <PageList pages={hits} />
      ) : (
        <EmptyState
          icon="search"
          title="No matches"
          body="Search results will appear here after a query runs."
        />
      )}
    </section>
  )
}

