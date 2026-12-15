import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Phone,
  BookOpen,
  Calculator,
  Scale,
  GraduationCap,
  CheckCircle2,
  Sparkles,
  Send,
} from 'lucide-react'

const courseCards = [
  {
    title: 'CA Foundation & Inter',
    slug: 'ca',
    icon: Calculator,
    desc: 'Structured ICAI syllabus coverage with negative-marking MCQ drills and case-law writing practice.',
    tag: 'ICAI New Scheme',
  },
  {
    title: 'CMA Foundation & Inter',
    slug: 'cma',
    icon: Scale,
    desc: 'Complete ICMAI preparation covering 2-mark objective banks, cost accounting, and 30/70 Inter mocks.',
    tag: 'ICMAI Pattern',
  },
  {
    title: 'Class 11–12 Commerce',
    slug: 'class-11-12',
    icon: BookOpen,
    desc: 'Concept-first Accounts, Economics & Business Studies for CHSE, ISC, and CBSE board toppers.',
    tag: 'CHSE / ISC / CBSE',
  },
  {
    title: 'B.Com & CS Foundation',
    slug: 'bcom',
    icon: GraduationCap,
    desc: 'University honours clarity and Company Secretary fundamentals with weekly progress tests.',
    tag: 'Degree + Pro',
  },
]

const sampleQuiz = [
  {
    q: 'Under the Indian Contract Act, 1872, an agreement enforceable by law is a:',
    options: ['Offer', 'Contract', 'Promise', 'Consideration'],
    answer: 1,
  },
  {
    q: 'Which accounting principle assumes a business will continue to operate indefinitely?',
    options: ['Matching Concept', 'Dual Aspect', 'Going Concern', 'Conservatism'],
    answer: 2,
  },
  {
    q: 'In CA Foundation Paper 3 & 4 (Objective), what is the negative marking per wrong answer?',
    options: ['0.25 marks', '0.50 marks', '1.00 mark', 'No negative marking'],
    answer: 0,
  },
]

