import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react'
import {
  ANIM_DURATION_S,
  CAR_COLORS,
  LAP_SCENARIOS,
  NORDSCHLEIFE_PATH,
  TRACK_ZONE_CALLOUTS,
  TRACK_ZONES,
  ZONE_COLORS,
  type LapScenarioId,
  buildTimeMap,
  formatLapTime,
  getScenario,
  progressAtTime,
  wallClockScale,
} from '../data/nurburgringLap'

type RunState = 'idle' | 'running' | 'finished'

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function useReducedMotion() {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false)
}

/** Sample zone stroke segments from the master path length. */
function ZoneStrokes({
  pathRef,
}: {
  pathRef: RefObject<SVGPathElement | null>
}) {
  const [segs, setSegs] = useState<
    {
      id: string
      kind: string
      dash: string
      offset: number
      color: string
      width: number
    }[]
  >([])

  useEffect(() => {
    const el = pathRef.current
    if (!el) return
    const len = el.getTotalLength()
    if (!len) return
    const next = TRACK_ZONES.map((z) => {
      const start = z.start * len
      const end = z.end * len
      const span = Math.max(0, end - start)
      const gap = Math.max(0, len - span)
      return {
        id: z.id,
        kind: z.kind,
        dash: `${span} ${gap}`,
        offset: -z.start * len,
        color: ZONE_COLORS[z.kind],
        width: 4.8 + 2.2 * (z.intensity ?? 1),
      }
    })
    setSegs(next)
  }, [pathRef])

  return (
    <>
      {segs.map((s) => (
        <path
          key={s.id}
          d={NORDSCHLEIFE_PATH}
          fill="none"
          stroke={s.color}
          strokeWidth={s.width}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={s.dash}
          strokeDashoffset={s.offset}
          opacity={s.kind === 'aerobrake' ? 0.88 : 0.8}
          className={`nurb-zone-${s.kind}`}
        />
      ))}
    </>
  )
}

function CarDot({
  pathRef,
  progress,
  color,
  label,
  testId,
}: {
  pathRef: RefObject<SVGPathElement | null>
  progress: number
  color: string
  label: string
  testId: string
}) {
  const [pt, setPt] = useState({ x: 347.0, y: 448.5, angle: 0 })

  useLayoutEffect(() => {
    const el = pathRef.current
    if (!el) return
    const len = el.getTotalLength()
    const d = Math.min(1, Math.max(0, progress)) * len
    const p = el.getPointAtLength(d)
    // Local samples for tangent + mild racing bias (cars only — path stroke stays clean).
    const back = el.getPointAtLength(Math.max(0, d - 8))
    const p2 = el.getPointAtLength(Math.min(len, d + 3))
    const fwd = el.getPointAtLength(Math.min(len, d + 8))
    const tx = p2.x - p.x
    const ty = p2.y - p.y
    const tLen = Math.hypot(tx, ty) || 1
    // Screen-left normal of travel
    const nx = ty / tLen
    const ny = -tx / tLen
    const ax = p.x - back.x
    const ay = p.y - back.y
    const bx = fwd.x - p.x
    const by = fwd.y - p.y
    const la = Math.hypot(ax, ay) || 1
    const lb = Math.hypot(bx, by) || 1
    const cross = (ax * by - ay * bx) / (la * lb)
    // Inside of turn = toward apex; clamp so we never invent wild offsets.
    const bias = Math.max(-1, Math.min(1, cross * 2.2)) * 5.5
    const angle = (Math.atan2(ty, tx) * 180) / Math.PI
    setPt({ x: p.x + nx * bias, y: p.y + ny * bias, angle })
  }, [pathRef, progress])

  return (
    <g
      data-testid={testId}
      transform={`translate(${pt.x} ${pt.y}) rotate(${pt.angle})`}
      aria-label={label}
    >
      <ellipse
        cx={0}
        cy={0}
        rx={14}
        ry={7}
        fill={color}
        stroke="#05070a"
        strokeWidth={1.75}
      />
      <circle cx={5} cy={0} r={2} fill="#f8f7f4" opacity={0.9} />
    </g>
  )
}

/**
 * Cap 5 right-rail — top-down Nordschleife dual-car lap simulation.
 * VI-Driver (grey) vs Pilot Uman DIL; zones = Valhalla DRS / MaxP / Aerobrake
 * on an FIA 24h / WTCR racing-line sector map.
 */
