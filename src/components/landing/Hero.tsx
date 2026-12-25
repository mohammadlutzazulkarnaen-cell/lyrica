import { motion } from 'framer-motion'
import type { Variants } from 'framer-motion'
import { PlaylistForm } from '@/components/landing/PlaylistForm'

const container: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.14, delayChildren: 0.15 },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.95, ease: [0.22, 1, 0.36, 1] },
  },
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-32 text-center sm:pt-36"
    >
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="flex w-full max-w-4xl flex-col items-center"
      >
        <motion.p
          variants={item}
          className="flex items-center gap-4 font-sans text-[11px] font-semibold uppercase tracking-[0.34em] text-stone"
        >
          <span aria-hidden="true" className="h-px w-8 bg-gold/60" />
          An immersive music experience
          <span aria-hidden="true" className="h-px w-8 bg-gold/60" />
        </motion.p>

        <motion.h1
          id="hero-title"
          variants={item}
          className="mt-7 font-serif text-[clamp(3.5rem,9.5vw,6.5rem)] font-normal leading-[0.95] tracking-[-0.012em] text-paper"
        >
          Feel <em className="font-normal italic">Every Word</em>
          <span className="text-gold">.</span>
        </motion.h1>

        <motion.div variants={item} aria-hidden="true" className="mt-8 h-px w-12 bg-gold/50" />

        <motion.p
          variants={item}
          className="mt-8 font-sans text-[clamp(1rem,1.7vw,1.2rem)] font-medium tracking-[0.01em] text-paper/90"
        >
          Your music, experienced differently.
        </motion.p>

        <motion.p
          variants={item}
          className="mt-3 max-w-md font-sans text-[15px] leading-relaxed text-stone"
        >
          An immersive space to experience the music you love.
        </motion.p>

        <motion.div variants={item} className="mt-12 w-full max-w-xl">
          <PlaylistForm />
        </motion.div>
      </motion.div>
    </section>
  )
}
