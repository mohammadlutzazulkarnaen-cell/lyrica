import { useEffect, useState } from 'react'
import { Logo } from '@/components/common/Logo'

type SiteHeaderProps = {
  onAbout: () => void
}

export function SiteHeader({ onAbout }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-700 ${
        scrolled
          ? 'border-line/70 bg-ink/70 backdrop-blur-xl'
          : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6 md:px-10 lg:px-14">
        <Logo />

        <nav aria-label="Primary">
          <button
            type="button"
            onClick={onAbout}
            className="group relative inline-flex items-center py-2 font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-stone transition-colors duration-300 hover:text-paper"
          >
            About
            <span
              aria-hidden="true"
              className="absolute bottom-0.5 left-0 h-px w-0 bg-gold transition-[width] duration-500 ease-out group-hover:w-full"
            />
          </button>
        </nav>
      </div>
    </header>
  )
}
