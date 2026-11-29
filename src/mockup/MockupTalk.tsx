import { useCallback, useEffect, useRef, useState } from 'react'
import { ChapterNav } from './components/ChapterNav'
import { ChapterSection } from './components/ChapterSection'
import { MOCK_CHAPTERS } from './data/chapters'

const FIRST_CHAPTER_ID = MOCK_CHAPTERS[0]?.id ?? ''

interface MockupTalkProps {
  /** True once BootSplash has revealed this shell (exit crossfade). */
  ready?: boolean
}

/**
 * Luxury scientific presentation — unnumbered cinema title + content 1–9
 * (simulator inside content Cap 4 / state-machine). Lands on the title page
 * after boot splash. Motions: spectacular opacity/blur/Y + clip wipe +
 * staggered title/body + media parallax on scroll; number nav; reduced-motion
 * = instant.
 */
export function MockupTalk({ ready = false }: MockupTalkProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [activeId, setActiveId] = useState(FIRST_CHAPTER_ID)
  const [navSolid, setNavSolid] = useState(false)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const sections = Array.from(
      root.querySelectorAll<HTMLElement>('[data-chapter-id]'),
    )

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0),
          )
        const top = visible[0]
        if (top?.target instanceof HTMLElement) {
          const id = top.target.dataset.chapterId
          if (id) setActiveId(id)
        }
      },
      {
        root: null,
        // Tall Cap 5/6 rails need low thresholds so scroll-spy still lights
        // the active number when only a fraction of the section is on screen.
        rootMargin: '-18% 0px -48% 0px',
        threshold: [0, 0.05, 0.12, 0.25, 0.4],
      },
    )

    sections.forEach((s) => observer.observe(s))

    // Title page is the first viewport — solidify nav after leaving its media band.
    const onScroll = () => {
      setNavSolid(window.scrollY > window.innerHeight * 0.35)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let revealObserver: IntersectionObserver | undefined
    if (!reduced) {
      // threshold 0: any visible pixel reveals. A tall Cap 08 title+charts
      // wrapper previously used 0.18 and never crossed that ratio in-viewport.
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.intersectionRatio > 0) {
              entry.target.classList.add('is-revealed')
              revealObserver?.unobserve(entry.target)
            }
          })
        },
        { threshold: [0, 0.01, 0.1], rootMargin: '0px 0px -4% 0px' },
      )
      root.querySelectorAll('.chapter-reveal').forEach((el) => {
        revealObserver!.observe(el)
      })
    } else {
      root.querySelectorAll('.chapter-reveal').forEach((el) => {
        el.classList.add('is-revealed')
      })
    }

    return () => {
      observer.disconnect()
      revealObserver?.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // After splash reveal, ensure title body is visible (IO may miss while shell was opacity 0).
  useEffect(() => {
    if (!ready) return
    const root = rootRef.current
    if (!root) return
    const first = root.querySelector<HTMLElement>(
      `[data-chapter-id="${FIRST_CHAPTER_ID}"]`,
    )
    first?.querySelectorAll('.chapter-reveal').forEach((el) => {
      el.classList.add('is-revealed')
    })
    if (window.scrollY < 8) {
      setActiveId(FIRST_CHAPTER_ID)
    }
  }, [ready])

  const onSelect = useCallback((id: string) => {
    const section = document.getElementById(`chapter-${id}`)
    if (!section) return
    // Nav jumps land on full-bleed media; force-reveal body so Cap 07/08
    // never sit as an invisible black void under the banner.
    section.querySelectorAll('.chapter-reveal').forEach((el) => {
      el.classList.add('is-revealed')
    })
    setActiveId(id)
    section.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  return (
    <div
      ref={rootRef}
      className="relative bg-aero-void"
      data-testid="mockup-talk"
    >
      <ChapterNav
        chapters={MOCK_CHAPTERS}
        activeId={activeId}
        solid={navSolid}
        onSelect={onSelect}
      />

      <main>
        {MOCK_CHAPTERS.map((chapter, index) => (
          <ChapterSection
            key={chapter.id}
            chapter={chapter}
            priorityMedia={index === 0}
          />
        ))}
      </main>

      <footer className="border-t border-aero-ivory/8 px-6 py-12 md:px-10">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <p className="font-display text-sm font-light tracking-[0.24em] text-aero-mist/50 uppercase">
            Aerodinamică Activă
          </p>
          <p className="font-ui text-[10px] tracking-[0.2em] text-aero-mist/40 uppercase">
            titlu + 9 secțiuni · ghid prezentare · simulator în 04
          </p>
        </div>
      </footer>
    </div>
  )
}
