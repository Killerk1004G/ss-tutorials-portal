import { useEffect, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import { supabase } from '../../lib/supabase'
import { Sparkles, Upload, Trash2, CheckCircle2, BarChart3, AlertTriangle, Loader2 } from 'lucide-react'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

const PATTERNS = {
  ca_found_obj: { label: 'CA Foundation Objective (+1 / -0.25)', pos: 1, neg: 0.25 },
  cma_found_obj: { label: 'CMA Foundation Objective (+2 / 0)', pos: 2, neg: 0 },
  ca_found_desc: { label: 'CA Foundation Descriptive (Rubric Graded)', pos: 5, neg: 0 },
  ca_inter_hybrid: { label: 'CA Inter Hybrid (30% MCQ / 70% Desc)', pos: 2, neg: 0 },
  cma_inter_hybrid: { label: 'CMA Inter Hybrid (30% MCQ / 70% Desc)', pos: 2, neg: 0 },
}

export default function AdminPractice() {
  const [tab, setTab] = useState('builder') // 'builder' | 'analytics'
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('Business Laws')
  const [pattern, setPattern] = useState('ca_found_obj')
  const [duration, setDuration] = useState(30)
  const [count, setCount] = useState(5)
  const [sourceText, setSourceText] = useState('')
  const [generated, setGenerated] = useState([])
  const [loadingAi, setLoadingAi] = useState(false)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const [attempts, setAttempts] = useState([])

  useEffect(() => {
    if (tab === 'analytics') {
      supabase
        .from('student_attempts')
        .select('*, profiles(full_name, email), tests(title, subject)')
        .order('completed_at', { ascending: false })
        .then(({ data }) => setAttempts(data || []))
    }
  }, [tab])

  const handlePdf = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setMsg('Extracting text from PDF...')
    const buf = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise
    let text = ''
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p)
      const content = await page.getTextContent()
      text += content.items.map((i) => i.str).join(' ') + '\n'
    }
    setSourceText(text.trim())
    setMsg(`Extracted ${pdf.numPages} pages. Ready to generate questions.`)
  }

  const generateQuestions = async () => {
    if (!sourceText.trim()) return setMsg('Please paste notes or upload a PDF first.')
    setLoadingAi(true)
    setMsg('AI Examiner is generating questions...')
    try {
      const { data, error } = await supabase.functions.invoke('practice-ai', {
        body: { action: 'generate', sourceText, coursePattern: pattern, subject, count },
      })
      if (error || data?.error) throw new Error(data?.error || error?.message)
      setGenerated(data.questions || [])
      setMsg(`Generated ${data.questions?.length || 0} questions. Review below and click Publish.`)
    } catch (err) {
      setMsg(`Error: ${err.message}`)
    } finally {
      setLoadingAi(false)
    }
  }

  const publishTest = async () => {
    if (!title.trim() || generated.length === 0) return setMsg('Add a test title and generate questions first.')
    setSaving(true)
    try {
      const preset = PATTERNS[pattern]
      const { data: testRow, error: tErr } = await supabase
        .from('tests')
        .insert({
          title: title.trim(),
          course_pattern: pattern,
          subject,
          duration_minutes: Number(duration),
          positive_marks: preset.pos,
          negative_marks: preset.neg,
          is_published: true,
        })
        .select()
        .single()

      if (tErr) throw tErr

      const rows = generated.map((q) => ({
        test_id: testRow.id,
        question_type: q.question_type || 'mcq',
        question_text: q.question_text,
        options: q.options || null,
        correct_answer: q.correct_answer,
        rubric_keywords: q.rubric_keywords || [],
        explanation: q.explanation || '',
        marks: q.marks || preset.pos,
      }))

      const { error: qErr } = await supabase.from('questions').insert(rows)
      if (qErr) throw qErr

      setMsg('Test published! Students can now attempt it in the Practice Ground.')
      setTitle('')
      setSourceText('')
      setGenerated([])
    } catch (err) {
      setMsg(`Publish error: ${err.message}`)
    } finally {
      setSaving(false)
    }
  }

  const markReviewed = async (id) => {
    await supabase.from('student_attempts').update({ needs_teacher_review: false }).eq('id', id)
    setAttempts((prev) => prev.map((a) => (a.id === id ? { ...a, needs_teacher_review: false } : a)))
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Adaptive Practice Studio</h1>
          <p className="text-sm text-slate-400">Generate CA/CMA pattern tests from notes &amp; track student performance.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('builder')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${tab === 'builder' ? 'bg-teal-400 text-slate-950' : 'bg-white/10 text-slate-200'}`}
          >
            AI Test Builder
          </button>
          <button
            onClick={() => setTab('analytics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${tab === 'analytics' ? 'bg-teal-400 text-slate-950' : 'bg-white/10 text-slate-200'}`}
          >
            <BarChart3 className="w-4 h-4" /> Analytics &amp; Reviews
          </button>
        </div>
      </div>

      {tab === 'builder' ? (
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Test Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Contract Act Mock #1"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Exam Ruleset</label>
                <select
                  value={pattern}
                  onChange={(e) => setPattern(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm"
                >
                  {Object.entries(PATTERNS).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Mins</label>
                  <input
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Qs</label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-xs text-slate-300">Source Notes / PYQ / RTP Text</label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs text-white cursor-pointer hover:bg-white/15">
                <Upload className="w-3.5 h-3.5 text-teal-400" /> Extract from PDF
                <input type="file" accept="application/pdf" onChange={handlePdf} className="hidden" />
              </label>
            </div>

            <textarea
              rows={5}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste Shakti Sir's notes or upload a PDF above..."
              className="w-full p-3.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
            />

            {msg && <p className="text-xs text-teal-300">{msg}</p>}

            <div className="flex flex-wrap gap-3">
              <button
                onClick={generateQuestions}
                disabled={loadingAi}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-sm disabled:opacity-50"
              >
                {loadingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {loadingAi ? 'Generating...' : 'Generate Questions with AI'}
              </button>

              {generated.length > 0 && (
                <button
                  onClick={publishTest}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" /> {saving ? 'Publishing...' : `Publish Test (${generated.length} Qs)`}
                </button>
              )}
            </div>
          </div>

          {/* Generated Preview */}
          {generated.length > 0 && (
            <div className="space-y-3">
              {generated.map((q, idx) => (
                <div key={idx} className="glass-card rounded-2xl p-5 space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-semibold text-white text-sm">
                      Q{idx + 1}. [{q.question_type?.toUpperCase()} • {q.marks}m] {q.question_text}
                    </p>
                    <button
                      onClick={() => setGenerated((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-400 hover:bg-rose-500/15 p-1.5 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {q.options && (
                    <ul className="grid sm:grid-cols-2 gap-1.5 text-xs text-slate-300">
                      {q.options.map((opt, i) => (
                        <li key={i} className={`px-3 py-1.5 rounded-lg ${opt === q.correct_answer ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5'}`}>
                          {opt}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="text-xs text-teal-300">Answer: {q.correct_answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-white">Student Attempts &amp; Review Queue</h2>
          {attempts.length === 0 ? (
            <p className="text-sm text-slate-400">No student attempts recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {attempts.map((a) => (
                <div key={a.id} className="p-4 rounded-xl bg-slate-900/60 border border-white/5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-white text-sm">
                      {a.profiles?.full_name || a.profiles?.email} — <span className="text-teal-300">{a.tests?.title}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Score: <strong className="text-white">{a.score} / {a.max_score}</strong> • {new Date(a.completed_at).toLocaleString('en-IN')}
                    </p>
                  </div>
                  {a.needs_teacher_review ? (
                    <button
                      onClick={() => markReviewed(a.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-bold hover:bg-amber-500/30"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" /> Flagged (Mark Reviewed)
                    </button>
                  ) : (
                    <span className="text-xs text-emerald-400 font-semibold">Graded</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}