export function NurburgringLapSim() {
  const pathRef = useRef<SVGPathElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const startWallRef = useRef<number>(0)
  const reduced = useReducedMotion()

  const [scenarioId, setScenarioId] = useState<LapScenarioId>('pasiv-original')
  const [proMode, setProMode] = useState(false)
  const [runState, setRunState] = useState<RunState>('idle')
  const [simT, setSimT] = useState(0)

  const scenario = useMemo(() => getScenario(scenarioId), [scenarioId])
  const viMap = useMemo(() => buildTimeMap(scenario, 'vi'), [scenario])
  const dilMap = useMemo(() => buildTimeMap(scenario, 'dil'), [scenario])
  const scale = useMemo(() => wallClockScale(scenario), [scenario])

  const viProgress = progressAtTime(viMap, Math.min(simT, scenario.viTimeS))
  const dilProgress = progressAtTime(dilMap, Math.min(simT, scenario.dilTimeS))
  const viDone = simT >= scenario.viTimeS
  const dilDone = simT >= scenario.dilTimeS
  const bothDone = viDone && dilDone

  const stopRaf = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const tick = useCallback(
    (now: number) => {
      const elapsedWall = (now - startWallRef.current) / 1000
      const nextSim = Math.min(elapsedWall / scale, scenario.dilTimeS)
      setSimT(nextSim)
      if (nextSim >= scenario.dilTimeS) {
        setRunState('finished')
        rafRef.current = null
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    },
    [scale, scenario.dilTimeS],
  )

  const startRun = useCallback(() => {
    stopRaf()
    setSimT(0)
    if (reduced) {
      setSimT(scenario.dilTimeS)
      setRunState('finished')
      return
    }
    setRunState('running')
    startWallRef.current = performance.now()
    rafRef.current = requestAnimationFrame(tick)
  }, [reduced, scenario.dilTimeS, stopRaf, tick])

  const selectScenario = useCallback(
    (id: LapScenarioId) => {
      stopRaf()
      setScenarioId(id)
      setSimT(0)
      setRunState('idle')
    },
    [stopRaf],
  )

  useEffect(() => () => stopRaf(), [stopRaf])

  // Auto-restart mid-switch already handled; keep clocks honest when maps change mid-idle.
  useEffect(() => {
    if (runState === 'idle') setSimT(0)
  }, [scenarioId, runState])

  const showTimes = bothDone || runState === 'finished' || reduced

  return (
    <aside
      className="chapter-reveal min-w-0 overflow-x-hidden border-t border-aero-ivory/10 pt-8 lg:border-t-0 lg:border-l lg:border-aero-ivory/10 lg:pt-0 lg:pl-8"
      data-testid="nurburgring-lap-sim"
      aria-label="Simulare tur Nürburgring Nordschleife — VI-Driver vs Pilot Uman DIL"
    >
      <p className="font-ui text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
        Simulare tur · Nürburgring Nordschleife
      </p>
      <h3 className="font-display mt-3 text-[clamp(1.15rem,2vw,1.45rem)] leading-[1.2] font-normal tracking-normal text-aero-ivory">
        VI-Driver vs Pilot Uman DIL
      </h3>
      <p className="font-ui mt-3 text-[13px] leading-relaxed tracking-[0.35px] text-aero-mist/80 md:text-sm">
        Două mașini pe Nordschleife, pe o linie tip curse FIA (24h / WTCR — bias apex pe
        mașini). Zonele urmează Active Aero Valhalla: DRS pe run-uri plate (Schwedenkreuz,
        Döttinger), MaxP în complexe tehnice, Aerobrake pe frânările grele (Aremberg,
        Adenauer, Bergwerk, Hohenrain). Alege un scenariu DIL și rulează turul.
      </p>

      {/* Scenario picker */}
      <div
        className="mt-6 flex flex-col gap-2"
        role="tablist"
        aria-label="Scenarii DIL"
        data-testid="nurb-scenario-list"
      >
        {LAP_SCENARIOS.map((s) => {
          const active = s.id === scenarioId
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`nurb-scenario-${s.id}`}
              onClick={() => selectScenario(s.id)}
              className={`font-ui w-full border px-3 py-2.5 text-left text-[12px] tracking-[0.35px] transition-colors ${
                active
                  ? 'border-aero-amr bg-aero-amr/20 text-aero-ivory'
                  : 'border-aero-ivory/12 bg-transparent text-aero-mist/80 hover:border-aero-ivory/25 hover:text-aero-ivory'
              }`}
            >
              <span className="block font-medium tracking-[0.4px]">
                {s.label}
              </span>
              <span className="mt-1 block text-[11px] text-aero-mist/55">
                <span style={{ color: CAR_COLORS.vi }}>
                  {formatLapTime(s.viTimeS)}
                </span>
                {' · '}
                <span style={{ color: CAR_COLORS.dil }}>
                  {formatLapTime(s.dilTimeS)}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          data-testid="nurb-run"
          onClick={startRun}
          className="font-ui border border-aero-lime/50 bg-aero-lime/10 px-4 py-2 text-[11px] font-medium tracking-[0.55px] text-aero-lime uppercase transition-colors hover:bg-aero-lime/20"
        >
          {runState === 'running'
            ? 'Repornește'
            : runState === 'finished'
              ? 'Repornește'
              : 'Rulează turul'}
        </button>
        <span
          className="font-ui text-[11px] tracking-[0.4px] text-aero-mist/50"
          data-testid="nurb-run-state"
          data-state={runState}
        >
          {reduced
            ? 'Mișcare redusă — timpi afișați la rulare'
            : runState === 'running'
              ? `Tur în curs · ~${ANIM_DURATION_S}s`
              : runState === 'finished'
                ? 'Tur finalizat'
                : 'În așteptare'}
        </span>
        <button
          type="button"
          data-testid="nurb-pro-mode-toggle"
          aria-pressed={proMode}
          onClick={() => setProMode((v) => !v)}
          className={`font-ui border px-3 py-2 text-[10px] tracking-[0.55px] uppercase transition-colors ${
            proMode
              ? 'border-aero-amr bg-aero-amr/20 text-aero-ivory'
              : 'border-aero-ivory/20 text-aero-mist/70 hover:border-aero-ivory/35 hover:text-aero-ivory'
          }`}
        >
          {proMode ? 'Mod detaliat activ' : 'Mod detaliat / sectoare'}
        </button>
      </div>

      {/* Track stage */}
      <div
        className="nurb-track-stage relative mt-6 max-w-full overflow-hidden bg-aero-ink"
        data-testid="nurb-track-stage"
      >
        {/* PCB-ish atmosphere */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          aria-hidden
          style={{
            backgroundImage: `
              radial-gradient(ellipse 70% 50% at 70% 30%, rgb(0 102 94 / 0.18), transparent 60%),
              linear-gradient(rgb(248 247 244 / 0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgb(248 247 244 / 0.03) 1px, transparent 1px)
            `,
            backgroundSize: 'auto, 28px 28px, 28px 28px',
          }}
        />

        <svg
          viewBox="0 0 840 620"
          className="relative z-[1] h-auto w-full"
          role="img"
          aria-label="Nürburgring Nordschleife — vedere de sus"
          data-testid="nurb-track-svg"
        >
          <title>
            Nürburgring Nordschleife — linie tip FIA 24h/WTCR, zone Valhalla DRS
            / MaxP / Aerobrake
          </title>

          {/* Soft track glow */}
          <path
            d={NORDSCHLEIFE_PATH}
            fill="none"
            stroke="rgb(248 247 244 / 0.08)"
            strokeWidth={14}
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Zone highlights */}
          <ZoneStrokes pathRef={pathRef} />

          {/* Main track line */}
          <path
            ref={pathRef}
            d={NORDSCHLEIFE_PATH}
            fill="none"
            stroke="rgb(248 247 244 / 0.72)"
            strokeWidth={2.25}
            strokeLinejoin="round"
            strokeLinecap="round"
            data-testid="nurb-track-path"
          />

          {/* Start / Finish mark — Nordschleife path origin */}
          <g transform="translate(347 448.5)" data-testid="nurb-start-finish">
            <line
              x1={-10}
              y1={8}
              x2={10}
              y2={-8}
              stroke="#c4df00"
              strokeWidth={2}
            />
            <text
              x={14}
              y={18}
              fill="rgb(196 223 0 / 0.75)"
              fontSize={11}
              fontFamily="AstonMartinSans, sans-serif"
              letterSpacing={0.6}
            >
              Start / Finish
            </text>
          </g>

          {/* Landmark ticks — Nordschleife sector anchors */}
          <text
            x={188}
            y={500}
            fill="rgb(160 170 180 / 0.85)"
            fontSize={10}
            fontFamily="AstonMartinSans, sans-serif"
          >
            Flugplatz
          </text>
          <text
            x={152}
            y={308}
            fill="rgb(210 78 63 / 0.9)"
            fontSize={10}
            fontFamily="AstonMartinSans, sans-serif"
          >
            Aremberg
          </text>
          <text
            x={250}
            y={95}
            fill="rgb(210 78 63 / 0.9)"
            fontSize={10}
            fontFamily="AstonMartinSans, sans-serif"
          >
            Adenauer
          </text>
          <text
            x={568}
            y={92}
            fill="rgb(210 78 63 / 0.9)"
            fontSize={10}
            fontFamily="AstonMartinSans, sans-serif"
          >
            Karussell
          </text>
          <text
            x={628}
            y={228}
            fill="rgb(53 173 116 / 0.95)"
            fontSize={10}
            fontFamily="AstonMartinSans, sans-serif"
          >
            Pflanzgarten
          </text>
          <text
            x={448}
            y={360}
            fill="rgb(53 173 116 / 0.95)"
            fontSize={10}
            fontFamily="AstonMartinSans, sans-serif"
          >
            Döttinger Höhe
          </text>

          {proMode && (
            <g data-testid="nurb-pro-overlay">
              {TRACK_ZONE_CALLOUTS.map((c) => (
                <g key={c.zoneId} transform={`translate(${c.x} ${c.y})`}>
                  <circle
                    r={2.8}
                    fill={ZONE_COLORS[c.kind]}
                    opacity={0.95}
                  />
                  <text
                    x={c.anchor === 'end' ? -8 : 8}
                    y={-5}
                    fill={
                      c.kind === 'aerobrake'
                        ? 'rgb(220 120 108 / 0.98)'
                        : c.kind === 'maxp'
                          ? 'rgb(210 230 80 / 0.98)'
                          : 'rgb(112 224 162 / 0.98)'
                    }
                    fontSize={9}
                    textAnchor={c.anchor ?? 'start'}
                    fontFamily="AstonMartinSans, sans-serif"
                    letterSpacing={0.35}
                    style={{ paintOrder: 'stroke', stroke: 'rgb(5 7 10 / 0.85)', strokeWidth: 2.4 }}
                  >
                    {c.shortLabel}
                  </text>
                </g>
              ))}
            </g>
          )}

          <CarDot
            pathRef={pathRef}
            progress={viProgress}
            color={CAR_COLORS.vi}
            label="VI-Driver"
            testId="nurb-car-vi"
          />
          <CarDot
            pathRef={pathRef}
            progress={dilProgress}
            color={CAR_COLORS.dil}
            label="Pilot Uman DIL"
            testId="nurb-car-dil"
          />
        </svg>
      </div>

      {/* Legend + live / final times */}
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        <span className="font-ui flex items-center gap-2 text-[11px] tracking-[0.4px] text-aero-mist/65">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: CAR_COLORS.vi }}
          />
          VI-Driver
        </span>
        <span className="font-ui flex items-center gap-2 text-[11px] tracking-[0.4px] text-aero-mist/65">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: CAR_COLORS.dil }}
          />
          Pilot Uman DIL
        </span>
        <span className="font-ui flex items-center gap-2 text-[11px] tracking-[0.4px] text-aero-mist/65">
          <span className="inline-block h-1.5 w-4 bg-[#35ad74]" />
          DRS
        </span>
        <span className="font-ui flex items-center gap-2 text-[11px] tracking-[0.4px] text-aero-mist/65">
          <span className="inline-block h-1.5 w-4 bg-[#c4df00]" />
          MaxP
        </span>
        <span className="font-ui flex items-center gap-2 text-[11px] tracking-[0.4px] text-aero-mist/65">
          <span className="inline-block h-1.5 w-4 bg-[#d24e3f]" />
          Aerobrake
        </span>
        <span className="font-ui flex items-center gap-2 text-[11px] tracking-[0.4px] text-aero-mist/65">
          <span className="inline-block h-2 w-2 rounded-full border border-aero-ivory/40" />
          Mod detaliat: etichete zone
        </span>
      </div>

      <div
        className="mt-5 grid grid-cols-2 gap-4 border-t border-aero-ivory/10 pt-4"
        data-testid="nurb-times"
        data-finished={showTimes ? 'true' : 'false'}
      >
        <div>
          <p className="font-ui text-[10px] tracking-[0.55px] text-aero-mist/45 uppercase">
            VI-Driver
          </p>
          <p
            className="font-display mt-1 text-xl tracking-normal"
            style={{ color: CAR_COLORS.vi }}
            data-testid="nurb-time-vi"
          >
            {showTimes || viDone
              ? formatLapTime(scenario.viTimeS)
              : runState === 'running'
                ? formatLapTime(Math.min(simT, scenario.viTimeS))
                : '—'}
          </p>
        </div>
        <div>
          <p className="font-ui text-[10px] tracking-[0.55px] text-aero-mist/45 uppercase">
            Pilot Uman DIL
          </p>
          <p
            className="font-display mt-1 text-xl tracking-normal"
            style={{ color: CAR_COLORS.dil }}
            data-testid="nurb-time-dil"
          >
            {showTimes || dilDone
              ? formatLapTime(scenario.dilTimeS)
              : runState === 'running'
                ? formatLapTime(Math.min(simT, scenario.dilTimeS))
                : '—'}
          </p>
        </div>
      </div>
    </aside>
  )
}
