import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { Users, Calendar, CreditCard, BookOpenCheck, ArrowRight } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students: 0, batches: 0, pendingCash: 0, tests: 0 })

  useEffect(() => {
    const loadStats = async () => {
      const [s, b, p, t] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'student'),
        supabase.from('batches').select('id', { count: 'exact', head: true }),
        supabase.from('payments').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('tests').select('id', { count: 'exact', head: true }),
      ])
      setStats({
        students: s.count || 0,
        batches: b.count || 0,
        pendingCash: p.count || 0,
        tests: t.count || 0,
      })
    }
    loadStats()
  }, [])

  const cards = [
    { label: 'Enrolled Students', val: stats.students, to: '/admin/students', icon: Users, color: 'text-teal-400' },
    { label: 'Active Batches', val: stats.batches, to: '/admin/batches', icon: Calendar, color: 'text-indigo-400' },
    { label: 'Pending Cash Approvals', val: stats.pendingCash, to: '/admin/fees', icon: CreditCard, color: 'text-amber-400' },
    { label: 'Practice Tests', val: stats.tests, to: '/admin/practice', icon: BookOpenCheck, color: 'text-emerald-400' },
  ]

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-white">S.S. Tutorials Command Center</h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage students, batches, fee collections, secure study notes, and AI practice tests.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <Link key={c.label} to={c.to} className="glass-card rounded-2xl p-5 hover:border-teal-400/50 transition group">
              <div className="flex items-center justify-between">
                <Icon className={`w-6 h-6 ${c.color}`} />
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition" />
              </div>
              <p className="text-3xl font-extrabold text-white mt-4">{c.val}</p>
              <p className="text-xs text-slate-400 mt-1">{c.label}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}