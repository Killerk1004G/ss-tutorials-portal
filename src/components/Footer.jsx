import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, GraduationCap } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#04090e] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-indigo-500 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-slate-950" />
              </div>
              <span className="font-bold text-lg text-white">S.S. Tutorials</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Concept-first commerce & professional coaching in Rourkela by Mr. Shakti Kumar Sah. Mentoring 300+ students for Class 11–12, B.Com, CA, CMA & CS.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm">Quick Links</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/courses" className="hover:text-teal-400 transition">All Courses</Link></li>
              <li><Link to="/results" className="hover:text-teal-400 transition">Top Results</Link></li>
              <li><Link to="/testimonials" className="hover:text-teal-400 transition">Student Stories</Link></li>
              <li><Link to="/login" className="hover:text-teal-400 transition">Student Portal</Link></li>
            </ul>
          </div>

          {/* Legal (Razorpay Compliance) */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm">Policies</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/privacy-policy" className="hover:text-teal-400 transition">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-teal-400 transition">Terms & Conditions</Link></li>
              <li><Link to="/refund-policy" className="hover:text-teal-400 transition">Refund Policy</Link></li>
              <li><Link to="/delivery-policy" className="hover:text-teal-400 transition">Service Delivery Policy</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-sm">Contact Us</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                <span>Basanti Colony, Rourkela, Odisha</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-teal-400 shrink-0" />
                <a href="tel:+917873071975" className="hover:text-white">+91 78730 71975</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-teal-400 shrink-0" />
                <span>sstutorialsrkl@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <p>© {new Date().getFullYear()} S.S. Tutorials, Rourkela. All rights reserved.</p>
          <p>Built for CA, CMA, CS & Commerce Excellence</p>
        </div>
      </div>
    </footer>
  )
}