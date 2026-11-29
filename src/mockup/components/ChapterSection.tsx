import type { CSSProperties } from 'react'
import type { MockChapter } from '../data/chapters'
import { Cap05SimulatorSlot } from './Cap05SimulatorSlot'
import { AeroSurfaces } from './AeroSurfaces'
import { GuideChart } from './GuideCharts'
import { GuideDiagram } from './GuideDiagrams'
import { ChapterMedia } from './ChapterMedia'
import { NurburgringLapSim } from './NurburgringLapSim'

interface ChapterSectionProps {
  chapter: MockChapter
  /** First chapter after splash — eager LCP media. */
  priorityMedia?: boolean
}

export function ChapterSection({
  chapter,
  priorityMedia = false,
}: ChapterSectionProps) {
  /** Unnumbered cinema title page — no lime number, no body copy. */
  const titleOnly = chapter.number == null
  const displayNumber = chapter.number
  const n =
    displayNumber == null ? '' : String(displayNumber).padStart(2, '0')
  /** First content chapter (01): no «Kamm» (or other) label under the title. */
  const hideLabel = titleOnly || displayNumber === 1
  const hasDof = !titleOnly && Boolean(chapter.dofBreakdown?.length)
  const hasSpecs = !titleOnly && Boolean(chapter.specs?.rows.length)
  const hasModeColumns = !titleOnly && Boolean(chapter.modeColumns?.length)
  const hasEquations = !titleOnly && Boolean(chapter.equations?.length)
  const hasFigure = !titleOnly && Boolean(chapter.figure)
  const hasDiagrams = !titleOnly && Boolean(chapter.diagrams?.length)
  const hasKpi = !titleOnly && Boolean(chapter.kpiTable?.rows.length)
  const hasRefs = !titleOnly && Boolean(chapter.references?.length)
  const hasSimulator = !titleOnly && Boolean(chapter.simulator)
  const hasSummary = !titleOnly && Boolean(chapter.summary?.length)
  const hasBullets = !titleOnly && Boolean(chapter.bullets?.length)
  /** Valhalla serie — content left / official aero surfaces panel right. */
  const hasSurfaces = !titleOnly && Boolean(chapter.surfaces?.length)
  /** Cap 5 nurburgring — content left / dual-car lap sim right. */
  const hasLapSim = !titleOnly && Boolean(chapter.lapSim)
  const titleWidth =
    displayNumber != null && displayNumber >= 1 && displayNumber <= 9
      ? 'max-w-[920px]'
      : 'max-w-[640px]'

  /** Fixed stagger indices (no render-time mutation — Strict Mode safe). */
  const bodyBase = hideLabel ? 2 : 3
  const ri = {
    number: 0,
    headline: 1,
    label: 2,
    bullets: bodyBase,
    equations: bodyBase,
    summary: bodyBase,
    dof: bodyBase + 1,
    specs: bodyBase + 2,
    modes: bodyBase + 1,
    kpi: bodyBase,
    refs: bodyBase + 1,
  } as const
  const revealStyle = (i: number): CSSProperties =>
    ({ ['--reveal-i' as string]: i })

  if (titleOnly) {
    return (
      <section
        id={`chapter-${chapter.id}`}
        data-chapter-id={chapter.id}
        data-testid={`chapter-${chapter.id}`}
        className="chapter-section chapter-section--title-screen relative overflow-hidden scroll-mt-16"
      >
        <ChapterMedia
          chapter={chapter}
          priority={priorityMedia}
          fillViewport
        />
        <div className="relative z-10 flex h-full flex-col justify-end">
          <div className="chapter-reveal chapter-reveal-stagger mx-auto w-full max-w-[1120px] px-6 pb-14 text-center md:px-10 md:pb-16">
            <h2
              className="chapter-reveal-item font-display text-[clamp(1.75rem,2.7vw,2.625rem)] leading-[1.2] font-normal tracking-normal text-aero-ivory [text-shadow:0_2px_28px_rgba(5,7,10,0.55)]"
              style={revealStyle(0)}
            >
              {chapter.headline}
            </h2>
            <p
              className="chapter-reveal-item font-ui luxury-pulse mt-7 text-[11px] font-medium tracking-[0.28em] text-aero-mist/70 uppercase"
              style={revealStyle(1)}
              data-testid={`chapter-${chapter.id}-scroll-hint`}
            >
              Derulează
            </p>
          </div>
        </div>
      </section>
    )
  }

  const mainColumn = (
    <>
      <div
        className={`chapter-reveal chapter-reveal-stagger ${hasSurfaces ? '' : titleWidth}`}
      >
        <p
          className="chapter-reveal-item font-display text-sm font-normal tracking-normal text-aero-lime/85"
          style={revealStyle(ri.number)}
        >
          {n}
        </p>
        <h2
          className="chapter-reveal-item font-display mt-3 text-[clamp(1.75rem,3.8vw,3rem)] leading-[1.15] font-normal tracking-normal text-aero-ivory"
          style={revealStyle(ri.headline)}
        >
          {chapter.headline}
        </h2>
        {!hideLabel ? (
          <p
            className="chapter-reveal-item font-ui mt-4 text-[12px] font-medium tracking-[0.55px] text-aero-mist/60 uppercase"
            style={revealStyle(ri.label)}
          >
            {chapter.label}
          </p>
        ) : null}

        {hasBullets ? (
          <ul
            className="chapter-reveal-item mt-8 max-w-[720px] space-y-3"
            style={revealStyle(ri.bullets)}
            data-testid={`chapter-${chapter.id}-bullets`}
          >
            {chapter.bullets.map((line) => (
              <li
                key={line.slice(0, 64)}
                className="font-ui flex gap-3 text-base leading-relaxed tracking-[0.35px] text-aero-mist/90 md:text-lg"
              >
                <span
                  className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-aero-amr"
                  aria-hidden
                />
                <span className="whitespace-pre-line">{line}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {hasEquations ? (
          <ul
            className="chapter-reveal-item mt-8 max-w-[640px] space-y-2 border-t border-aero-ivory/10 pt-6"
            style={revealStyle(ri.equations)}
            data-testid={`chapter-${chapter.id}-equations`}
            aria-label="Ecuații"
          >
            {chapter.equations!.map((eq) => (
              <li
                key={eq}
                className="font-mono text-sm tracking-normal text-aero-lime/90 md:text-base"
              >
                {eq}
              </li>
            ))}
          </ul>
        ) : null}

        {hasSummary && !hasBullets ? (
          <ol
            className="chapter-reveal-item mt-10 max-w-[720px] space-y-3"
            style={revealStyle(ri.summary)}
            data-testid={`chapter-${chapter.id}-summary`}
          >
            {chapter.summary!.map((line, i) => (
              <li
                key={i}
                className="font-ui text-[13px] leading-relaxed tracking-[0.4px] text-aero-mist/75 md:text-sm"
              >
                {line}
              </li>
            ))}
          </ol>
        ) : null}

        {hasDof ? (
          <ul
            className="chapter-reveal-item mt-10 max-w-[640px] space-y-3 border-t border-aero-ivory/10 pt-8"
            style={revealStyle(ri.dof)}
            aria-label="Distribuție 14 DOF"
            data-testid={`chapter-${chapter.id}-dof`}
          >
            {chapter.dofBreakdown!.map((item) => (
              <li
                key={item.dof + item.detail}
                className="flex gap-4 items-baseline"
              >
                <span className="font-display shrink-0 text-sm tracking-normal text-aero-lime/85">
                  {item.dof}
                </span>
                <span className="font-ui text-sm leading-relaxed tracking-[0.55px] text-aero-mist/80">
                  {item.detail}
                </span>
              </li>
            ))}
          </ul>
        ) : null}

        {hasSpecs ? (
          <div
            className="chapter-reveal-item mt-10 max-w-[720px] border-t border-aero-ivory/10 pt-8"
            style={revealStyle(ri.specs)}
            data-testid={`chapter-${chapter.id}-specs`}
          >
            <p className="font-ui mb-5 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
              {chapter.specs!.caption}
            </p>
            <table className="w-full border-collapse text-left">
              <tbody>
                {chapter.specs!.rows.map((row) => (
                  <tr
                    key={row.parameter}
                    className="border-b border-aero-ivory/8 last:border-b-0"
                  >
                    <th
                      scope="row"
                      className="font-ui py-2.5 pr-4 text-[12px] font-medium tracking-[0.55px] text-aero-mist/65"
                    >
                      {row.parameter}
                    </th>
                    <td className="font-display py-2.5 text-sm font-normal tracking-normal text-aero-ivory">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {hasModeColumns ? (
          <div
            className="chapter-reveal-item mt-12 max-w-[1000px] border-t border-aero-ivory/10 pt-8"
            style={revealStyle(ri.modes)}
            data-testid={`chapter-${chapter.id}-modes`}
          >
            <p className="font-ui mb-6 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
              Tabel comparativ — 3 moduri de funcționare
            </p>
            <div className="grid gap-8 md:grid-cols-3">
              {chapter.modeColumns!.map((col) => (
                <div key={col.id} className="min-w-0">
                  <p className="font-display text-lg font-normal tracking-normal text-aero-ivory">
                    {col.title}
                  </p>
                  <p className="font-ui mt-4 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
                    Configurație Hardware
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {col.hardware.map((line) => (
                      <li
                        key={line}
                        className="font-ui text-sm leading-relaxed tracking-[0.35px] text-aero-mist/85"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                  <p className="font-ui mt-4 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
                    Condiții Activare
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {col.activation.map((line) => (
                      <li
                        key={line}
                        className="font-ui text-sm leading-relaxed tracking-[0.35px] text-aero-mist/85"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                  <p className="font-ui mt-4 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
                    Efect Dinamic
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {col.effect.map((line) => (
                      <li
                        key={line}
                        className="font-ui text-sm leading-relaxed tracking-[0.35px] text-aero-mist/85"
                      >
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {hasKpi ? (
          <div
            className="chapter-reveal-item mt-10 max-w-[800px] border-t border-aero-ivory/10 pt-8"
            style={revealStyle(ri.kpi)}
            data-testid={`chapter-${chapter.id}-kpi`}
          >
            <p className="font-ui mb-5 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
              {chapter.kpiTable!.caption}
            </p>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-aero-ivory/15">
                  <th className="font-ui py-2 pr-4 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
                    Indicator
                  </th>
                  <th className="font-ui py-2 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
                    Valoare
                  </th>
                </tr>
              </thead>
              <tbody>
                {chapter.kpiTable!.rows.map((row) => (
                  <tr
                    key={row.indicator}
                    className="border-b border-aero-ivory/8 last:border-b-0"
                  >
                    <th
                      scope="row"
                      className="font-ui py-2.5 pr-4 text-[12px] font-medium tracking-[0.55px] text-aero-mist/65"
                    >
                      {row.indicator}
                    </th>
                    <td className="font-display py-2.5 text-sm font-normal tracking-normal text-aero-ivory">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {hasRefs ? (
          <div
            className="chapter-reveal-item mt-10 max-w-[720px] border-t border-aero-ivory/10 pt-8"
            style={revealStyle(ri.refs)}
            data-testid={`chapter-${chapter.id}-references`}
          >
            <p className="font-ui mb-4 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
              Referințe Cheie
            </p>
            <ul className="space-y-2">
              {chapter.references!.map((ref) => (
                <li
                  key={ref}
                  className="font-ui text-[13px] leading-relaxed tracking-[0.35px] text-aero-mist/75"
                >
                  {ref}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {hasDiagrams
        ? chapter.diagrams!.map((id) => <GuideDiagram key={id} id={id} />)
        : null}

      {/* Cap 05: simulator after mode table + state-machine diagram — dedicated slot file. */}
      {hasSimulator ? <Cap05SimulatorSlot /> : null}
    </>
  )

  const figureBlock = hasFigure ? (
    <GuideChart
      id={chapter.figure!.chartId}
      caption={chapter.figure!.caption}
      chapterId={chapter.id}
    />
  ) : null

  return (
    <section
      id={`chapter-${chapter.id}`}
      data-chapter-id={chapter.id}
      data-testid={`chapter-${chapter.id}`}
      className="chapter-section relative scroll-mt-16 border-t border-aero-ivory/6"
    >
      <ChapterMedia chapter={chapter} priority={priorityMedia} />

      <div className="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24">
        {hasSurfaces ? (
          <>
            {/*
              Cap 07: guide left (sticky) + official aero surfaces right.
              Chart stays OUT of this grid so the surface rail finishes first —
              downforce chart never traps inside / overlaps the scroll panel.
            */}
            <div
              className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-14"
              data-testid={`chapter-${chapter.id}-aero-rail`}
            >
              <div className="min-w-0 lg:col-span-7 lg:sticky lg:top-24 lg:self-start">
                {mainColumn}
              </div>
              <div className="min-w-0 lg:col-span-5">
                <AeroSurfaces
                  surfaces={chapter.surfaces!}
                  chapterId={chapter.id}
                />
              </div>
            </div>
            {figureBlock}
          </>
        ) : hasLapSim ? (
          <>
            {/*
              Cap 5: DIL prose left (sticky) + Nordschleife dual-car lap sim right.
              Figura 6.1 chart stays below the rail.
            */}
            <div
              className="grid items-start gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-14"
              data-testid={`chapter-${chapter.id}-lap-rail`}
            >
              <div className="min-w-0 lg:col-span-6 lg:sticky lg:top-24 lg:self-start">
                {mainColumn}
              </div>
              <div className="min-w-0 lg:col-span-6">
                <NurburgringLapSim />
              </div>
            </div>
            {figureBlock}
          </>
        ) : (
          <>
            {mainColumn}
            {figureBlock}
          </>
        )}
      </div>
    </section>
  )
}
