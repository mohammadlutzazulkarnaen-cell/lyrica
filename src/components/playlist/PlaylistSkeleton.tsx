/** Calm loading layout that mirrors the editorial playlist view. */
export function PlaylistSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading playlist details from Spotify…</span>

      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="grid items-end gap-8 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)] xl:gap-12">
          <div className="aspect-square w-full max-w-[280px] rounded-lg border border-line bg-raised/70 md:max-w-none" />

          <div className="min-w-0 space-y-4">
            <div className="h-3 w-20 rounded-full bg-raised/80" />
            <div className="h-12 w-3/4 rounded-md bg-raised/80" />
            <div className="h-4 w-40 rounded-full bg-raised/60" />
            <div className="h-4 w-52 rounded-full bg-raised/60" />
            <div className="flex gap-3 pt-4">
              <div className="h-11 w-52 rounded-full bg-raised/80" />
              <div className="h-11 w-36 rounded-full bg-raised/60" />
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12 xl:gap-16">
          <div>
            <div className="h-9 w-32 rounded-md bg-raised/70" />

            <div className="mt-6 divide-y divide-line/60 border-y border-line/60">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 px-2 py-4 sm:gap-5">
                  <div className="h-3 w-5 rounded-full bg-raised/60" />
                  <div className="size-11 rounded border border-line/70 bg-raised/60 sm:size-12" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-1/2 rounded-full bg-raised/70" />
                    <div className="h-3 w-1/3 rounded-full bg-raised/50" />
                  </div>
                  <div className="size-8 rounded-full border border-line/70 bg-raised/50" />
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="h-[420px] rounded-2xl border border-line bg-ink-soft/70" />
          </div>
        </div>
      </div>
    </div>
  )
}
