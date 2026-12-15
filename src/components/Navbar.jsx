import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ChevronDown, GraduationCap, LogIn } from 'lucide-react'

const courses = [
  { name: 'CA Foundation & Inter', slug: 'ca' },
  { name: 'CMA Foundation & Inter', slug: 'cma' },
  { name: 'CS (Company Secretary)', slug: 'cs' },
  { name: 'Class 11–12 (CHSE / ISC / CBSE)', slug: 'class-11-12' },
  { name: 'B.Com Honours', slug: 'bcom' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [courseMenuOpen, setCourseMenuOpen] = useState(false)
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <header className="glass-nav sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <GraduationCap className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white block leading-none">
                S.S. Tutorials
              </span>
              <span className="text-[11px] text-teal-400 tracking-wide">
                Rourkela
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link
              to="/"
              className={`transition ${isActive('/') ? 'text-teal-400' : 'text-slate-300 hover:text-white'}`}
            >
              Home
            </Link>

            {/* Courses Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCourseMenuOpen(true)}
              onMouseLeave={() => setCourseMenuOpen(false)}
            >
              <button className="flex items-center gap-1 text-slate-300 hover:text-white transition py-2">
                Courses <ChevronDown className="w-4 h-4" />
              </button>
              {courseMenuOpen && (
                <div className="absolute left-0 top-full w-64 pt-2">
                  <div className="glass-card rounded-xl p-2 shadow-2xl">
                    {courses.map((c) => (
                      <Link
                        key={c.slug}
                        to={`/courses/${c.slug}`}
                        className="block px-3 py-2.5 rounded-lg text-sm text-slate-200 hover:bg-teal-500/15 hover:text-teal-300 transition"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/about"
              className={`transition ${isActive('/about') ? 'text-teal-400' : 'text-slate-300 hover:text-white'}`}
            >
              About
            </Link>
            <Link
              to="/results"
              className={`transition ${isActive('/results') ? 'text-teal-400' : 'text-slate-300 hover:text-white'}`}
            >
              Results
            </Link>
            <Link
              to="/testimonials"
              className={`transition ${isActive('/testimonials') ? 'text-teal-400' : 'text-slate-300 hover:text-white'}`}
            >
              Testimonials
            </Link>
            <Link
              to="/contact"
              className={`transition ${isActive('/contact') ? 'text-teal-400' : 'text-slate-300 hover:text-white'}`}
            >
              Contact
            </Link>
          </nav>

          {/* Portal CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-semibold text-sm hover:opacity-90 transition shadow-lg shadow-teal-500/20"
            >
              <LogIn className="w-4 h-4" />
              Student Portal
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-white/10"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#060d14]/95 px-4 py-4 space-y-2">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 text-slate-200">Home</Link>
          <Link to="/courses" onClick={() => setMobileOpen(false)} className="block py-2 text-slate-200">Courses</Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-2 text-slate-200">About</Link>
          <Link to="/results" onClick={() => setMobileOpen(false)} className="block py-2 text-slate-200">Results</Link>
          <Link to="/testimonials" onClick={() => setMobileOpen(false)} className="block py-2 text-slate-200">Testimonials</Link>
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-2 text-slate-200">Contact</Link>
          <Link
            to="/login"
            onClick={() => setMobileOpen(false)}
            className="mt-3 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-semibold text-sm"
          >
            <LogIn className="w-4 h-4" /> Student Portal
          </Link>
        </div>
      )}
    </header>
  )
}