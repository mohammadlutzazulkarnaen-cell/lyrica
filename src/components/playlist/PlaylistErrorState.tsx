import { ArrowLeft, Disc3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { SpotifyServiceErrorReason } from '@/types/spotify'

const TITLES: Record<SpotifyServiceErrorReason, string> = {
  'invalid-url': 'That playlist link is not valid.',
  'not-found': 'Playlist not found.',
  private: 'This playlist is private.',
  'api-unavailable': 'Playlist unavailable.',
  'rate-limit': 'Spotify needs a moment.',
  network: 'Connection lost.',
  unknown: 'Something went wrong.',
}

type PlaylistErrorStateProps = {
  reason: SpotifyServiceErrorReason
  message: string
  onRetry?: () => void
}

export function PlaylistErrorState({ reason, message, onRetry }: PlaylistErrorStateProps) {
  const primaryClass =
    'inline-flex items-center justify-center gap-2.5 rounded-full bg-gold px-6 py-3.5 font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-ink transition-[background-color,transform] duration-300 hover:bg-[#e2d5b8] active:scale-[0.985]'
  const secondaryClass =
    'inline-flex items-center justify-center gap-2.5 rounded-full border border-line px-5 py-3.5 font-sans text-[12px] font-semibold uppercase tracking-[0.14em] text-stone transition-colors duration-300 hover:border-gold/50 hover:text-paper'

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-10 text-center sm:py-16">
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full border border-line bg-ink-soft text-stone"
      >
        <Disc3 className="size-6 stroke-[1.25]" />
      </span>

      <p className="mt-7 font-mono text-[11px] uppercase tracking-[0.3em] text-gold">Playlist</p>

      <h1 className="mt-4 font-serif text-[clamp(2.25rem,5vw,3.25rem)] font-normal leading-[1.05] text-paper">
        {TITLES[reason]}
      </h1>

      <p className="mt-5 font-sans text-[15px] leading-relaxed text-stone">{message}</p>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        {onRetry && (
          <button type="button" onClick={onRetry} className={primaryClass}>
            Try again
          </button>
        )}

        <Link to="/" className={onRetry ? secondaryClass : primaryClass}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to home
        </Link>
      </div>
    </div>
  )
}
