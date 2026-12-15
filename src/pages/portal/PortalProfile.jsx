import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { Save, Trash2 } from 'lucide-react'

export default function PortalProfile() {
  const { user, profile, refreshProfile, signOut } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [targetExam, setTargetExam] = useState(profile?.target_exam || 'CA Foundation')
  const [savedMsg, setSavedMsg] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState('')

  const handleSave = async (e) => {
    e.preventDefault()
    setSavedMsg('')
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, phone, target_exam: targetExam })
      .eq('id', user.id)

    if (!error) {
      await refreshProfile()
      setSavedMsg('Profile updated successfully.')
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') return
    await supabase.from('profiles').delete().eq('id', user.id)
    await signOut()
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-4">
        <h1 className="text-xl font-bold text-white">My Profile</h1>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Email (Read-Only)</label>
          <input
            type="text"
            disabled
            value={profile?.email || ''}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900/40 border border-white/5 text-slate-400 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Full Name</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm focus:outline-none focus:border-teal-400"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Phone Number</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm focus:outline-none focus:border-teal-400"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">Target Exam</label>
          <select
            value={targetExam}
            onChange={(e) => setTargetExam(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-sm focus:outline-none focus:border-teal-400"
          >
            <option>CA Foundation</option>
            <option>CA Intermediate</option>
            <option>CMA Foundation</option>
            <option>CMA Intermediate</option>
            <option>Class 11–12 Commerce</option>
            <option>B.Com / CS</option>
          </select>
        </div>

        {savedMsg && <p className="text-xs text-emerald-400">{savedMsg}</p>}

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-sm"
        >
          <Save className="w-4 h-4" /> Save Changes
        </button>
      </form>

      {/* Danger Zone */}
      <div className="glass-card rounded-2xl p-6 border-rose-500/30 space-y-3">
        <h2 className="font-bold text-rose-400 flex items-center gap-2 text-sm">
          <Trash2 className="w-4 h-4" /> Danger Zone
        </h2>
        <p className="text-xs text-slate-400">
          Type <strong className="text-white">DELETE</strong> below to permanently wipe your student profile and enrollments.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            value={deleteConfirm}
            onChange={(e) => setDeleteConfirm(e.target.value)}
            placeholder="Type DELETE"
            className="px-3 py-2 rounded-xl bg-slate-900/80 border border-rose-500/30 text-white text-xs"
          />
          <button
            type="button"
            disabled={deleteConfirm !== 'DELETE'}
            onClick={handleDeleteAccount}
            className="px-4 py-2 rounded-xl bg-rose-500/20 text-rose-300 text-xs font-bold disabled:opacity-40 hover:bg-rose-500/30"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  )
}