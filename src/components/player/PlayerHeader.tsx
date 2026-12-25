import { Maximize2, Minimize2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'

type PlayerHeaderProps = {
  playlistId: string
  title: string
  subtitle: string
  isFullscreen: boolean
  fullscreenSupported: boolean
  onToggleFullscreen: () => void
}

const ICON_BUTTON =
  'inline-flex size-10 items-center justify-center rounded-full border border-paper/15 bg-ink/35 text-stone backdrop-blur-md transition-colors duration-300 hover:border-gold/50 hover:text-paper'

export function PlayerHeader({
  playlistId,
  title,
  subtitle,
  isFullscreen,
  fullscreenSupported,
  onToggleFullscreen,
}: PlayerHeaderProps) {
  return (
    <header className="relative z-20 grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-5 pb-2 pt-5 sm:px-8 md:grid-cols-[1fr_minmax(0,auto)_1fr] md:px-10 lg:px-14">
      <div className="flex items-center">
        <Logo size="sm" />
      </div>

      <div className="col-span-2 row-start-2 min-w-0 text-center md:col-span-1 md:col-start-2 md:row-start-1 md:px-6">
        <h1 className="truncate font-serif text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-tight text-paper">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 truncate font-sans text-[11px] uppercase tracking-[0.18em] text-stone">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 md:col-start-3 md:row-start-1">
        {fullscreenSupported && (
          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'}
            className={ICON_BUTTON}
          >
            {isFullscreen ? (
              <Minimize2 aria-hidden="true" className="size-4" />
            ) : (
              <Maximize2 aria-hidden="true" className="size-4" />
            )}
          </button>
        )}

        <Link
          to={`/playlist/${playlistId}`}
          aria-label="Close immersive mode"
          title="Back to playlist (Esc)"
          className={ICON_BUTTON}
        >
          <X aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </header>
  )
}
