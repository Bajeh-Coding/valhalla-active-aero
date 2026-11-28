/**
 * Guide-faithful diagrams recreated from Informatii_pentru_Prezentare
 * (Kamm, 14 DOF, state machine, mechatronic synergy, KPI). No invented numbers.
 */

import { useRef } from 'react'
import { useChartDrawIn } from '@/lib/useChartDrawIn'
import { Dof14Diagram } from './Dof14Chassis'

export { Dof14Diagram }

const VOID = '#05070a'
const INK = '#0b0e14'
const IVORY = '#f8f7f4'
const MIST = '#8b929a'
const AMR = '#0a7a62'
const AMR_DEEP = '#005949'
const LIME = '#c4df00'
const ZERO = 'rgb(232 228 220 / 0.28)'
const FONT = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'

/** Cap 05 mode rows — guide facts only (Bajeh pick: Variant A mode cards). */
const MODE_ROWS = [
  {
    id: 'drs',
    title: 'DRS',
    sub: 'Low Drag',
    hardware: 'AOA 0° · Splitter DESCHIS',
    trigger: 'v > 110 km/h · accel > 70% · |ay| < 1g',
    effect: 'CD = 0.31 · 0–300 în 10.650s',
  },
  {
    id: 'aerobrake',
    title: 'AEROBRAKE',
    sub: 'Frânare',
    hardware: 'AOA 19°–25° · Splitter ÎNCHIS',
    trigger: 'v > 70 km/h · frână > 40% · |ay| < 1g',
    effect: 'Decelerație + downforce spate',
  },
  {
    id: 'maxp',
    title: 'MAXP',
    sub: 'Cornering',
    hardware: 'AOA 0°–4.5° dinamic · Splitter ÎNCHIS',
    trigger: 'Viraj stabil · 100–300 km/h · CoP↔CoG',
    effect: 'Aero-balance · max ay',
  },
] as const

