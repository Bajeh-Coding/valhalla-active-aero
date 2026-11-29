import type { MockChapter } from '../data/chapters'

interface ChapterMediaProps {
  chapter: MockChapter
  /** Cap 01 lands first after splash — load eagerly as LCP. */
  priority?: boolean
  /**
   * Cap 1 A3 title screen: absolute inset media filling the 100dvh section
   * (not a short aspect band above body copy).
   */
  fillViewport?: boolean
}

/** Full-bleed cinematic Valhalla plane — one image per chapter. */
export function ChapterMedia({
  chapter,
  priority = false,
  fillViewport = false,
}: ChapterMediaProps) {
  const bandClass = fillViewport
    ? 'absolute inset-0 h-full w-full'
    : 'relative aspect-[16/10] w-full md:aspect-[21/9]'

  // Cap 01 title media starts revealed (LCP). Later chapters enter via IO.
  const revealClass = priority
    ? 'chapter-reveal chapter-media-reveal is-revealed'
    : 'chapter-reveal chapter-media-reveal'

  const veilClass = fillViewport
    ? 'absolute inset-0 bg-[linear-gradient(180deg,rgba(5,7,10,0.28)_0%,transparent_22%,transparent_48%,rgba(5,7,10,0.45)_68%,rgba(5,7,10,0.88)_86%,rgba(5,7,10,0.96)_100%)]'
    : 'absolute inset-0 bg-gradient-to-t from-aero-void via-aero-void/25 to-transparent'

  return (
    <div className={`overflow-hidden ${revealClass} ${bandClass}`}>
      <img
        src={chapter.image.src}
        alt=""
        className="chapter-parallax h-full w-full scale-105 object-cover"
        style={{ objectPosition: chapter.image.objectPosition ?? '50% 45%' }}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
      />
      <div className={veilClass} />
    </div>
  )
}
