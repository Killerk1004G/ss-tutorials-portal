import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { Upload, Trash2, FileText } from 'lucide-react'

export default function AdminMaterials() {
  const { user } = useAuth()
  const [materials, setMaterials] = useState([])
  const [batches, setBatches] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [batchId, setBatchId] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [msg, setMsg] = useState('')

  const loadData = async () => {
    const [{ data: m }, { data: b }] = await Promise.all([
      supabase.from('materials').select('*, batches(name)').order('created_at', { ascending: false }),
      supabase.from('batches').select('id, name'),
    ])
    setMaterials(m || [])
    setBatches(b || [])
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file || !title.trim()) return
    setUploading(true)
    setMsg('')

    try {
      const filePath = `${Date.now()}_${file.name.replace(/\s+/g, '_')}`
      const { error: upErr } = await supabase.storage.from('materials').upload(filePath, file)
      if (upErr) throw upErr

      const { error: dbErr } = await supabase.from('materials').insert({
        title: title.trim(),
        description: description.trim(),
        batch_id: batchId || null,
        file_path: filePath,
        uploaded_by: user.id,
      })
      if (dbErr) throw dbErr

      setTitle('')
      setDescription('')
      setBatchId('')
      setFile(null)
      setMsg('Study material uploaded securely!')
      loadData()
    } catch (err) {
      setMsg(`Upload failed: ${err.message}`)
    } finally {
      setUploading(false)
    }
  }

  const deleteMaterial = async (m) => {
    await supabase.storage.from('materials').remove([m.file_path])
    await supabase.from('materials').delete().eq('id', m.id)
    loadData()
  }

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-white">Study Materials Manager</h1>
        <p className="text-sm text-slate-400">Upload watermarked PDFs targeted to specific batches or all students.</p>
      </div>

      <form onSubmit={handleUpload} className="glass-card rounded-2xl p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Document Title (e.g., Partnership Accounts Ch. 1)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          />
          <select
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          >
            <option value="">All Students (Institute-Wide)</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        <input
          type="text"
          placeholder="Short description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
        />

        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white cursor-pointer">
            <Upload className="w-4 h-4 text-teal-400" />
            {file ? file.name : 'Choose PDF File'}
            <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} className="hidden" />
          </label>

          <button
            type="submit"
            disabled={uploading || !file}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-xs disabled:opacity-50"
          >
            {uploading ? 'Uploading...' : 'Publish Material'}
          </button>
        </div>

        {msg && <p className="text-xs text-teal-300">{msg}</p>}
      </form>

      <div className="space-y-2">
        {materials.map((m) => (
          <div key={m.id} className="glass-card rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-teal-400 shrink-0" />
              <div>
                <p className="font-semibold text-white text-sm">{m.title}</p>
                <p className="text-xs text-slate-400">{m.batches?.name || 'All Students'}</p>
              </div>
            </div>
            <button onClick={() => deleteMaterial(m)} className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}