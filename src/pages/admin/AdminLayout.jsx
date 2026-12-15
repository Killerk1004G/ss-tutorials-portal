import { NavLink, Outlet, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  LayoutDashboard,
  Users,
  Calendar,
  CreditCard,
  FileText,
  BookOpenCheck,
  Sparkles,
  Settings,
  GraduationCap,
  LogOut,
} from 'lucide-react'

const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/batches', label: 'Batches & Timetable', icon: Calendar },
  { to: '/admin/fees', label: 'Fees & Payments', icon: CreditCard },
  { to: '/admin/materials', label: 'Study Materials', icon: FileText },
  { to: '/admin/practice', label: 'Practice Studio', icon: BookOpenCheck },
  { to: '/admin/ai-knowledge', label: 'AI Knowledge Base', icon: Sparkles },
  { to: '/admin/settings', label: 'Settings & Team', icon: Settings },
]

export default function AdminLayout() {
  const { profile, signOut } = useAuth()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid lg:grid-cols-[240px_1fr] gap-6 items-start">
        <aside className="glass-card rounded-2xl p-4 space-y-2 lg:sticky lg:top-24">
          <div className="px-3 py-2 border-b border-white/10 mb-2">
            <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
              Admin Panel
            </p>
            <p className="text-sm font-bold text-white truncate mt-0.5">
              {profile?.full_name || profile?.email}
            </p>
          </div>

          <nav className="space-y-1">
            {adminNav.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-gradient-to-r from-teal-400/20 to-indigo-500/20 text-teal-300 border border-teal-400/30'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="pt-3 border-t border-white/10 space-y-1">
            <Link
              to="/portal"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-teal-300 hover:bg-teal-500/10 transition"
            >
              <GraduationCap className="w-4 h-4" />
              Student Portal View
            </Link>
            <button
              onClick={signOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/10 transition"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        <section className="min-w-0">
          <Outlet />
        </section>
      </div>
    </div>
  )
}