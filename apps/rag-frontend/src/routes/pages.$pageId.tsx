import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'

import { getPageById, type PageResponse } from '../lib/api'

export const Route = createFileRoute('/pages/$pageId')({
  component: PageDetailPage,
})

function PageDetailPage() {
  const { pageId } = Route.useParams()
  const [page, setPage] = useState<PageResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadPage = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setPage(await getPageById(pageId))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load page')
    } finally {
      setIsLoading(false)
    }
  }, [pageId])

  useEffect(() => {
    void loadPage()
  }, [loadPage])

  return (
    <section>
      {isLoading ? <StateBlock>Loading page</StateBlock> : null}
      {error ? <StateBlock tone="error">{error}</StateBlock> : null}

      {!isLoading && !error && page ? (
        <>
          <div className="mb-6 rounded-lg border border-zinc-200 bg-white p-5">
            <Link
              to="/documents/$documentId"
              params={{ documentId: page.document_id }}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {page.document_name}
            </Link>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-normal text-zinc-950">
                  Page {page.page_number + 1}
                </h1>
                <p className="mt-2 text-sm text-zinc-500">{page.page_id}</p>
              </div>
              <p className="text-sm text-zinc-500">{page.total_pages} total pages</p>
            </div>
          </div>

          <article className="rounded-lg border border-zinc-200 bg-white p-5 text-sm leading-7 text-zinc-800">
            <ReactMarkdown
              components={{
                h1: ({ children }) => (
                  <h1 className="mb-4 mt-6 text-2xl font-semibold text-zinc-950 first:mt-0">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="mb-3 mt-5 text-xl font-semibold text-zinc-950">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="mb-2 mt-4 text-base font-semibold text-zinc-950">
                    {children}
                  </h3>
                ),
                p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
                ul: ({ children }) => (
                  <ul className="mb-4 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="mb-4 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>
                ),
                li: ({ children }) => <li className="pl-1">{children}</li>,
                strong: ({ children }) => (
                  <strong className="font-semibold text-zinc-950">{children}</strong>
                ),
                code: ({ children }) => (
                  <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-xs text-zinc-950">
                    {children}
                  </code>
                ),
                pre: ({ children }) => (
                  <pre className="mb-4 overflow-x-auto rounded-md bg-zinc-950 p-4 text-xs leading-6 text-zinc-50 last:mb-0">
                    {children}
                  </pre>
                ),
                table: ({ children }) => (
                  <div className="mb-4 overflow-x-auto last:mb-0">
                    <table className="w-full border-collapse text-left text-sm">{children}</table>
                  </div>
                ),
                th: ({ children }) => (
                  <th className="border border-zinc-200 bg-zinc-50 px-3 py-2 font-semibold text-zinc-950">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="border border-zinc-200 px-3 py-2 align-top">{children}</td>
                ),
              }}
            >
              {page.text}
            </ReactMarkdown>
          </article>
        </>
      ) : null}
    </section>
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
