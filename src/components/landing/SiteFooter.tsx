export function SiteFooter() {
  return (
    <footer className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-col items-center justify-between gap-3 px-6 pb-8 pt-10 text-center sm:flex-row sm:text-left md:px-10 lg:px-14">
      <p className="font-serif text-base italic text-stone">
        LYRICA <span className="not-italic text-ash">—</span> Feel Every Word.
      </p>
      <p className="font-mono text-[11px] tracking-[0.05em] text-ash">
        © 2026 LYRICA. Not affiliated with Spotify.
      </p>
    </footer>
  )
}
