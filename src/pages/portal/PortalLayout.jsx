import { NavLink, Outlet, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import AiTutorWidget from '../../components/AiTutorWidget'
import {
  LayoutDashboard,
  FileText,
  CreditCard,
  User,
  LogOut,
  ShieldCheck,
  BookOpenCheck,
} from 'lucide-react'

const navItems = [
  { to: '/portal', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/portal/materials', label: 'Study Materials', icon: FileText },
  { to: '/portal/fees', label: 'Fees & Payments', icon: CreditCard },
  { to: '/portal/practice', label: 'Practice Ground', icon: BookOpenCheck },
  { to: '/portal/profile', label: 'My Profile', icon: User },
]

export default function PortalLayout() {
  const { profile, signOut } = useAuth()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid lg:grid-cols-[240px_1fr] gap-6 items-start">
        {/* Sidebar */}
        <aside className="glass-card rounded-2xl p-4 space-y-2 lg:sticky lg:top-24">
          <div className="px-3 py-2 border-b border-white/10 mb-2">
            <p className="text-xs text-teal-400 font-semibold uppercase tracking-wider">
              Student Portal
            </p>
            <p className="text-sm font-bold text-white truncate mt-0.5">
              {profile?.full_name || profile?.email}
            </p>
            {profile?.target_exam && (
              <span className="inline-block mt-1 text-[11px] px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300">
                {profile.target_exam}
              </span>
            )}
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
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
            {profile?.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-300 hover:bg-amber-500/10 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                Switch to Admin
              </Link>
            )}
            <button
              onClick={signOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/10 transition"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <section className="min-w-0">
          <Outlet />
        </section>
      </div>

      {/* Floating AI Doubt Solver */}
      <AiTutorWidget />
    </div>
  )
}