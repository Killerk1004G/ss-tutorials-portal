import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { Clock, Play, CheckCircle2, Camera, Loader2, Award, RotateCcw } from 'lucide-react'

export default function PortalPractice() {
  const { user } = useAuth()
  const [tests, setTests] = useState([])
  const [attempts, setAttempts] = useState([])
  const [activeTest, setActiveTest] = useState(null)
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [photos, setPhotos] = useState({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const loadData = async () => {
    const [{ data: tData }, { data: aData }] = await Promise.all([
      supabase.from('tests').select('*').eq('is_published', true).order('created_at', { ascending: false }),
      supabase.from('student_attempts').select('*, tests(title)').eq('student_id', user.id).order('completed_at', { ascending: false }),
    ])
    setTests(tData || [])
    setAttempts(aData || [])
  }

  useEffect(() => {
    if (user) loadData()
  }, [user])

  // Countdown timer
  useEffect(() => {
    if (!activeTest || result || timeLeft <= 0) return
    const timer = setInterval(() => setTimeLeft((t) => Math.max(0, t - 1)), 1000)
    return () => clearInterval(timer)
  }, [activeTest, result, timeLeft])

  const startTest = async (test) => {
    const { data } = await supabase.from('questions').select('*').eq('test_id', test.id)
    setQuestions(data || [])
    setActiveTest(test)
    setAnswers({})
    setPhotos({})
    setResult(null)
    setTimeLeft((test.duration_minutes || 30) * 60)
  }

  const handlePhotoUpload = (qId, file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const base64 = reader.result.split(',')[1]
      setPhotos((prev) => ({ ...prev, [qId]: { base64, mimeType: file.type, name: file.name } }))
    }
    reader.readAsDataURL(file)
  }

  const submitTest = async () => {
    setSubmitting(true)
    let totalScore = 0
    let maxScore = 0
    let needsReview = false
    const breakdown = []

    for (const q of questions) {
      const qMarks = Number(q.marks || activeTest.positive_marks || 1)
      maxScore += qMarks

      if (q.question_type === 'mcq') {
        const picked = answers[q.id]
        let earned = 0
        if (picked === q.correct_answer) earned = qMarks
        else if (picked) earned = -Number(activeTest.negative_marks || 0)

        totalScore += earned
        breakdown.push({
          question: q.question_text,
          picked: picked || 'Unanswered',
          correct: q.correct_answer,
          earned,
          max: qMarks,
          feedback: q.explanation,
        })
      } else {
        const typed = answers[q.id] || ''
        const photo = photos[q.id]
        if (!typed && !photo) {
          breakdown.push({ question: q.question_text, earned: 0, max: qMarks, feedback: 'Unanswered.' })
          continue
        }

        const { data } = await supabase.functions.invoke('practice-ai', {
          body: {
            action: 'grade_descriptive',
            questionText: q.question_text,
            modelAnswer: q.correct_answer,
            rubricKeywords: q.rubric_keywords,
            maxMarks: qMarks,
            studentText: typed,
            imageBase64: photo?.base64,
            mimeType: photo?.mimeType,
          },
        })

        const earned = Number(data?.awarded_marks || 0)
        if (data?.illegible) needsReview = true
        totalScore += earned
        breakdown.push({
          question: q.question_text,
          earned,
          max: qMarks,
          feedback: data?.feedback || 'Graded by AI Examiner.',
        })
      }
    }

    await supabase.from('student_attempts').insert({
      student_id: user.id,
      test_id: activeTest.id,
      score: Number(totalScore.toFixed(2)),
      max_score: maxScore,
      answers: breakdown,
      needs_teacher_review: needsReview,
    })

    setResult({ totalScore: Number(totalScore.toFixed(2)), maxScore, needsReview, breakdown })
    setSubmitting(false)
    loadData()
  }

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (activeTest && !result) {
    return (
      <div className="space-y-6">
        <div className="glass-card rounded-2xl p-5 flex items-center justify-between sticky top-20 z-20">
          <div>
            <h2 className="font-bold text-white">{activeTest.title}</h2>
            <p className="text-xs text-slate-400">
              +{activeTest.positive_marks} / -{activeTest.negative_marks} marking
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-300 font-bold text-sm">
              <Clock className="w-4 h-4" /> {formatTime(timeLeft)}
            </span>
            <button
              onClick={submitTest}
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-xs flex items-center gap-1.5"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              {submitting ? 'Grading...' : 'Submit Test'}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {questions.map((q, idx) => (
            <div key={q.id} className="glass-card rounded-2xl p-6 space-y-3">
              <p className="font-semibold text-white text-sm">
                Q{idx + 1}. {q.question_text}{' '}
                <span className="text-xs text-teal-400">({q.marks} marks)</span>
              </p>

              {q.question_type === 'mcq' && q.options ? (
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => setAnswers({ ...answers, [q.id]: opt })}
                      className={`text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition ${
                        answers[q.id] === opt
                          ? 'bg-teal-500/20 border-teal-400 text-teal-200 font-semibold'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    rows={4}
                    value={answers[q.id] || ''}
                    onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                    placeholder="Write your Provision, Analysis, and Conclusion here..."
                    className="w-full p-3.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
                  />
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-teal-300 cursor-pointer">
                    <Camera className="w-4 h-4" />
                    {photos[q.id]?.name ? `Attached: ${photos[q.id].name}` : 'Or Upload Handwritten Answer Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload(q.id, e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (result) {
    return (
      <div className="space-y-6">
        <div className="glass-card rounded-3xl p-8 text-center space-y-3">
          <Award className="w-12 h-12 text-teal-400 mx-auto" />
          <h2 className="text-2xl font-bold text-white">Test Completed!</h2>
          <p className="text-4xl font-extrabold text-teal-300">
            {result.totalScore} <span className="text-lg text-slate-400">/ {result.maxScore}</span>
          </p>
          {result.needsReview && (
            <p className="text-xs text-amber-300">
              One or more handwritten pages were flagged for Shakti Sir&apos;s manual review.
            </p>
          )}
          <button
            onClick={() => { setActiveTest(null); setResult(null) }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold hover:bg-white/20"
          >
            <RotateCcw className="w-4 h-4" /> Back to Practice Ground
          </button>
        </div>

        <div className="space-y-3">
          {result.breakdown.map((b, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 space-y-1.5 text-xs">
              <div className="flex justify-between font-bold text-white text-sm">
                <span>Q{i + 1}. {b.question}</span>
                <span className={b.earned > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                  {b.earned} / {b.max}
                </span>
              </div>
              {b.correct && <p className="text-emerald-300">Correct Answer: {b.correct}</p>}
              {b.feedback && <p className="text-slate-300">Examiner Note: {b.feedback}</p>}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-white">Adaptive CA / CMA Practice Ground</h1>
        <p className="text-sm text-slate-400 mt-1">
          Attempt timed mock tests with official negative marking and AI descriptive rubric checking.
        </p>
      </div>

      {tests.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-slate-400 text-sm">
          No practice tests published yet. Check back soon!
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {tests.map((t) => (
            <div key={t.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4">
              <div>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-300 uppercase">
                  {t.subject}
                </span>
                <h3 className="font-bold text-white text-lg mt-2">{t.title}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  {t.duration_minutes} mins • +{t.positive_marks} / -{t.negative_marks} marking
                </p>
              </div>
              <button
                onClick={() => startTest(t)}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" /> Start Practice Test
              </button>
            </div>
          ))}
        </div>
      )}

      {attempts.length > 0 && (
        <div className="glass-card rounded-2xl p-6 space-y-3">
          <h2 className="font-bold text-white text-sm">Your Recent Performance</h2>
          <div className="space-y-2">
            {attempts.map((a) => (
              <div key={a.id} className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-900/60 text-xs">
                <span className="text-white font-medium">{a.tests?.title}</span>
                <span className="text-teal-300 font-bold">{a.score} / {a.max_score}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}