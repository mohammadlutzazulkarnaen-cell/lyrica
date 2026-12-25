import { AnimatePresence, motion } from 'framer-motion'
import type { LyricsLoadState } from '@/hooks/useLyrics'
import type { LyricsResult } from '@/types/lyrics'

type LyricsStageProps = {
  state: LyricsLoadState
  demoPreview: LyricsResult
  showDemo: boolean
  hasTrack: boolean
  onShowDemo: () => void
  onHideDemo: () => void
}

const PRIMARY_BUTTON =
  'mt-7 inline-flex items-center rounded-full border border-paper/15 px-5 py-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-stone transition-colors duration-300 hover:border-gold/50 hover:text-paper'

export function LyricsStage({
  state,
  demoPreview,
  showDemo,
  hasTrack,
  onShowDemo,
  onHideDemo,
}: LyricsStageProps) {
  const showingDemo = showDemo && state.status !== 'available'
  const contentKey = showingDemo
    ? `demo:${demoPreview.id}`
    : state.status === 'available'
      ? `lyrics:${state.lyrics.id}`
      : state.status

  return (
    <section aria-label="Lyrics" aria-live="polite" className="w-full">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={contentKey}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          {showingDemo && <DemoLyrics lyrics={demoPreview} onHide={onHideDemo} />}

          {!showingDemo && state.status === 'loading' && (
            <p
              role="status"
              className="font-mono text-[11px] uppercase tracking-[0.3em] text-ash motion-safe:animate-pulse"
            >
              Looking for lyrics…
            </p>
          )}

          {!showingDemo && state.status === 'unavailable' && (
            <UnavailableLyrics message={state.message} hasTrack={hasTrack} onShowDemo={onShowDemo} />
          )}

          {!showingDemo && state.status === 'available' && (
            <LicensedLyrics lyrics={state.lyrics} />
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  )
}

function LyricsBody({ stanzas }: { stanzas: string[][] }) {
  return (
    <div className="mt-7 max-w-4xl font-serif text-[clamp(2.125rem,5.2vw,4rem)] font-normal leading-[1.24] tracking-[-0.005em] text-paper">
      {stanzas.map((stanza, stanzaIndex) => (
        <p key={stanzaIndex} className="mt-7 first:mt-0">
          {stanza.map((line, lineIndex) => (
            <span key={lineIndex} className="block">
              {line}
            </span>
          ))}
        </p>
      ))}
    </div>
  )
}

function DemoLyrics({ lyrics, onHide }: { lyrics: LyricsResult; onHide: () => void }) {
  return (
    <>
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold">
        Original demo · {lyrics.title}
      </p>

      <LyricsBody stanzas={lyrics.stanzas} />

      <p className="mt-7 max-w-md font-sans text-[12px] leading-relaxed text-stone">
        Written for LYRICA. These lines are not the lyrics of this song and are not synced to the
        audio.
      </p>

      <button type="button" onClick={onHide} className={PRIMARY_BUTTON}>
        Hide demo lyrics
      </button>
    </>
  )
}

function UnavailableLyrics({
  message,
  hasTrack,
  onShowDemo,
}: {
  message: string
  hasTrack: boolean
  onShowDemo: () => void
}) {
  return (
    <>
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold">Lyrics</p>

      <p className="mt-6 max-w-2xl text-balance font-serif text-[clamp(2rem,4.2vw,3.25rem)] font-normal leading-[1.16] text-paper">
        {message}
      </p>

      <p className="mt-5 max-w-md font-sans text-[14px] leading-relaxed text-stone">
        {hasTrack
          ? 'Licensed lyrics can appear here only when a provider with the rights to show them is connected.'
          : 'Choose a track from the playlist to look up its lyrics.'}
      </p>

      <button type="button" onClick={onShowDemo} className={PRIMARY_BUTTON}>
        Show original demo lyrics
      </button>
    </>
  )
}

function LicensedLyrics({ lyrics }: { lyrics: LyricsResult }) {
  return (
    <>
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gold">Lyrics</p>

      <LyricsBody stanzas={lyrics.stanzas} />

      <p className="mt-7 font-sans text-[11px] uppercase tracking-[0.14em] text-ash">
        {lyrics.attribution}
        {lyrics.synced ? '' : ' · Not synced to audio'}
      </p>
    </>
  )
}
