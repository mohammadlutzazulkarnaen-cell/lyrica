import { Link } from 'react-router-dom'

type LogoProps = {
  className?: string
  size?: 'sm' | 'md'
}

/** Typographic wordmark used in the header, player and footer contexts. */
export function Logo({ className = '', size = 'md' }: LogoProps) {
  const textSize = size === 'sm' ? 'text-[17px]' : 'text-[22px]'

  return (
    <Link
      to="/"
      aria-label="LYRICA — home"
      className={`liquid-glass group inline-flex items-baseline rounded-full px-4 py-2 font-serif ${textSize} font-medium leading-none text-paper ${className}`}
    >
      <span className="tracking-[0.34em] transition-colors duration-500 group-hover:text-gold">LYRICA</span>
      <span aria-hidden="true" className="ml-0.5 inline-block size-1.5 rounded-full bg-gold" />
    </Link>
  )
}
