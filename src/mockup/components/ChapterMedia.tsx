import type { MockChapter } from '../data/chapters'

interface ChapterMediaProps {
  chapter: MockChapter
  /** Cap 01 lands first after splash — load eagerly as LCP. */
  priority?: boolean
}

/** Full-bleed cinematic Valhalla plane — one image per chapter. */
export function ChapterMedia({ chapter, priority = false }: ChapterMediaProps) {
  // Cap 01 (priority): shorter band so lime number + headline fit in the
  // first viewport after splash without scrolling.
  const bandClass = priority
    ? 'aspect-[16/9] max-h-[38vh] md:aspect-[2/1] md:max-h-[42vh]'
    : 'aspect-[16/10] md:aspect-[21/9]'

  // Cap 01 media starts revealed (LCP + title-first viewport). Later chapters
  // enter via the shared .chapter-reveal IntersectionObserver path.
  const revealClass = priority
    ? 'chapter-reveal chapter-media-reveal is-revealed'
    : 'chapter-reveal chapter-media-reveal'

  return (
    <div className={`relative w-full overflow-hidden ${revealClass} ${bandClass}`}>
      <img
        src={chapter.image.src}
        alt=""
        className="chapter-parallax h-full w-full scale-105 object-cover"
        style={{ objectPosition: chapter.image.objectPosition ?? '50% 45%' }}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-aero-void via-aero-void/25 to-transparent" />
    </div>
  )
}
