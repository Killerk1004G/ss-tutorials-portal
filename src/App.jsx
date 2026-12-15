import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import FloatingActions from './components/FloatingActions'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import PortalLayout from './pages/portal/PortalLayout'
import PortalDashboard from './pages/portal/PortalDashboard'
import PortalMaterials from './pages/portal/PortalMaterials'
import PortalFees from './pages/portal/PortalFees'
import PortalProfile from './pages/portal/PortalProfile'
import PortalPractice from './pages/portal/PortalPractice'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminStudents from './pages/admin/AdminStudents'
import AdminBatches from './pages/admin/AdminBatches'
import AdminFees from './pages/admin/AdminFees'
import AdminMaterials from './pages/admin/AdminMaterials'
import AdminPractice from './pages/admin/AdminPractice'
import AdminAiKnowledge from './pages/admin/AdminAiKnowledge'
import AdminSettings from './pages/admin/AdminSettings'

function ComingSoon({ title }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center">
      <div className="glass-card rounded-3xl p-10">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        <p className="text-slate-400 mt-2 text-sm">
          Content for this page can be customized anytime.
        </p>
      </div>
    </div>
  )
}

function PublicFloatingActions() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/portal') || pathname.startsWith('/admin')) return null
  return <FloatingActions />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />

              {/* Student Portal */}
              <Route
                path="/portal"
                element={
                  <ProtectedRoute>
                    <PortalLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<PortalDashboard />} />
                <Route path="materials" element={<PortalMaterials />} />
                <Route path="fees" element={<PortalFees />} />
                <Route path="practice" element={<PortalPractice />} />
                <Route path="profile" element={<PortalProfile />} />
              </Route>

              {/* Admin Panel */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="students" element={<AdminStudents />} />
                <Route path="batches" element={<AdminBatches />} />
                <Route path="fees" element={<AdminFees />} />
                <Route path="materials" element={<AdminMaterials />} />
                <Route path="practice" element={<AdminPractice />} />
                <Route path="ai-knowledge" element={<AdminAiKnowledge />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>

              <Route path="/courses" element={<ComingSoon title="All Courses" />} />
              <Route path="/courses/:slug" element={<ComingSoon title="Course Details" />} />
              <Route path="/about" element={<ComingSoon title="About Mr. Shakti Kumar Sah" />} />
              <Route path="/results" element={<ComingSoon title="Top Achievers & Results" />} />
              <Route path="/testimonials" element={<ComingSoon title="Student Testimonials" />} />
              <Route path="/contact" element={<ComingSoon title="Contact S.S. Tutorials" />} />
              <Route path="/privacy-policy" element={<ComingSoon title="Privacy Policy" />} />
              <Route path="/terms" element={<ComingSoon title="Terms & Conditions" />} />
              <Route path="/refund-policy" element={<ComingSoon title="Refund Policy" />} />
              <Route path="/delivery-policy" element={<ComingSoon title="Service Delivery Policy" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <PublicFloatingActions />
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}