import { Outlet, createFileRoute, useLocation } from '@tanstack/react-router'
import { useCallback, useEffect, useState } from 'react'

import { EmptyState, PageList } from '../components/DocumentViews'
import { listenForDocumentsChanged } from '../components/UploadMenu'
import { listPages, type PageResponse } from '../lib/api'

export const Route = createFileRoute('/documents')({ component: DocumentsPage })

function DocumentsPage() {
  const location = useLocation()
  const [pages, setPages] = useState<Array<PageResponse>>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadPages = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setPages(await listPages())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load pages')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPages()
    return listenForDocumentsChanged(() => void loadPages())
  }, [loadPages])

  if (location.pathname !== '/documents') {
    return <Outlet />
  }

  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-normal text-zinc-950">Pages</h1>
        <p className="mt-1 text-sm text-zinc-500">{pages.length} OCR pages available</p>
      </div>

      {isLoading ? <StateBlock>Loading pages</StateBlock> : null}
      {error ? <StateBlock tone="error">{error}</StateBlock> : null}
      {!isLoading && !error && pages.length === 0 ? (
        <EmptyState
          title="No pages"
          body="Ready documents will appear here after OCR finishes."
        />
      ) : null}
      {!isLoading && !error && pages.length > 0 ? <PageList pages={pages} /> : null}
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
