import { cn } from '@/lib/utils'
import type { MockChapter } from '../data/chapters'

interface ChapterNavProps {
  chapters: readonly MockChapter[]
  activeId: string
  solid: boolean
  onSelect: (id: string) => void
}

/**
 * Sticky section nav — numbers only (1…9 content chapters; title unnumbered
 * and omitted). Scroll-spy active underline; click smooth-scrolls.
 * Dark luxury; mobile wraps / scrolls horizontally.
 */
export function ChapterNav({
  chapters,
  activeId,
  solid,
  onSelect,
}: ChapterNavProps) {
  const numbered = chapters.filter(
    (ch): ch is MockChapter & { number: number } => ch.number != null,
  )

  return (
    <nav
      className={cn(
        'fixed top-0 right-0 left-0 z-50 transition-[background,border-color,backdrop-filter] duration-500',
        solid
          ? 'border-b border-aero-ivory/8 bg-aero-void/88 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent',
      )}
      aria-label="Navigare secțiuni"
      data-testid="chapter-nav"
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-3 md:gap-4 md:px-8">
        <p className="font-display shrink-0 text-[13px] font-normal tracking-normal text-aero-mist/80">
          Aerodinamică Activă
        </p>

        <ul
          className="scrollbar-none flex max-w-[min(100%,52rem)] flex-wrap justify-end gap-x-0.5 gap-y-1 overflow-x-auto md:flex-nowrap md:gap-0 md:overflow-visible"
          role="list"
        >
          {numbered.map((ch) => {
            const active = activeId === ch.id
            return (
              <li key={ch.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onSelect(ch.id)}
                  aria-current={active ? 'true' : undefined}
                  aria-label={`Secțiunea ${ch.number}`}
                  data-testid={`nav-${ch.id}`}
                  className={cn(
                    'font-ui relative flex min-w-[1.75rem] items-center justify-center px-2 py-2 text-[12px] tracking-[0.08em] tabular-nums transition-colors md:min-w-[2rem] md:px-2.5 md:text-[13px]',
                    active
                      ? 'text-aero-ivory'
                      : 'text-aero-mist/45 hover:text-aero-mist/80',
                  )}
                >
                  {ch.number}
                  <span
                    className={cn(
                      'absolute right-2 bottom-0 left-2 h-px origin-left bg-aero-amr transition-transform duration-300',
                      active ? 'scale-x-100' : 'scale-x-0',
                    )}
                    aria-hidden
                  />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
