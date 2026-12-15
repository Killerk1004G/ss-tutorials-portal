import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Search, Trash2, Plus, X } from 'lucide-react'

export default function AdminStudents() {
  const [students, setStudents] = useState([])
  const [batches, setBatches] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [search, setSearch] = useState('')
  const [selectedBatch, setSelectedBatch] = useState({})

  const loadAll = async () => {
    const [{ data: s }, { data: b }, { data: e }] = await Promise.all([
      supabase.from('profiles').select('*').eq('role', 'student').order('created_at', { ascending: false }),
      supabase.from('batches').select('id, name').order('name'),
      supabase.from('batch_enrollments').select('id, student_id, batch_id, batches(name)'),
    ])
    setStudents(s || [])
    setBatches(b || [])
    setEnrollments(e || [])
  }

  useEffect(() => {
    loadAll()
  }, [])

  const assignBatch = async (studentId) => {
    const batchId = selectedBatch[studentId]
    if (!batchId) return
    await supabase.from('batch_enrollments').insert({ student_id: studentId, batch_id: batchId })
    loadAll()
  }

  const removeEnrollment = async (enrollId) => {
    await supabase.from('batch_enrollments').delete().eq('id', enrollId)
    loadAll()
  }

  const deleteStudent = async (student) => {
    if (!window.confirm(`Permanently delete ${student.full_name || student.email} and all their records?`)) return
    await supabase.from('profiles').delete().eq('id', student.id)
    loadAll()
  }

  const filtered = students.filter((s) =>
    `${s.full_name} ${s.email} ${s.phone} ${s.target_exam}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Student Roster ({students.length})</h1>
          <p className="text-sm text-slate-400">Search students, assign batches, or manage accounts.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs focus:outline-none focus:border-teal-400"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((s) => {
          const studentEnrolls = enrollments.filter((e) => e.student_id === s.id)
          return (
            <div key={s.id} className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-white">{s.full_name || 'Unnamed Student'}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {s.email} • {s.phone || 'No phone'} • {s.target_exam || 'General'}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {studentEnrolls.map((e) => (
                    <span key={e.id} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-300 text-[11px]">
                      {e.batches?.name}
                      <button onClick={() => removeEnrollment(e.id)} className="hover:text-white">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedBatch[s.id] || ''}
                  onChange={(e) => setSelectedBatch({ ...selectedBatch, [s.id]: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-900/80 border border-white/10 text-white text-xs"
                >
                  <option value="">Assign batch...</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
                <button
                  onClick={() => assignBatch(s.id)}
                  className="p-2 rounded-xl bg-teal-500/20 text-teal-300 hover:bg-teal-500/30"
                  title="Assign Batch"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteStudent(s)}
                  className="p-2 rounded-xl bg-rose-500/15 text-rose-400 hover:bg-rose-500/25"
                  title="Delete Student"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}