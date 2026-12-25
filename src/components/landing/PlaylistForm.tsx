import { useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { parseSpotifyPlaylistUrl } from '@/utils/spotifyUrl'

const INPUT_ID = 'spotify-playlist-url'
const ERROR_ID = 'spotify-playlist-error'

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function PlaylistForm() {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isLoading) return

    const result = parseSpotifyPlaylistUrl(value)

    if (!result.ok) {
      setError(result.message)
      return
    }

    setError(null)
    setIsLoading(true)

    // Short pause so the loading state stays readable during the page change.
    // The playlist page loads the real metadata after navigation.
    await wait(550)
    navigate(`/playlist/${result.playlistId}`)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="w-full">
      <div className="flex flex-col gap-2.5 rounded-2xl border border-line bg-ink-soft/80 p-2 backdrop-blur-md transition-colors duration-500 focus-within:border-gold/45 sm:flex-row sm:items-center sm:gap-0 sm:rounded-full sm:py-1.5 sm:pl-6 sm:pr-1.5">
        <label htmlFor={INPUT_ID} className="sr-only">
          Spotify playlist URL
        </label>
        <input
          id={INPUT_ID}
          name="playlist-url"
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Paste your Spotify playlist URL..."
          value={value}
          disabled={isLoading}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? ERROR_ID : undefined}
          onChange={(event) => {
            setValue(event.target.value)
            if (error) setError(null)
          }}
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-sans text-[15px] text-paper outline-none disabled:opacity-60 sm:px-0"
        />

        <button
          type="submit"
          disabled={isLoading}
          className="group/btn inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full bg-gold px-6 py-3.5 font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-ink transition-[background-color,opacity,transform] duration-300 hover:bg-[#e2d5b8] active:scale-[0.985] disabled:cursor-wait disabled:opacity-80 sm:py-3"
        >
          {isLoading ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Preparing
            </>
          ) : (
            <>
              Start Experience
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover/btn:translate-x-1"
              />
            </>
          )}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            key="playlist-error"
            id={ERROR_ID}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="mt-4 text-center font-sans text-[13px] leading-relaxed text-clay"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <p className="mt-5 text-center font-mono text-[11px] tracking-[0.04em] text-ash">
        No account needed <span className="text-line">·</span> Playback through Spotify Embed
      </p>
    </form>
  )
}