/** Cap 02 — Cercul de frecare Kamm extins de FL (Slide 2). */
export function KammCircleDiagram() {
  const drawRef = useRef<HTMLElement>(null)
  useChartDrawIn(drawRef)

  const W = 720
  const H = 400
  const cx = 210
  const cy = 190
  const rPasiv = 72
  const rActiv = 118

  return (
    <figure
      ref={drawRef}
      className="mt-12 max-w-[1000px] border-t border-aero-ivory/10 pt-8"
      data-testid="diagram-kamm"
    >
      <figcaption className="font-ui mb-5 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
        Diagramă — Cercul de frecare Kamm (Fy,max = μ · Fz) + FL
      </figcaption>
      <div className="overflow-hidden rounded-[2px] border border-aero-ivory/8 bg-aero-ink">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label="Cercul de frecare Kamm: raza crește cu Fz când se adaugă downforce FL"
        >
          <title>Cercul de frecare Kamm extins de downforce FL</title>
          <rect width={W} height={H} fill={INK} />
          <defs>
            <marker
              id="kamm-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 Z" fill={LIME} />
            </marker>
            <marker
              id="kamm-arrow-amr"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 Z" fill={AMR} />
            </marker>
          </defs>

          {/* Axes — stroke draw-in */}
          <line
            x1={cx - 150}
            x2={cx + 150}
            y1={cy}
            y2={cy}
            stroke={ZERO}
            strokeWidth={1.25}
            data-chart-line=""
          />
          <line
            x1={cx}
            x2={cx}
            y1={cy - 150}
            y2={cy + 150}
            stroke={ZERO}
            strokeWidth={1.25}
            data-chart-line=""
          />
          <text
            x={cx + 158}
            y={cy + 4}
            fill={MIST}
            fontSize={12}
            fontFamily={FONT}
            data-chart-label=""
          >
            Fx
          </text>
          <text
            x={cx + 8}
            y={cy - 158}
            fill={MIST}
            fontSize={12}
            fontFamily={FONT}
            data-chart-label=""
          >
            Fy
          </text>

          {/* Outer circle — fill fades, stroke draws (μ·(Fz + FL)) */}
          <circle
            cx={cx}
            cy={cy}
            r={rActiv}
            fill="rgb(10 122 98 / 0.14)"
            stroke="none"
            data-chart-area=""
          />
          <circle
            cx={cx}
            cy={cy}
            r={rActiv}
            fill="none"
            stroke={AMR}
            strokeWidth={2.5}
            data-chart-line=""
          />
          {/* Inner disc punches hole in outer fill; dashed stroke draws in */}
          <circle cx={cx} cy={cy} r={rPasiv} fill={VOID} stroke="none" />
          <circle
            cx={cx}
            cy={cy}
            r={rPasiv}
            fill="none"
            stroke="rgb(139 146 154 / 0.9)"
            strokeWidth={1.75}
            strokeDasharray="5 4"
            data-chart-line=""
          />

          {/* Passive radius marker (left-up) — stop at rim, label outside */}
          <line
            x1={cx}
            x2={cx - rPasiv * 0.7}
            y1={cy}
            y2={cy - rPasiv * 0.71}
            stroke="rgb(139 146 154 / 0.55)"
            strokeWidth={1}
            strokeDasharray="3 3"
            data-chart-line=""
          />
          <text
            x={cx - rActiv - 8}
            y={cy - rPasiv * 0.35}
            textAnchor="end"
            fill={MIST}
            fontSize={11}
            fontFamily={FONT}
            data-chart-label=""
          >
            Fy,max = μ · Fz
          </text>

          {/* Active radius marker (right-up) */}
          <line
            x1={cx}
            x2={cx + rActiv * 0.78}
            y1={cy}
            y2={cy - rActiv * 0.62}
            stroke={AMR}
            strokeWidth={1.5}
            markerEnd="url(#kamm-arrow-amr)"
            data-chart-line=""
          />
          <text
            x={cx + rActiv * 0.78 + 12}
            y={cy - rActiv * 0.62}
            fill={AMR}
            fontSize={11}
            fontFamily={FONT}
            data-chart-label=""
          >
            μ · (Fz + FL)
          </text>

          {/* Example grip vector in expanded annulus (lower-right) */}
          <line
            x1={cx}
            x2={cx + 88}
            y1={cy}
            y2={cy + 48}
            stroke={LIME}
            strokeWidth={1.75}
            markerEnd="url(#kamm-arrow)"
            data-chart-line=""
          />
          <text
            x={cx + 108}
            y={cy + 62}
            fill={LIME}
            fontSize={11}
            fontFamily={FONT}
            data-chart-label=""
          >
            √(Fx² + Fy²)
          </text>

          {/* Legend under plot */}
          <text
            x={cx - 146}
            y={cy + rActiv + 32}
            fill={MIST}
            fontSize={11}
            fontFamily={FONT}
            data-chart-label=""
          >
            μ·Fz (pasiv)
          </text>
          <text
            x={cx + 8}
            y={cy + rActiv + 32}
            fill={AMR}
            fontSize={11}
            fontFamily={FONT}
            data-chart-label=""
          >
            μ·(Fz + FL) cu downforce
          </text>

          {/* HUD equations — Slide 2 */}
          <g transform="translate(430, 88)" data-chart-label="">
            <text x={0} y={0} fill={IVORY} fontSize={14} fontFamily={FONT}>
              Fy,max = μ · Fz
            </text>
            <text x={0} y={36} fill={MIST} fontSize={12} fontFamily={FONT}>
              FD = 0.5 · ρ · v² · A · CD
            </text>
            <text x={0} y={58} fill={MIST} fontSize={12} fontFamily={FONT}>
              FL = 0.5 · ρ · v² · A · |CL|
            </text>
            <text x={0} y={96} fill={AMR} fontSize={13} fontFamily={FONT}>
              FL ↑ → Fz ↑ → Fy,max ↑
            </text>
            <text x={0} y={122} fill={MIST} fontSize={11} fontFamily={FONT}>
              fără masă inerțială adăugată
            </text>
            <rect
              x={0}
              y={148}
              width={240}
              height={1}
              fill="rgb(232 228 220 / 0.12)"
            />
            <text x={0} y={176} fill={LIME} fontSize={11} fontFamily={FONT}>
              cercul Kamm se extinde cu FL
            </text>
            <text x={0} y={196} fill={MIST} fontSize={11} fontFamily={FONT}>
              fără a adăuga masă pe Fz static
            </text>
          </g>
        </svg>
      </div>
    </figure>
  )
}

