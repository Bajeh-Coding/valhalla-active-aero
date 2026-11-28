import { useEffect, useState } from 'react'

/** Exact hero supporting line — keep in sync with product copy. */
export const HERO_SUPPORTING_LINE =
  'De la modelul 14 DOF la controlul în timp real — un fir narativ despre forța aerului ca limbaj de performanță.'

const CHAR_MS = 28
/** Wait for title reveal (~1.1s) after the talk is shown before typing. */
const START_DELAY_MS = 900

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

interface HeroTypewriterProps {
  /** True once BootSplash has revealed the main talk (exit crossfade). */
  ready?: boolean
}

/**
 * Terminal-style typewriter for the hero line under the title.
 * Starts only after boot splash completes — delete this file + Hero wiring to revert.
 */
export function HeroTypewriter({ ready = false }: HeroTypewriterProps) {
  const [visible, setVisible] = useState(0)
  const [done, setDone] = useState(false)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (!ready) {
      setVisible(0)
      setDone(false)
      return
    }

    if (reduced) {
      setVisible(HERO_SUPPORTING_LINE.length)
      setDone(true)
      return
    }

    let charIndex = 0
    let intervalId = 0
    const startId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        charIndex += 1
        setVisible(charIndex)
        if (charIndex >= HERO_SUPPORTING_LINE.length) {
          window.clearInterval(intervalId)
          setDone(true)
        }
      }, CHAR_MS)
    }, START_DELAY_MS)

    return () => {
      window.clearTimeout(startId)
      window.clearInterval(intervalId)
    }
  }, [ready, reduced])

  const shown = HERO_SUPPORTING_LINE.slice(0, visible)

  return (
    <p
      className="hero-typewriter font-ui mt-6 max-w-[42ch] text-base font-normal leading-relaxed tracking-[0.55px] text-aero-mist/90 md:text-lg"
      data-testid="hero-typewriter"
      aria-label={HERO_SUPPORTING_LINE}
    >
      <span aria-hidden>{shown}</span>
      {!reduced && ready && !done ? (
        <span className="hero-typewriter-cursor" aria-hidden />
      ) : null}
    </p>
  )
}
