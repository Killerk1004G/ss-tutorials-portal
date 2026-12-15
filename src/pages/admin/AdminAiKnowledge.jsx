import { useEffect, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { supabase } from '../../lib/supabase'
import { Upload, FileText, Trash2, Sparkles, Loader2 } from 'lucide-react'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

function chunkText(text, chunkSize = 1200) {
  const chunks = []
  let i = 0
  while (i < text.length) {
    chunks.push(text.slice(i, i + chunkSize).trim())
    i += chunkSize - 150 // slight overlap for context
  }
  return chunks.filter((c) => c.length > 40)
}

export default function AdminAiKnowledge() {
  const [docs, setDocs] = useState([])
  const [title, setTitle] = useState('')
  const [rawText, setRawText] = useState('')
  const [processing, setProcessing] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const loadDocs = async () => {
    const { data } = await supabase
      .from('document_embeddings')
      .select('id, title, content, created_at')
      .order('created_at', { ascending: false })
    setDocs(data || [])
  }

  useEffect(() => {
    loadDocs()
  }, [])

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setTitle(file.name.replace(/\.pdf$/i, ''))
    setStatusMsg('Extracting text from PDF...')

    const buffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: buffer }).promise
    let fullText = ''
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p)
      const content = await page.getTextContent()
      fullText += content.items.map((item) => item.str).join(' ') + '\n\n'
    }
    setRawText(fullText.trim())
    setStatusMsg(`Extracted ${pdf.numPages} pages. Click "Save & Vectorize" to train the AI.`)
  }

  const handleVectorize = async (e) => {
    e.preventDefault()
    if (!title.trim() || !rawText.trim()) return
    setProcessing(true)
    setStatusMsg('Generating Gemini embeddings...')

    try {
      const chunks = chunkText(rawText)
      const { data, error } = await supabase.functions.invoke('ai-tutor', {
        body: { action: 'ingest', title: title.trim(), chunks },
      })
      if (error || data?.error) throw new Error(data?.error || error?.message)

      setStatusMsg(`Success! Vectorized ${data.count} knowledge chunks into pgvector.`)
      setTitle('')
      setRawText('')
      loadDocs()
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`)
    } finally {
      setProcessing(false)
    }
  }

  const deleteChunk = async (id) => {
    await supabase.from('document_embeddings').delete().eq('id', id)
    setDocs((prev) => prev.filter((d) => d.id !== id))
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-teal-400" /> AI Knowledge Base Manager
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload PDF notes or paste syllabus summaries to train the S.S. Tutorials AI Doubt Solver.
        </p>
      </div>

      <form onSubmit={handleVectorize} className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-xs text-slate-300 mb-1.5">Document / Chapter Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., CA Foundation Law - Indian Contract Act Unit 1"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Or Extract from PDF</label>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer">
              <Upload className="w-4 h-4 text-teal-400" /> Choose PDF
              <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1.5">
            Notes Content ({rawText.length.toLocaleString()} characters)
          </label>
          <textarea
            rows={7}
            required
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste notes here or upload a PDF above..."
            className="w-full p-4 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs leading-relaxed focus:outline-none focus:border-teal-400"
          />
        </div>

        {statusMsg && <p className="text-xs text-teal-300">{statusMsg}</p>}

        <button
          type="submit"
          disabled={processing}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-sm disabled:opacity-50"
        >
          {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {processing ? 'Vectorizing...' : 'Save & Vectorize'}
        </button>
      </form>

      {/* Stored Chunks */}
      <div className="glass-card rounded-2xl p-6 space-y-3">
        <h2 className="font-bold text-white text-sm">
          Stored Knowledge Chunks ({docs.length})
        </h2>
        {docs.length === 0 ? (
          <p className="text-xs text-slate-400">No documents vectorized yet.</p>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {docs.map((d) => (
              <div
                key={d.id}
                className="p-3.5 rounded-xl bg-slate-900/60 border border-white/5 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white text-xs flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span className="truncate">{d.title}</span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{d.content}</p>
                </div>
                <button
                  onClick={() => deleteChunk(d.id)}
                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 shrink-0"
                  title="Delete chunk"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}