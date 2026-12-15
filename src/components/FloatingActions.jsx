import { MessageCircle, Phone } from 'lucide-react'

export default function FloatingActions() {
  const whatsappUrl =
    'https://wa.me/917873071975?text=Hello%20Shakti%20Sir%2C%20I%20would%20like%20to%20know%20more%20about%20classes%20at%20S.S.%20Tutorials.'

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-3">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30 transition hover:scale-105"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
      <a
        href="tel:+917873071975"
        aria-label="Call S.S. Tutorials"
        className="w-12 h-12 rounded-full bg-sky-500 hover:bg-sky-400 text-white flex items-center justify-center shadow-lg shadow-sky-500/30 transition hover:scale-105"
      >
        <Phone className="w-5 h-5" />
      </a>
    </div>
  )
}