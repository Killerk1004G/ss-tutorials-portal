import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Plus, Check, X, Download, MessageCircle, IndianRupee } from 'lucide-react'

// Prevents Excel/Sheets CSV formula injection
const safeCsvCell = (val) => {
  const str = String(val ?? '').replace(/"/g, '""')
  const sanitized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str
  return `"${sanitized}"`
}

export default function AdminFees() {
  const [students, setStudents] = useState([])
  const [dues, setDues] = useState([])
  const [pendingCash, setPendingCash] = useState([])
  const [form, setForm] = useState({
    student_id: '',
    installment_name: '',
    amount: '',
    discount: '0',
    due_date: new Date().toISOString().slice(0, 10),
  })
  const [msg, setMsg] = useState('')

  const loadFees = async () => {
    const [{ data: s }, { data: d }, { data: p }] = await Promise.all([
      supabase.from('profiles').select('id, full_name, email, phone').eq('role', 'student').order('full_name'),
      supabase.from('student_dues').select('*, profiles(full_name, email, phone)').order('due_date', { ascending: false }),
      supabase.from('payments').select('*, profiles(full_name, email), student_dues(installment_name)').eq('status', 'pending').order('paid_at', { ascending: false }),
    ])
    setStudents(s || [])
    setDues(d || [])
    setPendingCash(p || [])
  }

  useEffect(() => {
    loadFees()
  }, [])

  const assignDue = async (e) => {
    e.preventDefault()
    if (!form.student_id || !form.installment_name || !form.amount) return
    const { error } = await supabase.from('student_dues').insert({
      student_id: form.student_id,
      installment_name: form.installment_name.trim(),
      amount: Number(form.amount),
      discount: Number(form.discount || 0),
      due_date: form.due_date,
      status: 'due',
    })
    if (!error) {
      setForm({ ...form, installment_name: '', amount: '', discount: '0' })
      setMsg('Fee installment assigned!')
      loadFees()
    }
  }

  const handleCashDecision = async (payment, approve) => {
    await supabase
      .from('payments')
      .update({ status: approve ? 'approved' : 'rejected' })
      .eq('id', payment.id)

    if (payment.due_id) {
      await supabase
        .from('student_dues')
        .update({ status: approve ? 'paid' : 'due' })
        .eq('id', payment.due_id)
    }
    loadFees()
  }

  const markDuePaid = async (due) => {
    const net = Math.max(0, Number(due.amount) - Number(due.discount || 0) + Number(due.late_fee || 0))
    await supabase.from('payments').insert({
      student_id: due.student_id,
      due_id: due.id,
      amount: net,
      mode: 'cash',
      notes: 'Marked paid by Admin',
      status: 'approved',
    })
    await supabase.from('student_dues').update({ status: 'paid' }).eq('id', due.id)
    loadFees()
  }

  const exportCsv = () => {
    const headers = ['Student Name', 'Email', 'Phone', 'Installment', 'Amount', 'Discount', 'Late Fee', 'Due Date', 'Status']
    const rows = dues.map((d) => [
      d.profiles?.full_name || '',
      d.profiles?.email || '',
      d.profiles?.phone || '',
      d.installment_name,
      d.amount,
      d.discount || 0,
      d.late_fee || 0,
      d.due_date,
      d.status,
    ])
    const csv = [headers, ...rows].map((r) => r.map(safeCsvCell).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ss-tutorials-fees-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const sendWhatsAppReminder = (due) => {
    const phone = (due.profiles?.phone || '').replace(/\D/g, '')
    const net = Math.max(0, Number(due.amount) - Number(due.discount || 0) + Number(due.late_fee || 0))
    const text = `Hello ${due.profiles?.full_name || 'Student'}, this is a gentle reminder from S.S. Tutorials that your fee installment "${due.installment_name}" of ₹${net} is due on ${due.due_date}. You can pay via UPI QR inside the Student Portal.`
    const target = phone.length >= 10 ? (phone.length === 10 ? `91${phone}` : phone) : ''
    window.open(`https://wa.me/${target}?text=${encodeURIComponent(text)}`, '_blank')
  }

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Fees &amp; Payments Suite</h1>
          <p className="text-sm text-slate-400">Assign installments, approve cash receipts, and export ledgers.</p>
        </div>
        <button
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white"
        >
          <Download className="w-4 h-4 text-teal-400" /> Export CSV
        </button>
      </div>

      {/* Pending Cash Approvals */}
      {pendingCash.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border-amber-400/30 space-y-3">
          <h2 className="font-bold text-amber-300 text-sm">
            Pending Cash Approvals ({pendingCash.length})
          </h2>
          {pendingCash.map((p) => (
            <div key={p.id} className="p-4 rounded-xl bg-slate-900/70 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-white text-sm">
                  {p.profiles?.full_name || p.profiles?.email} — ₹{Number(p.amount).toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-slate-400">
                  {p.student_dues?.installment_name || 'Fee Payment'} • Note: {p.notes || 'None'}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleCashDecision(p, true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-bold hover:bg-emerald-500/30"
                >
                  <Check className="w-3.5 h-3.5" /> Approve
                </button>
                <button
                  onClick={() => handleCashDecision(p, false)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-bold hover:bg-rose-500/30"
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assign New Fee Installment */}
      <form onSubmit={assignDue} className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-bold text-white text-sm">Assign Fee Installment</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            required
            value={form.student_id}
            onChange={(e) => setForm({ ...form, student_id: e.target.value })}
            className="px-3 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          >
            <option value="">Select Student</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.full_name || s.email}</option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Installment (e.g., Dec Monthly)"
            value={form.installment_name}
            onChange={(e) => setForm({ ...form, installment_name: e.target.value })}
            className="px-3 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          />
          <input
            type="number"
            required
            placeholder="Amount (₹)"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="px-3 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          />
          <input
            type="number"
            placeholder="Discount (₹)"
            value={form.discount}
            onChange={(e) => setForm({ ...form, discount: e.target.value })}
            className="px-3 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          />
          <input
            type="date"
            required
            value={form.due_date}
            onChange={(e) => setForm({ ...form, due_date: e.target.value })}
            className="px-3 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          />
        </div>
        <div className="flex items-center gap-4">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-xs"
          >
            <Plus className="w-4 h-4" /> Assign Due
          </button>
          {msg && <span className="text-xs text-teal-300">{msg}</span>}
        </div>
      </form>

      {/* All Student Dues */}
      <div className="glass-card rounded-2xl p-6 space-y-3">
        <h2 className="font-bold text-white text-sm">All Fee Records ({dues.length})</h2>
        {dues.length === 0 ? (
          <p className="text-xs text-slate-400">No fee records yet.</p>
        ) : (
          <div className="space-y-2">
            {dues.map((d) => {
              const net = Math.max(0, Number(d.amount) - Number(d.discount || 0) + Number(d.late_fee || 0))
              return (
                <div key={d.id} className="p-4 rounded-xl bg-slate-900/60 border border-white/5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-white text-sm">
                      {d.profiles?.full_name || d.profiles?.email} — <span className="text-teal-300">{d.installment_name}</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                      <IndianRupee className="w-3 h-3" /> {net.toLocaleString('en-IN')} • Due: {d.due_date}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${d.status === 'paid' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
                      {d.status.replace('_', ' ')}
                    </span>
                    {d.status !== 'paid' && (
                      <>
                        <button
                          onClick={() => sendWhatsAppReminder(d)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Remind
                        </button>
                        <button
                          onClick={() => markDuePaid(d)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-semibold hover:bg-white/20"
                        >
                          Mark Paid
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}