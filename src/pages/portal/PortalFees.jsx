import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { IndianRupee, QrCode, Banknote, Printer, MessageCircle, X } from 'lucide-react'

export default function PortalFees() {
  const { user, profile } = useAuth()
  const [dues, setDues] = useState([])
  const [payments, setPayments] = useState([])
  const [settings, setSettings] = useState(null)
  const [qrDue, setQrDue] = useState(null)
  const [cashDue, setCashDue] = useState(null)
  const [cashNote, setCashNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadFees = async () => {
    if (!user) return
    const [{ data: duesData }, { data: payData }, { data: siteData }] = await Promise.all([
      supabase.from('student_dues').select('*').eq('student_id', user.id).order('due_date'),
      supabase.from('payments').select('*').eq('student_id', user.id).order('paid_at', { ascending: false }),
      supabase.from('site_settings').select('upi_id, upi_payee_name, whatsapp_number').eq('id', 1).single(),
    ])
    setDues(duesData || [])
    setPayments(payData || [])
    setSettings(siteData || null)
  }

  useEffect(() => {
    loadFees()
  }, [user])

  const netAmount = (d) => Math.max(0, Number(d.amount) - Number(d.discount || 0) + Number(d.late_fee || 0))
  const totalFees = dues.reduce((acc, d) => acc + netAmount(d), 0)
  const totalPaid = payments
    .filter((p) => p.status === 'approved')
    .reduce((acc, p) => acc + Number(p.amount), 0)
  const balance = Math.max(0, totalFees - totalPaid)

  const submitCashRequest = async (e) => {
    e.preventDefault()
    if (!cashDue) return
    setSubmitting(true)
    const amt = netAmount(cashDue)

    await supabase.from('payments').insert({
      student_id: user.id,
      due_id: cashDue.id,
      amount: amt,
      mode: 'cash',
      notes: cashNote || 'Paid cash at institute counter',
      status: 'pending',
    })

    await supabase
      .from('student_dues')
      .update({ status: 'pending_approval' })
      .eq('id', cashDue.id)

    setSubmitting(false)
    setCashDue(null)
    setCashNote('')
    loadFees()
  }

  const getUpiLink = (due) => {
    const vpa = settings?.upi_id || 'sstutorials@upi'
    const name = settings?.upi_payee_name || 'S.S. Tutorials'
    const amt = netAmount(due).toFixed(2)
    const note = `${due.installment_name} - ${profile?.full_name || user?.email}`
    return `upi://pay?pa=${encodeURIComponent(vpa)}&pn=${encodeURIComponent(name)}&am=${amt}&cu=INR&tn=${encodeURIComponent(note)}`
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400">Total Fees</p>
          <p className="text-2xl font-bold text-white mt-1 flex items-center">
            <IndianRupee className="w-5 h-5 text-teal-400" /> {totalFees.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400">Total Paid</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1 flex items-center">
            <IndianRupee className="w-5 h-5" /> {totalPaid.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-slate-400">Outstanding Balance</p>
          <p className="text-2xl font-bold text-amber-400 mt-1 flex items-center">
            <IndianRupee className="w-5 h-5" /> {balance.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {/* Installments Table */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-white">Fee Installments</h2>
          <a
            href={`https://wa.me/${settings?.whatsapp_number || '917873071975'}?text=${encodeURIComponent(`Hello Shakti Sir, I have a fee query (${profile?.full_name || profile?.email}).`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:underline"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp Fee Support
          </a>
        </div>

        {dues.length === 0 ? (
          <p className="text-sm text-slate-400">No fee installments assigned yet.</p>
        ) : (
          <div className="space-y-3">
            {dues.map((d) => (
              <div
                key={d.id}
                className="p-4 rounded-xl bg-slate-900/60 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="font-semibold text-white">{d.installment_name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Due: {d.due_date} • Net: <strong className="text-white">₹{netAmount(d).toLocaleString('en-IN')}</strong>
                    {Number(d.discount) > 0 && ` (Discount: -₹${d.discount})`}
                    {Number(d.late_fee) > 0 && ` (Late Fee: +₹${d.late_fee})`}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold uppercase ${
                      d.status === 'paid'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : d.status === 'pending_approval'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {d.status.replace('_', ' ')}
                  </span>

                  {d.status !== 'paid' && d.status !== 'pending_approval' && (
                    <>
                      <button
                        onClick={() => setQrDue(d)}
                        className="px-3 py-1.5 rounded-lg bg-teal-500/20 text-teal-300 text-xs font-semibold hover:bg-teal-500/30 flex items-center gap-1.5"
                      >
                        <QrCode className="w-3.5 h-3.5" /> Pay UPI QR
                      </button>
                      <button
                        onClick={() => setCashDue(d)}
                        className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-200 text-xs font-semibold hover:bg-white/20 flex items-center gap-1.5"
                      >
                        <Banknote className="w-3.5 h-3.5" /> Request Cash
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment History */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-white">Payment History &amp; Receipts</h2>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 text-xs text-slate-200 hover:bg-white/20"
          >
            <Printer className="w-3.5 h-3.5" /> Print Statement
          </button>
        </div>

        {payments.length === 0 ? (
          <p className="text-sm text-slate-400">No payment records yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-slate-400 border-b border-white/10">
                <tr>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2 pr-4">Mode</th>
                  <th className="py-2 pr-4">Reference</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-200">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4">{new Date(p.paid_at).toLocaleDateString('en-IN')}</td>
                    <td className="py-2.5 pr-4 font-semibold">₹{Number(p.amount).toLocaleString('en-IN')}</td>
                    <td className="py-2.5 pr-4 uppercase">{p.mode}</td>
                    <td className="py-2.5 pr-4 text-slate-400">{p.transaction_ref || p.notes || '—'}</td>
                    <td className="py-2.5 uppercase font-semibold text-teal-300">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* UPI QR Modal */}
      {qrDue && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card rounded-3xl p-6 max-w-sm w-full text-center space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">Scan to Pay via UPI</h3>
              <button onClick={() => setQrDue(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white p-4 rounded-2xl inline-block">
              <QRCodeSVG value={getUpiLink(qrDue)} size={200} />
            </div>
            <p className="text-lg font-bold text-white">₹{netAmount(qrDue).toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-400">
              {qrDue.installment_name} • Payee: {settings?.upi_payee_name || 'S.S. Tutorials'}
            </p>
          </div>
        </div>
      )}

      {/* Cash Request Modal */}
      {cashDue && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={submitCashRequest} className="glass-card rounded-3xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white">Submit Cash Payment</h3>
              <button type="button" onClick={() => setCashDue(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-300">
              Installment: <strong>{cashDue.installment_name}</strong> (₹{netAmount(cashDue).toLocaleString('en-IN')})
            </p>
            <textarea
              rows={3}
              value={cashNote}
              onChange={(e) => setCashNote(e.target.value)}
              placeholder="Optional note (e.g., Paid to Shakti Sir on Tuesday)"
              className="w-full p-3 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs focus:outline-none focus:border-teal-400"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-xs"
            >
              {submitting ? 'Submitting...' : 'Send for Admin Approval'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}