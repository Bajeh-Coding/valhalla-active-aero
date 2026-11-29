import { useEffect, useId, useRef, useState } from 'react'
import { Cap03DofViewer } from './Cap03DofViewer'

type HotspotId =
  | 'monocoque'
  | 'susp-front'
  | 'susp-rear'
  | 'wheel-front'
  | 'wheel-rear'

interface Hotspot {
  id: HotspotId
  /** Percent of viewer width (0–100). Fixed Cap2 side cam: nose toward screen left. */
  x: number
  /** Percent of viewer height (0–100). */
  y: number
  label: string
  dof: string
  detail: string
  photo: string
  photoAlt: string
}

/**
 * Hotspot layout for fixed Cap 02 side profile (camera on +X; GLB nose screen-left).
 * Guide fidelity only — 6 / 4 / 4 DOF copy unchanged from Slide 3.
 *
 * Photos: official astonmartin.com Valhalla brochure / model media
 * (wheel, Bilstein spring-damper, carbon fibre monocoque tub).
 */
const HOTSPOTS: readonly Hotspot[] = [
  {
    id: 'monocoque',
    x: 50,
    y: 42,
    label: 'Monococă',
    dof: '6 DOF',
    detail: 'Șasiu — translații x, y, z + rotații roll, pitch, yaw',
    photo: '/images/am-official/am-ch02-monocoque.jpg',
    photoAlt: 'Monococă carbon fibre Valhalla — tub AMPT',
  },
  {
    id: 'susp-front',
    x: 29,
    y: 50,
    label: 'Suspensie față',
    dof: '4 DOF',
    detail: 'Cursa verticală a suspensiilor la fiecare roată (1 DOF × 4)',
    photo: '/images/am-official/am-ch02-suspension.jpg',
    photoAlt: 'Arcuri și amortizoare Valhalla — ansamblu Bilstein DTX',
  },
  {
    id: 'susp-rear',
    x: 71,
    y: 52,
    label: 'Suspensie spate',
    dof: '4 DOF',
    detail: 'Cursa verticală a suspensiilor la fiecare roată (1 DOF × 4)',
    photo: '/images/am-official/am-ch02-suspension.jpg',
    photoAlt: 'Arcuri și amortizoare Valhalla — ansamblu Bilstein DTX',
  },
  {
    id: 'wheel-front',
    x: 26,
    y: 64,
    label: 'Roată față',
    dof: '4 DOF',
    detail: 'Dinamica de rotație și alunecarea longitudinală a roților (1 DOF × 4)',
    photo: '/images/am-official/am-ch02-wheel.jpg',
    photoAlt: 'Roată forjată Valhalla — jantă și frână carbon-ceramică',
  },
  {
    id: 'wheel-rear',
    x: 74,
    y: 64,
    label: 'Roată spate',
    dof: '4 DOF',
    detail: 'Dinamica de rotație și alunecarea longitudinală a roților (1 DOF × 4)',
    photo: '/images/am-official/am-ch02-wheel.jpg',
    photoAlt: 'Roată forjată Valhalla — jantă și frână carbon-ceramică',
  },
] as const

function HotspotButton({
  hotspot,
  active,
  onToggle,
}: {
  hotspot: Hotspot
  active: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      data-testid={`dof-hotspot-${hotspot.id}`}
      aria-expanded={active}
      aria-controls={`dof-popover-${hotspot.id}`}
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      className={[
        'font-ui absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center',
        'rounded-full border text-[15px] leading-none tracking-normal transition-all duration-300',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-aero-lime',
        active
          ? 'border-aero-lime bg-aero-lime text-aero-void scale-110'
          : 'border-aero-amr/70 bg-aero-ink/90 text-aero-ivory hover:border-aero-lime hover:text-aero-lime',
      ].join(' ')}
      style={{
        left: `${hotspot.x}%`,
        top: `${hotspot.y}%`,
      }}
      aria-label={`${hotspot.label}: ${hotspot.dof}`}
    >
      <span aria-hidden>{active ? '×' : '+'}</span>
    </button>
  )
}

