import type { PlayerMode } from '@/types/player'
import { PLAYER_MODES } from '@/utils/playerMode'

type ModeSwitcherProps = {
  value: PlayerMode
  onChange: (mode: PlayerMode) => void
}

export function ModeSwitcher({ value, onChange }: ModeSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Lyrics display mode"
      className="inline-flex w-full items-center gap-1 rounded-full border border-paper/15 bg-ink/40 p-1 backdrop-blur-md sm:w-auto"
    >
      {PLAYER_MODES.map((mode) => {
        const active = mode.value === value
        return (
          <button
            key={mode.value}
            type="button"
            onClick={() => onChange(mode.value)}
            aria-pressed={active}
            className={`liquid-glass flex-1 rounded-full px-3 py-2 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 sm:flex-none sm:px-4 ${
              active ? 'liquid-glass-gold text-paper' : 'text-stone hover:text-paper'
            }`}
          >
            {mode.label}
          </button>
        )
      })}
    </div>
  )
}
