import type { PlayerMode } from '@/types/player'

export const PLAYER_MODES: Array<{ value: PlayerMode; label: string }> = [
  { value: 'minimal', label: 'Minimal' },
  { value: 'cinematic', label: 'Cinematic' },
  { value: 'ambient', label: 'Ambient' },
]

const STORAGE_KEY = 'lyrica:player-mode'

export function readStoredPlayerMode(): PlayerMode {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'minimal' || stored === 'cinematic' || stored === 'ambient') {
      return stored
    }
  } catch {
    // Storage can be blocked; the default mode still works.
  }
  return 'cinematic'
}

export function storePlayerMode(mode: PlayerMode): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode)
  } catch {
    // Storage can be blocked; the chosen mode still applies in this session.
  }
}
