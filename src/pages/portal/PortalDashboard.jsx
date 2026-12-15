import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { Bell, BellOff, Calendar, Clock, FileText, CreditCard, Sparkles } from 'lucide-react'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function PortalDashboard() {
  const { user, profile } = useAuth()
  const [batches, setBatches] = useState([])
  const [timetable, setTimetable] = useState([])
  const [notifStatus, setNotifStatus] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  )
  const [notifMsg, setNotifMsg] = useState('')
  const [examDate, setExamDate] = useState(
    () => localStorage.getItem('ss_exam_date') || '2027-05-15'
  )

  useEffect(() => {
    if (!user) return
    const loadData = async () => {
      const { data: enrollData } = await supabase
        .from('batch_enrollments')
        .select('batch_id, batches(id, name, subject, schedule_text)')
        .eq('student_id', user.id)

      const enrolledBatches = (enrollData || []).map((e) => e.batches).filter(Boolean)
      setBatches(enrolledBatches)

      if (enrolledBatches.length > 0) {
        const batchIds = enrolledBatches.map((b) => b.id)
        const { data: slots } = await supabase
          .from('timetable_slots')
          .select('*, batches(name)')
          .in('batch_id', batchIds)
          .eq('is_cancelled', false)
          .order('day_of_week', { ascending: true })
          .order('start_time', { ascending: true })
        setTimetable(slots || [])
      }
    }
    loadData()
  }, [user])

  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(examDate) - new Date()) / (1000 * 60 * 60 * 24))
  )

  const handleExamDateChange = (val) => {
    setExamDate(val)
    localStorage.setItem('ss_exam_date', val)
  }

  const enableReminders = async () => {
    if (typeof Notification === 'undefined') {
      setNotifMsg('Your browser does not support push notifications.')
      return
    }
    const permission = await Notification.requestPermission()
    setNotifStatus(permission)
    if (permission === 'granted') {
      setNotifMsg('Class reminders enabled! You will be alerted before scheduled sessions.')
    } else {
      setNotifMsg('Permission blocked. Please allow notifications in browser settings.')
    }
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-400 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Welcome Back
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
            {profile?.full_name || 'Student'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {profile?.email} • Target: <strong className="text-slate-200">{profile?.target_exam || 'Commerce'}</strong>
          </p>
        </div>

        {/* Exam Countdown */}
        <div className="p-4 rounded-2xl bg-slate-900/70 border border-teal-400/20 min-w-[210px]">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Exam Countdown</span>
            <input
              type="date"
              value={examDate}
              onChange={(e) => handleExamDateChange(e.target.value)}
              className="bg-transparent text-teal-300 text-[11px] focus:outline-none cursor-pointer"
            />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {daysLeft} <span className="text-sm font-medium text-teal-400">days left</span>
          </div>
        </div>
      </div>

      {/* Push Notifications Card */}
      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0">
            {notifStatus === 'granted' ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="font-semibold text-white text-sm">Automated Class Reminders</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Receive alerts 3 hours, 2 hours, and 30 minutes before your scheduled batches.
            </p>
            {notifMsg && <p className="text-xs text-teal-300 mt-1">{notifMsg}</p>}
          </div>
        </div>
        <button
          onClick={enableReminders}
          disabled={notifStatus === 'granted'}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
            notifStatus === 'granted'
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 cursor-default'
              : 'bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 hover:opacity-90'
          }`}
        >
          {notifStatus === 'granted' ? 'Reminders Active' : 'Enable Class Reminders'}
        </button>
      </div>

      {/* Quick Access Cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Link
          to="/portal/materials"
          className="glass-card rounded-2xl p-5 hover:border-teal-400/50 transition flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-teal-500/15 text-teal-400 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white">Study Materials</h3>
            <p className="text-xs text-slate-400">Open secure watermarked class notes &amp; PDFs</p>
          </div>
        </Link>

        <Link
          to="/portal/fees"
          className="glass-card rounded-2xl p-5 hover:border-teal-400/50 transition flex items-center gap-4"
        >
          <div className="w-11 h-11 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white">Fees &amp; Receipts</h3>
            <p className="text-xs text-slate-400">View installments, pay via UPI QR or log cash</p>
          </div>
        </Link>
      </div>

      {/* Enrolled Batches & Weekly Timetable */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-teal-400" />
          <h2 className="font-bold text-white">Your Batches &amp; Timetable</h2>
        </div>

        {batches.length === 0 ? (
          <p className="text-sm text-slate-400">
            You haven&apos;t been assigned to a batch yet. Shakti Sir will enroll you shortly.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {batches.map((b) => (
              <div key={b.id} className="p-4 rounded-xl bg-slate-900/60 border border-white/5">
                <h3 className="font-semibold text-white">{b.name}</h3>
                <p className="text-xs text-teal-400 mt-0.5">{b.subject}</p>
                {b.schedule_text && (
                  <p className="text-xs text-slate-400 mt-2">{b.schedule_text}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {timetable.length > 0 && (
          <div className="pt-3 border-t border-white/10 space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Weekly Slots
            </p>
            {timetable.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white/5 text-sm"
              >
                <span className="font-medium text-white">
                  {DAYS[slot.day_of_week]} — {slot.batches?.name}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-teal-300">
                  <Clock className="w-3.5 h-3.5" />
                  {slot.start_time.slice(0, 5)} – {slot.end_time.slice(0, 5)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}