import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Plus, Trash2, Clock } from 'lucide-react'

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export default function AdminBatches() {
  const [batches, setBatches] = useState([])
  const [slots, setSlots] = useState([])
  const [form, setForm] = useState({ name: '', subject: '', schedule_text: '' })
  const [slotForm, setSlotForm] = useState({ batch_id: '', day_of_week: 1, start_time: '16:00', end_time: '18:00' })

  const loadData = async () => {
    const [{ data: b }, { data: s }] = await Promise.all([
      supabase.from('batches').select('*').order('created_at', { ascending: false }),
      supabase.from('timetable_slots').select('*, batches(name)').order('day_of_week'),
    ])
    setBatches(b || [])
    setSlots(s || [])
  }

  useEffect(() => {
    loadData()
  }, [])

  const createBatch = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    await supabase.from('batches').insert(form)
    setForm({ name: '', subject: '', schedule_text: '' })
    loadData()
  }

  const addSlot = async (e) => {
    e.preventDefault()
    if (!slotForm.batch_id) return
    await supabase.from('timetable_slots').insert({
      ...slotForm,
      day_of_week: Number(slotForm.day_of_week),
    })
    loadData()
  }

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-white">Batches &amp; Weekly Timetable</h1>
        <p className="text-sm text-slate-400">Create coaching batches and configure recurring class slots.</p>
      </div>

      {/* Create Batch */}
      <form onSubmit={createBatch} className="glass-card rounded-2xl p-6 grid sm:grid-cols-4 gap-3">
        <input
          type="text"
          required
          placeholder="Batch Name (e.g., CA Found Dec)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
        />
        <input
          type="text"
          placeholder="Subject (e.g., Accounts & Law)"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
        />
        <input
          type="text"
          placeholder="Schedule Note (Mon-Sat 4 PM)"
          value={form.schedule_text}
          onChange={(e) => setForm({ ...form, schedule_text: e.target.value })}
          className="px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
        />
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Create Batch
        </button>
      </form>

      {/* Batch List */}
      <div className="grid sm:grid-cols-2 gap-4">
        {batches.map((b) => (
          <div key={b.id} className="glass-card rounded-2xl p-5 flex items-start justify-between">
            <div>
              <h3 className="font-bold text-white">{b.name}</h3>
              <p className="text-xs text-teal-400 mt-0.5">{b.subject}</p>
              <p className="text-xs text-slate-400 mt-1">{b.schedule_text}</p>
            </div>
            <button
              onClick={async () => {
                await supabase.from('batches').delete().eq('id', b.id)
                loadData()
              }}
              className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Add Timetable Slot */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-bold text-white text-sm">Recurring Weekly Slots</h2>
        <form onSubmit={addSlot} className="grid sm:grid-cols-5 gap-3">
          <select
            required
            value={slotForm.batch_id}
            onChange={(e) => setSlotForm({ ...slotForm, batch_id: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          >
            <option value="">Select Batch</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <select
            value={slotForm.day_of_week}
            onChange={(e) => setSlotForm({ ...slotForm, day_of_week: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          >
            {DAYS.map((d, i) => (
              <option key={d} value={i}>{d}</option>
            ))}
          </select>
          <input
            type="time"
            value={slotForm.start_time}
            onChange={(e) => setSlotForm({ ...slotForm, start_time: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          />
          <input
            type="time"
            value={slotForm.end_time}
            onChange={(e) => setSlotForm({ ...slotForm, end_time: e.target.value })}
            className="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-teal-500/20 text-teal-300 font-bold text-xs hover:bg-teal-500/30">
            Add Slot
          </button>
        </form>

        <div className="space-y-2">
          {slots.map((s) => (
            <div key={s.id} className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-900/60 text-xs">
              <span className="text-white font-medium">
                {DAYS[s.day_of_week]} — {s.batches?.name}
              </span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-teal-300">
                  <Clock className="w-3.5 h-3.5" /> {s.start_time.slice(0, 5)} – {s.end_time.slice(0, 5)}
                </span>
                <button
                  onClick={async () => {
                    await supabase.from('timetable_slots').delete().eq('id', s.id)
                    loadData()
                  }}
                  className="text-rose-400 hover:text-rose-300"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}