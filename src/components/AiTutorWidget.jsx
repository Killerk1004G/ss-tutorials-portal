import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Sparkles, X, Send, Bot, Loader2 } from 'lucide-react'

export default function AiTutorWidget() {
  const { user, profile } = useAuth()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [remaining, setRemaining] = useState(profile?.ai_daily_limit || 100)
  const [limit, setLimit] = useState(profile?.ai_daily_limit || 100)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (!user || !open) return
    const loadHistory = async () => {
      const { data } = await supabase
        .from('chat_history')
        .select('question, answer')
        .eq('student_id', user.id)
        .order('created_at', { ascending: true })
        .limit(20)

      if (data) {
        const formatted = data.flatMap((row) => [
          { role: 'user', text: row.question },
          { role: 'ai', text: row.answer },
        ])
        setMessages(formatted)
      }
    }
    loadHistory()
  }, [user, open])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const sendQuestion = async (e) => {
    e.preventDefault()
    if (!input.trim() || sending) return

    const q = input.trim()
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', text: q }])
    setSending(true)

    try {
      const { data, error } = await supabase.functions.invoke('ai-tutor', {
        body: { action: 'chat', question: q },
      })

      if (error || data?.error) {
        throw new Error(data?.error || error?.message || 'AI Tutor failed')
      }

      setMessages((prev) => [...prev, { role: 'ai', text: data.answer }])
      if (typeof data.remaining === 'number') setRemaining(data.remaining)
      if (typeof data.limit === 'number') setLimit(data.limit)
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', text: `⚠️ ${err.message} (Your daily credit was not deducted.)` },
      ])
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {/* Floating Launch Button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-bold text-sm shadow-xl shadow-teal-500/30 hover:scale-105 transition"
        >
          <Sparkles className="w-4 h-4" />
          AI Doubt Solver
        </button>
      )}

      {/* Chat Drawer */}
      {open && (
        <div className="fixed bottom-5 right-5 z-50 w-[92vw] sm:w-[400px] h-[560px] max-h-[82vh] glass-card rounded-3xl flex flex-col overflow-hidden shadow-2xl border border-teal-400/30">
          {/* Header */}
          <div className="px-4 py-3 bg-slate-900/90 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm leading-none">S.S. AI Tutor</h3>
                <p className="text-[11px] text-teal-300 mt-0.5">
                  Questions left today: {remaining} / {limit}
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
            {messages.length === 0 && (
              <div className="text-center text-slate-400 text-xs py-10 px-4">
                Ask any doubt from Accounts, Law, Economics, Maths, or Shakti Sir&apos;s uploaded notes!
              </div>
            )}

            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 font-medium'
                      : 'bg-slate-900/80 border border-white/10 text-slate-200 prose prose-invert prose-sm max-w-none'
                  }`}
                >
                  {m.role === 'user' ? (
                    m.text
                  ) : (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.text}</ReactMarkdown>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-teal-300">
                <Loader2 className="w-4 h-4 animate-spin" /> Checking class notes &amp; solving...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Disclaimer + Input */}
          <div className="p-3 border-t border-white/10 bg-slate-900/90 space-y-2">
            <p className="text-[10px] text-slate-500 text-center">
              AI responses combine class notes with advanced reasoning. Always verify critical data.
            </p>
            <form onSubmit={sendQuestion} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a commerce or CA/CMA doubt..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-teal-400"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="px-3.5 py-2.5 rounded-xl bg-teal-400 text-slate-950 font-bold disabled:opacity-40 hover:bg-teal-300 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}