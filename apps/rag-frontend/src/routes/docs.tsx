import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/docs')({ component: ApiDocsPage })

const endpoints = [
  {
    method: 'POST',
    path: '/api/documents',
    title: 'Upload document',
    body: 'multipart/form-data with file as a PDF.',
    response: '201 DocumentUploadResponse. Starts OCR and indexing in the worker.',
  },
  {
    method: 'GET',
    path: '/api/documents/',
    title: 'List documents',
    body: 'No request body.',
    response: '200 DocumentMetadata[].',
  },
  {
    method: 'GET',
    path: '/api/documents/{document_id}',
    title: 'Get document',
    body: 'No request body.',
    response: '200 DocumentMetadata or 404.',
  },
  {
    method: 'GET',
    path: '/api/documents/{document_id}?page_number=0',
    title: 'Get document page by number',
    body: 'page_number is zero-based.',
    response: '200 PageResponse, 400 for invalid page, or 404 for missing document.',
  },
  {
    method: 'GET',
    path: '/api/pages/{page_id}',
    title: 'Get page by id',
    body: 'No request body.',
    response: '200 PageResponse or 404.',
  },
  {
    method: 'POST',
    path: '/api/queries',
    title: 'Search indexed pages',
    body: '{ query: string, n_results: number, document_id?: string }',
    response: '200 QueryResponse with ranked page hits.',
  },
  {
    method: 'DELETE',
    path: '/api/documents/{document_id}',
    title: 'Delete document',
    body: 'No request body.',
    response: '204. Removes document row, pages, OCR files, upload, and Chroma entries.',
  },
] as const

const schemas = [
  {
    name: 'DocumentMetadata',
    code: `{
  id: string
  name: string
  status: "processing" | "ready" | "failed"
  uploaded_at: string
  total_pages: number
}`,
  },
  {
    name: 'PageResponse',
    code: `{
  page_id: string
  document_id: string
  document_name: string
  page_number: number
  total_pages: number
  text: string
}`,
  },
  {
    name: 'QueryResponse',
    code: `{
  query: string
  hits: Array<{
    page_id: string
    document_id: string
    document_name: string
    page_number: number
    total_pages: number
    text: string
    distance: number | null
  }>
}`,
  },
] as const

const mcpTools = [
  ['rag_list_documents', 'GET /api/documents/'],
  ['rag_get_document', 'GET /api/documents/{document_id}'],
  ['rag_get_page', 'GET /api/pages/{page_id}'],
  ['rag_search', 'POST /api/queries'],
  ['rag_upload_document', 'POST /api/documents'],
  ['rag_delete_document', 'DELETE /api/documents/{document_id}'],
] as const

function ApiDocsPage() {
  return (
    <section>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-normal text-zinc-950">API Docs</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Backend contract for the RAG app and future MCP wrapper.
        </p>
      </div>

      <div className="grid gap-6">
        <section className="rounded-lg border border-zinc-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-zinc-950">Base URL</h2>
          <code className="mt-3 block rounded-md bg-zinc-950 p-3 text-sm text-zinc-50">
            http://localhost:5400
          </code>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white">
          <div className="border-b border-zinc-200 p-5">
            <h2 className="text-lg font-semibold text-zinc-950">Endpoints</h2>
          </div>
          <div className="divide-y divide-zinc-100">
            {endpoints.map((endpoint) => (
              <article key={`${endpoint.method}-${endpoint.path}`} className="p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded bg-zinc-950 px-2 py-1 text-xs font-semibold text-white">
                    {endpoint.method}
                  </span>
                  <code className="text-sm font-medium text-zinc-950">{endpoint.path}</code>
                </div>
                <h3 className="mt-3 text-base font-semibold text-zinc-950">{endpoint.title}</h3>
                <p className="mt-1 text-sm text-zinc-600">{endpoint.body}</p>
                <p className="mt-1 text-sm text-zinc-500">{endpoint.response}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          {schemas.map((schema) => (
            <article key={schema.name} className="rounded-lg border border-zinc-200 bg-white p-5">
              <h2 className="text-base font-semibold text-zinc-950">{schema.name}</h2>
              <pre className="mt-3 overflow-x-auto rounded-md bg-zinc-950 p-4 text-xs leading-6 text-zinc-50">
                {schema.code}
              </pre>
            </article>
          ))}
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white p-5">
          <h2 className="text-lg font-semibold text-zinc-950">MCP Wrapper Mapping</h2>
          <div className="mt-4 grid gap-2">
            {mcpTools.map(([tool, api]) => (
              <div
                key={tool}
                className="grid gap-2 rounded-md border border-zinc-200 p-3 text-sm sm:grid-cols-[220px_1fr]"
              >
                <code className="font-medium text-zinc-950">{tool}</code>
                <span className="text-zinc-600">{api}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  )
}