/**
 * Cap 05 — Diagrama de stări.
 * Locked to Variant A (horizontal mode cards) per Bajeh pick — no A/B/C toggle.
 */
export function StateMachineDiagram() {
  return (
    <figure
      className="state-diagram mt-10 max-w-[1000px] border-t border-aero-ivory/10 pt-8"
      data-testid="diagram-state-machine"
      data-variant="cards"
    >
      <figcaption className="font-ui mb-5 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
        Diagramă stări — controller mecatronic (MATLAB/Simulink)
      </figcaption>
      <div
        className="state-var-cards overflow-hidden bg-aero-ink/80"
        data-testid="diagram-state-variant-view-A"
        role="img"
        aria-label="State machine: carduri orizontale DRS, Aerobrake, MaxP din CAN-bus"
      >
        <div className="flex flex-col gap-0 border border-aero-ivory/8 md:flex-row md:items-stretch">
          <div className="flex shrink-0 flex-col justify-center border-b border-aero-ivory/8 px-5 py-6 md:w-[148px] md:border-r md:border-b-0">
            <p className="font-ui text-[9px] font-medium tracking-[0.6px] text-aero-mist/45 uppercase">
              Intrare
            </p>
            <p className="font-display mt-2 text-base tracking-normal text-aero-ivory">
              CAN-bus
            </p>
            <p className="font-ui mt-2 text-[11px] leading-relaxed tracking-[0.35px] text-aero-mist/70">
              v · pedale · G
            </p>
            <div
              className="mt-4 hidden h-px w-10 bg-aero-amr md:block"
              aria-hidden
            />
          </div>

          <div className="grid flex-1 md:grid-cols-3">
            {MODE_ROWS.map((m, i) => (
              <div
                key={m.id}
                className={`state-var-card relative px-5 py-6 ${
                  i < MODE_ROWS.length - 1
                    ? 'border-b border-aero-ivory/8 md:border-r md:border-b-0'
                    : ''
                }`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-xl tracking-normal text-aero-ivory">
                    {m.title}
                  </p>
                  <span className="font-ui text-[9px] tracking-[0.55px] text-aero-amr uppercase">
                    {m.sub}
                  </span>
                </div>
                <p className="font-ui mt-4 text-[10px] font-medium tracking-[0.55px] text-aero-mist/40 uppercase">
                  Hardware
                </p>
                <p className="font-ui mt-1 text-[12px] leading-snug tracking-[0.3px] text-aero-mist/85">
                  {m.hardware}
                </p>
                <p className="font-ui mt-3 text-[10px] font-medium tracking-[0.55px] text-aero-mist/40 uppercase">
                  Activare
                </p>
                <p className="font-ui mt-1 text-[12px] leading-snug tracking-[0.3px] text-aero-mist/85">
                  {m.trigger}
                </p>
                <p className="font-ui mt-4 border-t border-aero-amr/30 pt-3 text-[12px] leading-snug tracking-[0.3px] text-aero-signal/90">
                  {m.effect}
                </p>
              </div>
            ))}
          </div>
        </div>
        <p className="font-ui mt-3 px-1 text-[11px] tracking-[0.35px] text-aero-mist/50">
          Comutare automată · AOA eleron + splitter binar
        </p>
      </div>
    </figure>
  )
}

/**
 * Cap 09 — Sinergie mecatronică Nivel 4 (Slide 9 / Discuții).
 * Guide nodes only: Aerodinamică Activă · Powertrain PHEV/EV · Torque Vectoring · Controller AI.
 */
const SYNERGY_BLOCKS = [
  { x: 48, y: 36, t1: 'Aerodinamică', t2: 'Activă', hub: false },
  { x: 280, y: 36, t1: 'Powertrain', t2: 'PHEV / EV', hub: false },
  { x: 512, y: 36, t1: 'Torque', t2: 'Vectoring', hub: false },
  { x: 280, y: 168, t1: 'Controller AI', t2: 'PI-ROM / NLP', hub: true },
] as const

export function SynergyBlockDiagram() {
  const drawRef = useRef<HTMLElement>(null)
  useChartDrawIn(drawRef)

  const W = 720
  const H = 300
  const BW = 160
  const BH = 72

  return (
    <figure
      ref={drawRef}
      className="mt-10 max-w-[1000px] border-t border-aero-ivory/10 pt-8"
      data-testid="diagram-synergy"
    >
      <figcaption className="font-ui mb-5 text-[10px] font-medium tracking-[0.55px] text-aero-mist/45 uppercase">
        Diagramă bloc — sinergie mecatronică Nivel 4
      </figcaption>
      <div className="overflow-hidden rounded-[2px] border border-aero-ivory/8 bg-aero-ink">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label="Interconectare: Aerodinamică Activă, Powertrain PHEV/EV, Torque Vectoring, Controller AI"
        >
          <title>Sinergie mecatronică Nivel 4 — Concurrent Engineering</title>
          <rect width={W} height={H} fill={INK} />
          <defs>
            <marker
              id="synergy-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 Z" fill={AMR} />
            </marker>
            <linearGradient id="synergy-hub-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(10 122 98 / 0.22)" />
              <stop offset="100%" stopColor="rgb(0 89 73 / 0.08)" />
            </linearGradient>
          </defs>

          {/* Links into Controller AI hub — draw-in via useChartDrawIn */}
          <line
            data-chart-line
            x1={48 + BW / 2}
            y1={36 + BH}
            x2={280 + 36}
            y2={168}
            stroke="rgb(139 146 154 / 0.55)"
            strokeWidth={1.5}
            markerEnd="url(#synergy-arrow)"
          />
          <line
            data-chart-line
            x1={280 + BW / 2}
            y1={36 + BH}
            x2={280 + BW / 2}
            y2={168}
            stroke={AMR}
            strokeWidth={2}
            markerEnd="url(#synergy-arrow)"
          />
          <line
            data-chart-line
            x1={512 + BW / 2}
            y1={36 + BH}
            x2={280 + BW - 36}
            y2={168}
            stroke="rgb(139 146 154 / 0.55)"
            strokeWidth={1.5}
            markerEnd="url(#synergy-arrow)"
          />

          {SYNERGY_BLOCKS.map((b, i) => (
            <g
              key={b.t1 + b.t2}
              data-chart-marker
              style={{ transitionDelay: `${0.35 + i * 0.08}s` }}
            >
              <rect
                x={b.x}
                y={b.y}
                width={BW}
                height={BH}
                fill={b.hub ? 'url(#synergy-hub-fill)' : 'rgb(232 228 220 / 0.03)'}
                stroke={b.hub ? AMR : AMR_DEEP}
                strokeWidth={b.hub ? 2.25 : 1.75}
                rx={2}
              />
              {b.hub ? (
                <rect
                  x={b.x}
                  y={b.y}
                  width={3}
                  height={BH}
                  fill={LIME}
                  opacity={0.85}
                />
              ) : (
                <rect
                  x={b.x}
                  y={b.y}
                  width={BW}
                  height={1.5}
                  fill={AMR}
                  opacity={0.7}
                />
              )}
              <text
                x={b.x + BW / 2}
                y={b.y + 30}
                textAnchor="middle"
                fill={IVORY}
                fontSize={13}
                fontFamily={FONT}
              >
                {b.t1}
              </text>
              <text
                x={b.x + BW / 2}
                y={b.y + 50}
                textAnchor="middle"
                fill={b.hub ? AMR : MIST}
                fontSize={11}
                fontFamily={FONT}
              >
                {b.t2}
              </text>
            </g>
          ))}

          <text
            data-chart-label
            x={W / 2}
            y={H - 28}
            textAnchor="middle"
            fill={MIST}
            fontSize={12}
            fontFamily={FONT}
          >
            Concurrent Engineering · șasiu + aero + software
          </text>
        </svg>
      </div>
    </figure>
  )
}

export type GuideDiagramId =
  | 'kamm'
  | 'dof14'
  | 'state-machine'
  | 'synergy'

export function GuideDiagram({ id }: { id: GuideDiagramId }) {
  switch (id) {
    case 'kamm':
      return <KammCircleDiagram />
    case 'dof14':
      return <Dof14Diagram />
    case 'state-machine':
      return <StateMachineDiagram />
    case 'synergy':
      return <SynergyBlockDiagram />
    default:
      return null
  }
}
