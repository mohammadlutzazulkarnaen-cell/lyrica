import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

type AboutModalProps = {
  open: boolean
  onClose: () => void
}

export function AboutModal({ open, onClose }: AboutModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    closeRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-5 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        >
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            className="absolute inset-0 bg-ink/80 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-title"
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-ink-soft p-8 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] sm:p-10"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close about dialog"
              className="liquid-glass absolute right-5 top-5 inline-flex size-9 items-center justify-center rounded-full text-stone transition-colors duration-300 hover:text-paper"
            >
              <X aria-hidden="true" className="size-4" />
            </button>

            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold">About</p>

            <h2
              id="about-title"
              className="mt-4 pr-10 font-serif text-4xl font-normal leading-[1.05] text-paper sm:text-[2.75rem]"
            >
              A quieter way to <em className="italic">listen.</em>
            </h2>

            <div className="mt-6 space-y-4 font-sans text-[14px] leading-relaxed text-stone">
              <p>
                LYRICA turns a Spotify playlist into an immersive room. Paste a link, choose a song,
                and let the words take the centre of the screen.
              </p>
              <p>
                Playback runs through the official Spotify Embed. LYRICA does not download audio, and
                it cannot control the Spotify player beyond what the embed allows.
              </p>
              <p>
                Lyrics shown here are original demo lines written for LYRICA. Licensed lyrics for
                commercial tracks will only appear when a provider with the right permissions is
                connected.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="liquid-glass mt-8 inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-sans text-[12px] font-semibold uppercase tracking-[0.22em] text-gold transition-colors duration-300 hover:text-paper"
            >
              Return
              <span aria-hidden="true">→</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
