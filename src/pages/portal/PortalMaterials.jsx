import { useEffect, useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { FileText, ShieldAlert, X, ChevronLeft, ChevronRight, Eye } from 'lucide-react'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

export default function PortalMaterials() {
  const { profile } = useAuth()
  const [materials, setMaterials] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeDoc, setActiveDoc] = useState(null)
  const [pdfDoc, setPdfDoc] = useState(null)
  const [pageNum, setPageNum] = useState(1)
  const [numPages, setNumPages] = useState(0)
  const [isBlurred, setIsBlurred] = useState(false)
  const [viewerError, setViewerError] = useState('')
  const [watermarkPos, setWatermarkPos] = useState({ top: '18%', left: '16%' })
  const canvasRef = useRef(null)

  useEffect(() => {
    const loadMaterials = async () => {
      const { data } = await supabase
        .from('materials')
        .select('*, batches(name)')
        .order('created_at', { ascending: false })
      setMaterials(data || [])
      setLoading(false)
    }
    loadMaterials()
  }, [])

  // Blur-on-focus-loss & tab switch protection
  useEffect(() => {
    if (!activeDoc) return

    const hideContent = () => setIsBlurred(true)
    const handleVisibility = () => {
      if (document.hidden) setIsBlurred(true)
    }
    const blockContext = (e) => e.preventDefault()

    window.addEventListener('blur', hideContent)
    document.addEventListener('visibilitychange', handleVisibility)
    document.addEventListener('contextmenu', blockContext)

    return () => {
      window.removeEventListener('blur', hideContent)
      document.removeEventListener('visibilitychange', handleVisibility)
      document.removeEventListener('contextmenu', blockContext)
    }
  }, [activeDoc])

  // Drifting watermark: shifts smoothly to a new position every 10 seconds
  useEffect(() => {
    if (!activeDoc) return

    const moveWatermark = () => {
      const top = Math.floor(Math.random() * 70) + 12 // 12% to 82%
      const left = Math.floor(Math.random() * 55) + 10 // 10% to 65%
      setWatermarkPos({ top: `${top}%`, left: `${left}%` })
    }

    const interval = setInterval(moveWatermark, 10000)
    return () => clearInterval(interval)
  }, [activeDoc])

  // Render current PDF page onto HTML5 Canvas
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return
    let cancelled = false

    const renderPage = async () => {
      const page = await pdfDoc.getPage(pageNum)
      const viewport = page.getViewport({ scale: 1.4 })
      const canvas = canvasRef.current
      if (!canvas || cancelled) return
      const ctx = canvas.getContext('2d')
      canvas.height = viewport.height
      canvas.width = viewport.width
      await page.render({ canvasContext: ctx, viewport }).promise
    }
    renderPage()

    return () => {
      cancelled = true
    }
  }, [pdfDoc, pageNum])

  const openSecurePdf = async (material) => {
    setActiveDoc(material)
    setViewerError('')
    setPdfDoc(null)
    setPageNum(1)
    setIsBlurred(false)

    try {
      const { data, error } = await supabase.storage
        .from('materials')
        .download(material.file_path)

      if (error) throw error
      const arrayBuffer = await data.arrayBuffer()
      const loadedPdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      setPdfDoc(loadedPdf)
      setNumPages(loadedPdf.numPages)
    } catch (err) {
      setViewerError(err.message || 'Unable to load this secure PDF.')
    }
  }

  const watermarkText = `${profile?.email || ''} • ${profile?.phone || 'S.S. Tutorials'} • ${new Date().toLocaleDateString('en-IN')}`

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-white">Secure Study Materials</h1>
        <p className="text-sm text-slate-400 mt-1">
          Notes assigned to your batch and institute-wide resources. All documents are dynamically watermarked for your account.
        </p>
      </div>

      {loading ? (
        <div className="text-slate-400 text-sm">Loading materials...</div>
      ) : materials.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-slate-400 text-sm">
          No study materials have been uploaded for your batch yet.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {materials.map((m) => (
            <div
              key={m.id}
              className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-400 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white">{m.title}</h3>
                  <p className="text-xs text-slate-400 mt-1">{m.description || 'Class Study Material'}</p>
                  <span className="inline-block mt-2 text-[11px] px-2.5 py-0.5 rounded-full bg-white/5 text-teal-300">
                    {m.batches?.name || 'All Students'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => openSecurePdf(m)}
                className="w-full py-2.5 rounded-xl bg-teal-500/15 border border-teal-400/30 text-teal-300 text-xs font-semibold hover:bg-teal-500/25 transition flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" /> Open Secure Viewer
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Secure Canvas Modal */}
      {activeDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col">
          {/* Top Bar */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-slate-900/90">
            <div>
              <h2 className="font-bold text-white text-sm sm:text-base">{activeDoc.title}</h2>
              <p className="text-[11px] text-slate-400">
                Protected View • Downloading &amp; Right-Click Disabled
              </p>
            </div>
            <div className="flex items-center gap-3">
              {numPages > 0 && (
                <div className="flex items-center gap-2 text-xs text-slate-200">
                  <button
                    disabled={pageNum <= 1}
                    onClick={() => setPageNum((p) => p - 1)}
                    className="p-1.5 rounded-lg bg-white/10 disabled:opacity-30"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span>
                    Page {pageNum} / {numPages}
                  </span>
                  <button
                    disabled={pageNum >= numPages}
                    onClick={() => setPageNum((p) => p + 1)}
                    className="p-1.5 rounded-lg bg-white/10 disabled:opacity-30"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
              <button
                onClick={() => setActiveDoc(null)}
                className="p-2 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Canvas Container */}
          <div className="relative flex-1 overflow-auto flex items-start justify-center p-4 sm:p-8 select-none">
            {viewerError ? (
              <div className="glass-card rounded-2xl p-6 text-rose-300 text-sm max-w-md text-center">
                {viewerError}
              </div>
            ) : !pdfDoc ? (
              <div className="text-slate-400 text-sm mt-12">Decrypting and rendering PDF...</div>
            ) : (
              <div className={`relative inline-block overflow-hidden rounded-lg shadow-2xl ${isBlurred ? 'secure-blur' : ''}`}>
                <canvas ref={canvasRef} className="max-w-full h-auto block" />

                {/* Single Drifting Watermark Badge */}
                <div
                  style={{ top: watermarkPos.top, left: watermarkPos.left }}
                  className="pointer-events-none absolute transition-all duration-1000 ease-in-out select-none"
                >
                  <span className="inline-block px-3 py-1 rounded-md bg-slate-900/10 text-slate-900/35 font-semibold text-xs sm:text-sm whitespace-nowrap backdrop-blur-[1px]">
                    {watermarkText}
                  </span>
                </div>
              </div>
            )}

            {/* Blur Overlay when tab/window loses focus */}
            {isBlurred && (
              <div
                onClick={() => setIsBlurred(false)}
                className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center gap-3 cursor-pointer p-6 text-center"
              >
                <ShieldAlert className="w-12 h-12 text-amber-400" />
                <p className="text-lg font-bold text-white">Content hidden for security</p>
                <p className="text-sm text-slate-300">Click anywhere to resume reading.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}