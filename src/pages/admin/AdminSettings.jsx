import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Save, ShieldCheck, UserPlus } from 'lucide-react'

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    brand_name: 'S.S. Tutorials',
    phone: '+91 78730 71975',
    whatsapp_number: '917873071975',
    upi_id: '',
    upi_payee_name: 'S.S. Tutorials',
    notice_banner: '',
    notice_active: false,
  })
  const [admins, setAdmins] = useState([])
  const [promoteEmail, setPromoteEmail] = useState('')
  const [msg, setMsg] = useState('')

  const loadData = async () => {
    const [{ data: s }, { data: a }] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).single(),
      supabase.from('profiles').select('id, full_name, email').eq('role', 'admin'),
    ])
    if (s) setSettings(s)
    setAdmins(a || [])
  }

  useEffect(() => {
    loadData()
  }, [])

  const saveSettings = async (e) => {
    e.preventDefault()
    setMsg('')
    const { error } = await supabase.from('site_settings').update(settings).eq('id', 1)
    setMsg(error ? `Error: ${error.message}` : 'Site settings saved!')
  }

  const promoteAdmin = async (e) => {
    e.preventDefault()
    if (!promoteEmail.trim()) return
    const { error } = await supabase
      .from('profiles')
      .update({ role: 'admin' })
      .eq('email', promoteEmail.trim().toLowerCase())
    if (!error) {
      setPromoteEmail('')
      loadData()
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <form onSubmit={saveSettings} className="glass-card rounded-2xl p-6 space-y-4">
        <h1 className="text-2xl font-bold text-white">Institute &amp; Payment Settings</h1>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1">Institute Name</label>
            <input
              type="text"
              value={settings.brand_name || ''}
              onChange={(e) => setSettings({ ...settings, brand_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">WhatsApp Number (with 91)</label>
            <input
              type="text"
              value={settings.whatsapp_number || ''}
              onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">UPI ID (for Student QR)</label>
            <input
              type="text"
              placeholder="e.g., shaktisah@okicici"
              value={settings.upi_id || ''}
              onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1">UPI Payee Name</label>
            <input
              type="text"
              value={settings.upi_payee_name || ''}
              onChange={(e) => setSettings({ ...settings, upi_payee_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Notice Banner Text</label>
          <input
            type="text"
            placeholder="e.g., New CA Foundation Batch starts Monday at 4 PM!"
            value={settings.notice_banner || ''}
            onChange={(e) => setSettings({ ...settings, notice_banner: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          />
          <label className="inline-flex items-center gap-2 mt-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(settings.notice_active)}
              onChange={(e) => setSettings({ ...settings, notice_active: e.target.checked })}
            />
            Show notice banner on website
          </label>
        </div>

        {msg && <p className="text-xs text-teal-300">{msg}</p>}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-xs"
        >
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </form>

      {/* Admin Team Access */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="font-bold text-white flex items-center gap-2 text-sm">
          <ShieldCheck className="w-4 h-4 text-amber-400" /> Admin Team Access
        </h2>
        <form onSubmit={promoteAdmin} className="flex gap-2">
          <input
            type="email"
            required
            placeholder="Registered user email to promote to Admin"
            value={promoteEmail}
            onChange={(e) => setPromoteEmail(e.target.value)}
            className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 text-amber-300 text-xs font-bold hover:bg-amber-500/30"
          >
            <UserPlus className="w-4 h-4" /> Grant Admin
          </button>
        </form>
        <div className="space-y-2">
          {admins.map((a) => (
            <div key={a.id} className="px-4 py-2.5 rounded-xl bg-slate-900/60 text-xs flex justify-between">
              <span className="text-white font-medium">{a.full_name || 'Admin'}</span>
              <span className="text-slate-400">{a.email}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}