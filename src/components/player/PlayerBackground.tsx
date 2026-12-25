import { AnimatePresence, motion } from 'framer-motion'
import type { PlayerMode } from '@/types/player'

type PlayerBackgroundProps = {
  mode: PlayerMode
  artworkUrl: string | null
}

const FADE = { duration: 0.9, ease: 'easeOut' as const }

/**
 * Three visual rooms for the immersive player:
 * MINIMAL is plain black, CINEMATIC blurs the cover art behind a dark overlay,
 * AMBIENT drifts soft pools of light. Changes crossfade gently.
 */
export function PlayerBackground({ mode, artworkUrl }: PlayerBackgroundProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-ink">
      <AnimatePresence initial={false}>
        {mode === 'minimal' && (
          <motion.div
            key="minimal"
            className="absolute inset-0 bg-ink"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={FADE}
          />
        )}

        {mode === 'cinematic' && (
          <motion.div
            key="cinematic"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={FADE}
          >
            {artworkUrl ? (
              <img
                src={artworkUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute inset-0 size-full scale-110 object-cover opacity-45 blur-3xl"
              />
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_18%,rgba(214,199,165,0.16),transparent_62%)]" />
            )}

            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,8,0.72)_0%,rgba(8,8,8,0.68)_40%,rgba(8,8,8,0.95)_100%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_50%,transparent_42%,rgba(0,0,0,0.74)_100%)]" />
            <div className="grain-layer absolute inset-0 mix-blend-soft-light" />
          </motion.div>
        )}

        {mode === 'ambient' && (
          <motion.div
            key="ambient"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={FADE}
          >
            <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgba(214,199,165,0.09),transparent_58%)]" />

            <div className="absolute -top-1/4 left-1/4 h-[62vmax] w-[62vmax] rounded-full bg-[radial-gradient(circle,rgba(214,199,165,0.13),transparent_62%)] blur-3xl motion-safe:animate-drift-slow" />

            <div className="absolute -bottom-1/3 right-[-10%] h-[55vmax] w-[55vmax] rounded-full bg-[radial-gradient(circle,rgba(166,162,156,0.11),transparent_60%)] blur-3xl motion-safe:animate-drift-slower" />

            <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_50%,transparent_48%,rgba(0,0,0,0.8)_100%)]" />
            <div className="grain-layer absolute inset-0 mix-blend-soft-light" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