/** Right-rail info panel — Cap 6 placement pattern (outside the viewer frame). */
function HotspotRailPanel({
  hotspot,
  onClose,
}: {
  hotspot: Hotspot
  onClose: () => void
}) {
  const titleId = useId()

  return (
    <aside
      id={`dof-popover-${hotspot.id}`}
      role="dialog"
      aria-labelledby={titleId}
      data-testid={`dof-popover-${hotspot.id}`}
      className={[
        'flex h-full min-h-0 flex-col overflow-hidden',
        'border border-aero-ivory/12 bg-aero-ink/97',
        'shadow-[0_20px_48px_rgb(0_0_0_/0.45)] backdrop-blur-md',
        // Mobile: fixed bottom sheet for readable body copy
        'fixed inset-x-3 bottom-3 top-auto z-40 max-h-[min(70vh,26rem)]',
        // lg+: sit in the right column (not absolute over the GLB)
        'lg:static lg:z-auto lg:max-h-none lg:shadow-none',
      ].join(' ')}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-aero-void sm:aspect-[5/3] lg:aspect-[16/10]">
        <img
          key={hotspot.photo}
          src={hotspot.photo}
          alt={hotspot.photoAlt}
          className="h-full w-full object-cover object-center"
          loading="eager"
          decoding="async"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-aero-ink/80 via-transparent to-transparent" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex items-baseline justify-between gap-3">
          <p
            id={titleId}
            className="font-ui text-[11px] font-medium tracking-[0.45px] text-aero-mist/75 uppercase sm:text-[12px]"
          >
            {hotspot.label}
          </p>
          <p className="font-display shrink-0 text-[18px] tracking-normal text-aero-lime sm:text-[20px]">
            {hotspot.dof}
          </p>
        </div>
        <p className="font-ui mt-2.5 text-[14px] leading-relaxed tracking-[0.25px] text-aero-ivory/92 sm:mt-3 sm:text-[15px] sm:leading-[1.65]">
          {hotspot.detail}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="font-ui mt-4 shrink-0 self-start text-[10px] tracking-[0.35em] text-aero-mist/55 uppercase transition-colors hover:text-aero-ivory lg:mt-auto lg:pt-4 sm:text-[11px]"
        >
          Închide
        </button>
      </div>
    </aside>
  )
}

function HotspotRailIdle() {
  return (
    <div
      className="hidden h-full min-h-[14rem] flex-col justify-center border border-dashed border-aero-ivory/10 bg-aero-ink/40 px-5 py-8 lg:flex"
      data-testid="dof-rail-idle"
      aria-hidden
    >
      <p className="font-ui text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
        Detaliu componentă
      </p>
      <p className="font-ui mt-3 text-[13px] leading-relaxed tracking-[0.35px] text-aero-mist/65">
        Apasă «+» pe monococă, suspensii sau roți pentru fotografie oficială
        Valhalla și explicația DOF.
      </p>
    </div>
  )
}

/** Cap 02 — Schemă 14 DOF pe Valhalla GLB (side view fix), cu hotspots + right rail. */
export function Dof14Diagram() {
  const [activeId, setActiveId] = useState<HotspotId | null>(null)
  const rootRef = useRef<HTMLElement>(null)
  const active = HOTSPOTS.find((h) => h.id === activeId) ?? null

  useEffect(() => {
    if (!activeId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeId])

  return (
    <figure
      ref={rootRef}
      className="mt-10 w-full border-t border-aero-ivory/10 pt-8"
      data-testid="diagram-dof14"
      onClick={() => setActiveId(null)}
    >
      <figcaption className="font-ui mb-5 flex flex-wrap items-end justify-between gap-3 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
        <span>Schemă — 14 grade de libertate (VI-CarRealTime)</span>
        <span className="tracking-[0.35px] text-aero-amr/80 normal-case">
          6 șasiu + 4 suspensii + 4 roți
        </span>
      </figcaption>

      {/* Cap 6 pattern: viewer left / dynamic info rail right (outside image box).
          items-start keeps the GLB frame height locked to aspect-ratio — never
          stretch to match the taller rail (that would drift % hotspot coords). */}
      <div
        className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-14"
        data-testid="dof14-rail"
      >
        <div className="min-w-0 lg:col-span-7">
          <div className="relative overflow-visible border border-aero-ivory/8 bg-gradient-to-b from-aero-ink to-aero-void">
            <Cap03DofViewer />

            {HOTSPOTS.map((h) => (
              <HotspotButton
                key={h.id}
                hotspot={h}
                active={activeId === h.id}
                onToggle={() =>
                  setActiveId((cur) => (cur === h.id ? null : h.id))
                }
              />
            ))}
          </div>
        </div>

        <div className="min-w-0 lg:col-span-5 lg:sticky lg:top-24 lg:self-start">
          {active ? (
            <HotspotRailPanel
              hotspot={active}
              onClose={() => setActiveId(null)}
            />
          ) : (
            <HotspotRailIdle />
          )}
        </div>
      </div>

      <p className="font-ui mt-4 text-[11px] tracking-[0.35px] text-aero-mist/50">
        Apasă «+» pe monococă, suspensii sau roți — Total = 6 + 4 + 4 = 14 DOF
      </p>
    </figure>
  )
}
