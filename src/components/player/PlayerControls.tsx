import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { ModeSwitcher } from '@/components/player/ModeSwitcher'
import { SpotifyEmbed } from '@/components/player/SpotifyEmbed'
import type { PlayerMode } from '@/types/player'

type PlayerControlsProps = {
  embedKind: 'playlist' | 'track'
  embedId: string
  embedTitle: string
  mode: PlayerMode
  onModeChange: (mode: PlayerMode) => void
  trackPosition: { index: number; total: number } | null
  onPreviousTrack?: () => void
  onNextTrack?: () => void
  openInSpotifyUrl: string
  hints: string[]
}

const ICON_BUTTON =
  'inline-flex size-9 items-center justify-center rounded-full border border-paper/15 text-stone transition-colors duration-300 hover:border-gold/50 hover:text-paper'

export function PlayerControls({
  embedKind,
  embedId,
  embedTitle,
  mode,
  onModeChange,
  trackPosition,
  onPreviousTrack,
  onNextTrack,
  openInSpotifyUrl,
  hints,
}: PlayerControlsProps) {
  const canChangeTrack = Boolean(onPreviousTrack && onNextTrack && trackPosition)

  return (
    <footer className="relative z-20 px-4 pb-4 pt-2 sm:px-8 sm:pb-5 md:px-10 lg:px-14">
      <div className="mx-auto w-full max-w-5xl rounded-2xl border border-paper/10 bg-ink/55 p-2.5 backdrop-blur-xl sm:p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="mx-auto w-full max-w-[380px] shrink-0 overflow-hidden rounded-xl border border-paper/10 bg-ink/60 lg:mx-0">
            <SpotifyEmbed kind={embedKind} id={embedId} title={embedTitle} height={152} />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3 lg:items-end">
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-end">
              {canChangeTrack && trackPosition && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onPreviousTrack}
                    aria-label="Previous track"
                    title="Previous track (←)"
                    className={ICON_BUTTON}
                  >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                  </button>

                  <span className="min-w-[3.25rem] text-center font-mono text-[11px] tabular-nums text-ash">
                    {String(trackPosition.index + 1).padStart(2, '0')} /{' '}
                    {String(trackPosition.total).padStart(2, '0')}
                  </span>

                  <button
                    type="button"
                    onClick={onNextTrack}
                    aria-label="Next track"
                    title="Next track (→)"
                    className={ICON_BUTTON}
                  >
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </button>
                </div>
              )}

              <a
                href={openInSpotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 rounded-full border border-paper/15 px-4 py-2.5 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-stone transition-colors duration-300 hover:border-gold/50 hover:text-paper"
              >
                Open in Spotify
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </div>

            <ModeSwitcher value={mode} onChange={onModeChange} />
          </div>
        </div>
      </div>

      {hints.length > 0 && (
        <p className="mt-3 hidden text-center font-mono text-[10px] tracking-[0.08em] text-ash sm:block">
          {hints.join(' · ')}
        </p>
      )}
    </footer>
  )
}
