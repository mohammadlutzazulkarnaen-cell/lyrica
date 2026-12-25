import { useCallback, useState } from 'react'
import { AmbientBackground } from '@/components/common/AmbientBackground'
import { PageTransition } from '@/components/common/PageTransition'
import { AboutModal } from '@/components/landing/AboutModal'
import { Hero } from '@/components/landing/Hero'
import { SiteFooter } from '@/components/landing/SiteFooter'
import { SiteHeader } from '@/components/landing/SiteHeader'

export default function HomePage() {
  const [aboutOpen, setAboutOpen] = useState(false)

  const openAbout = useCallback(() => setAboutOpen(true), [])
  const closeAbout = useCallback(() => setAboutOpen(false), [])

  return (
    <>
      <AmbientBackground />
      <SiteHeader onAbout={openAbout} />

      <PageTransition className="relative flex min-h-svh flex-col overflow-hidden">
        <Hero />
        <SiteFooter />
      </PageTransition>

      <AboutModal open={aboutOpen} onClose={closeAbout} />
    </>
  )
}
