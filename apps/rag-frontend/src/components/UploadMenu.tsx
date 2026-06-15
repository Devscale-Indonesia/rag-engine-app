import { Upload, X } from 'lucide-react'
import { useRef, useState } from 'react'

import { uploadDocument } from '../lib/api'

const documentsChangedEvent = 'documents:changed'

export function notifyDocumentsChanged() {
  window.dispatchEvent(new Event(documentsChangedEvent))
}

export function listenForDocumentsChanged(callback: () => void) {
  window.addEventListener(documentsChangedEvent, callback)
  return () => window.removeEventListener(documentsChangedEvent, callback)
}

export function UploadMenu() {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [status, setStatus] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)

  async function submitFile(file: File) {
    if (file.type !== 'application/pdf') {
      setStatus('PDF files only')
      return
    }

    setIsUploading(true)
    setStatus(`Uploading ${file.name}`)

    try {
      await uploadDocument(file)
      setStatus('Upload queued')
      notifyDocumentsChanged()
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="inline-flex h-10 items-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60"
        onClick={() => setIsOpen((value) => !value)}
        disabled={isUploading}
      >
        <Upload size={16} aria-hidden="true" />
        Upload
      </button>

      {isOpen ? (
        <div className="absolute right-0 top-12 z-20 w-80 rounded-lg border border-zinc-200 bg-white p-3 shadow-xl shadow-zinc-950/10">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-zinc-950">Upload PDF</p>
            <button
              type="button"
              className="grid size-8 place-items-center rounded-md text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
              onClick={() => setIsOpen(false)}
              aria-label="Close upload menu"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            className={[
              'flex min-h-36 w-full flex-col items-center justify-center rounded-md border border-dashed px-4 text-center transition',
              isDragging
                ? 'border-teal-500 bg-teal-50 text-teal-900'
                : 'border-zinc-300 bg-zinc-50 text-zinc-700 hover:border-zinc-500',
            ].join(' ')}
            onClick={() => inputRef.current?.click()}
            onDragEnter={(event) => {
              event.preventDefault()
              setIsDragging(true)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={(event) => {
              event.preventDefault()
              setIsDragging(false)
            }}
            onDrop={(event) => {
              event.preventDefault()
              setIsDragging(false)
              const [file] = Array.from(event.dataTransfer.files)
              if (file) void submitFile(file)
            }}
            disabled={isUploading}
          >
            <Upload size={22} aria-hidden="true" />
            <span className="mt-3 text-sm font-medium">Drop PDF or browse</span>
            <span className="mt-1 text-xs text-zinc-500">{status || 'Queued for OCR'}</span>
          </button>

          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0]
              if (file) void submitFile(file)
              event.currentTarget.value = ''
            }}
          />
        </div>
      ) : null}
    </div>
  )
}

