/**
 * Soft ambient lighting and film grain. It sits behind all page content and
 * never moves faster than the eye can rest on.
 */
export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-ink">
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgba(214,199,165,0.085),transparent_58%)]" />

      <div className="absolute -top-1/4 left-1/2 h-[70vmax] w-[70vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(214,199,165,0.07),transparent_62%)] blur-3xl motion-safe:animate-drift-slow" />

      <div className="absolute -bottom-1/3 -left-1/4 h-[55vmax] w-[55vmax] rounded-full bg-[radial-gradient(circle,rgba(166,162,156,0.055),transparent_60%)] blur-3xl motion-safe:animate-drift-slower" />

      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_50%,transparent_55%,rgba(0,0,0,0.72)_100%)]" />

      <div className="grain-layer absolute inset-0 mix-blend-soft-light" />
    </div>
  )
}