export default function Home() {
  const [selected, setSelected] = useState({})
  const [form, setForm] = useState({ name: '', phone: '', course: 'CA Foundation' })

  const handleInquiry = (e) => {
    e.preventDefault()
    const msg = `Hello Shakti Sir, my name is ${form.name} (${form.phone}). I want to book a free demo class for ${form.course}.`
    window.open(`https://wa.me/917873071975?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <div className="relative">
      {/* Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-teal-500/15 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl" />
      </div>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-card text-xs font-medium text-teal-300">
              <Sparkles className="w-3.5 h-3.5" />
              Rourkela&apos;s Trusted Commerce &amp; Professional Tuition
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Learn with{' '}
              <span className="bg-gradient-to-r from-teal-300 via-sky-400 to-indigo-400 bg-clip-text text-transparent">
                Mr. Shakti Kumar Sah
              </span>
            </h1>

            <p className="text-slate-300 text-lg leading-relaxed max-w-xl">
              Mentoring 300+ students for Class 11–12 &amp; CA / CMA / CS exams. Concept-first teaching, weekly tests, AI-powered practice ground, and personal mentorship.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="#demo-form"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold hover:opacity-90 transition shadow-lg shadow-teal-500/20"
              >
                Book a Free Demo <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="tel:+917873071975"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl glass-card text-white font-semibold hover:bg-white/10 transition"
              >
                <Phone className="w-4 h-4 text-teal-400" /> +91 78730 71975
              </a>
            </div>

            {/* Quick Course Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-3 text-xs">
              <span className="text-slate-400 mr-1">Browse courses:</span>
              {['CHSE', 'ISC / CBSE', 'CA', 'CMA', 'B.Com', 'CS'].map((pill) => (
                <Link
                  key={pill}
                  to="/courses"
                  className="px-3 py-1 rounded-full glass-card text-slate-200 hover:border-teal-400/50 transition"
                >
                  {pill}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Highlight Card */}
          <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-teal-400 font-semibold">
                Why Students Choose S.S. Tutorials
              </span>
              <span className="px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-300 text-xs font-medium">
                Basanti Colony, RKL
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { stat: '300+', label: 'Students Mentored' },
                { stat: 'Weekly', label: 'Pattern-Based Tests' },
                { stat: 'AI Tutor', label: '24/7 Doubt Solver' },
                { stat: '1-on-1', label: 'Personal Mentorship' },
              ].map((item) => (
                <div key={item.label} className="p-4 rounded-2xl bg-slate-900/70 border border-white/5">
                  <div className="text-2xl font-bold text-white">{item.stat}</div>
                  <div className="text-xs text-slate-400 mt-1">{item.label}</div>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-500/10 to-indigo-500/10 border border-teal-400/20 text-sm text-slate-300">
              <strong className="text-white">New:</strong> Adaptive CA &amp; CMA Practice Ground with automatic negative marking, descriptive rubric checks, and instant analytics inside the Student Portal.
            </div>
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-white">Courses Designed for Top Ranks</h2>
          <p className="text-slate-400 mt-2">
            Structured batches tailored to board and professional institute exam patterns.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {courseCards.map((course) => {
            const Icon = course.icon
            return (
              <Link
                key={course.slug}
                to={`/courses/${course.slug}`}
                className="glass-card rounded-2xl p-6 flex flex-col justify-between hover:border-teal-400/50 transition group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-teal-500/15 flex items-center justify-center text-teal-400">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 text-slate-300">
                      {course.tag}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg text-white group-hover:text-teal-300 transition">
                    {course.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">{course.desc}</p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-teal-400">
                  Explore Syllabus <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Interactive Mini-Quiz Hook */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="glass-card rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <span className="text-xs uppercase tracking-wider text-teal-400 font-semibold">
                Try Our Practice Ground
              </span>
              <h2 className="text-2xl font-bold text-white mt-1">Quick 3-Question Commerce Challenge</h2>
            </div>
            <Link to="/login" className="text-sm text-teal-400 hover:underline">
              Unlock Full CA/CMA Mock Tests →
            </Link>
          </div>

          <div className="space-y-6">
            {sampleQuiz.map((item, qIdx) => (
              <div key={qIdx} className="p-5 rounded-2xl bg-slate-900/60 border border-white/5">
                <p className="font-medium text-white mb-3">
                  {qIdx + 1}. {item.q}
                </p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {item.options.map((opt, oIdx) => {
                    const picked = selected[qIdx]
                    const isPicked = picked === oIdx
                    const isCorrect = oIdx === item.answer
                    let style = 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    if (picked !== undefined) {
                      if (isCorrect) style = 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      else if (isPicked) style = 'bg-rose-500/20 border-rose-400 text-rose-200'
                    }
                    return (
                      <button
                        key={oIdx}
                        onClick={() => setSelected({ ...selected, [qIdx]: oIdx })}
                        className={`text-left px-4 py-2.5 rounded-xl border text-sm transition flex items-center justify-between ${style}`}
                      >
                        <span>{opt}</span>
                        {picked !== undefined && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Book Demo Form + Map */}
      <section id="demo-form" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-8">
          <form onSubmit={handleInquiry} className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-white">Book Your Free Demo Class</h2>
              <p className="text-sm text-slate-400 mt-1">
                Submit your details and connect directly with Shakti Sir on WhatsApp.
              </p>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Student Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Enter your full name"
                className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm focus:outline-none focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Phone / WhatsApp Number</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm focus:outline-none focus:border-teal-400"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Target Course</label>
              <select
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm focus:outline-none focus:border-teal-400"
              >
                <option>CA Foundation</option>
                <option>CA Intermediate</option>
                <option>CMA Foundation</option>
                <option>CMA Intermediate</option>
                <option>Class 11–12 Commerce (CHSE / ISC / CBSE)</option>
                <option>B.Com / CS</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition"
            >
              <Send className="w-4 h-4" /> Send Inquiry on WhatsApp
            </button>
          </form>

          {/* Map */}
          <div className="glass-card rounded-3xl overflow-hidden min-h-[360px]">
            <iframe
              title="S.S. Tutorials Location"
              src="https://www.google.com/maps?q=Basanti%20Colony%20Rourkela%20Odisha&output=embed"
              className="w-full h-full min-h-[360px] border-0 opacity-90"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </div>
  )
}