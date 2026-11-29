/**
 * Cap 5 — Nürburgring dual-car lap simulation anchors.
 * Lap times: guide Slide 6 / Figura 6.1 (exact). Topology: Nordschleife silhouette
 * with brake (red) / DRS (green) zones calibrated from zones-reference.png.
 */

export type LapScenarioId = 'pasiv-original' | 'pasiv-nou' | 'activ-maxp'

export interface LapScenario {
  id: LapScenarioId
  /** Romanian UI label matching Cap 5 bullets. */
  label: string
  /** Short chip label. */
  shortLabel: string
  viTimeS: number
  dilTimeS: number
  /**
   * Extra DRS advantage for VI relative to Pilot (1 = shared profile).
   * Higher → grey pulls away more on green zones.
   */
  viDrsBias: number
  /**
   * Extra brake penalty for Pilot relative to VI (1 = shared).
   * Higher → green car loses more in red zones (Original Aero story).
   */
  dilBrakeBias: number
}

/** Exact guide times — Figura 6.1 / Cap 5 bullets. */
export const LAP_SCENARIOS: readonly LapScenario[] = [
  {
    id: 'pasiv-original',
    label: 'Pasiv Original Aero',
    shortLabel: 'Pasiv Original',
    viTimeS: 115.48,
    dilTimeS: 134.82,
    viDrsBias: 1.22,
    dilBrakeBias: 1.28,
  },
  {
    id: 'pasiv-nou',
    label: 'Pasiv Nou Aero (50/50)',
    shortLabel: 'Pasiv Nou',
    viTimeS: 114.08,
    dilTimeS: 131.61,
    viDrsBias: 1.12,
    dilBrakeBias: 1.14,
  },
  {
    id: 'activ-maxp',
    label: 'ACTIV MaxP Aero Mode',
    shortLabel: 'ACTIV MaxP',
    viTimeS: 112.29,
    dilTimeS: 129.06,
    viDrsBias: 1.04,
    dilBrakeBias: 1.02,
  },
] as const

export type TrackZoneKind = 'brake' | 'drs' | 'neutral'

export interface TrackZone {
  id: string
  kind: TrackZoneKind
  /** Inclusive start along closed path [0, 1). */
  start: number
  /** Exclusive end along closed path (0, 1]; may wrap past 1. */
  end: number
  /** Landmark label (Romanian / circuit name). */
  label: string
}

/**
 * Progress zones clockwise from Start/Finish (bottom-left of silhouette).
 * Calibrated against media/nurburgring/zones-reference.png.
 */
export const TRACK_ZONES: readonly TrackZone[] = [
  { id: 'hatzenbach', kind: 'neutral', start: 0.0, end: 0.06, label: 'Hatzenbach' },
  {
    id: 'flugplatz',
    kind: 'drs',
    start: 0.06,
    end: 0.16,
    label: 'Quiddelbacher Höhe / Flugplatz',
  },
  { id: 'aremberg', kind: 'brake', start: 0.16, end: 0.24, label: 'Aremberg' },
  {
    id: 'fuchsroehre',
    kind: 'neutral',
    start: 0.24,
    end: 0.42,
    label: 'Fuchsröhre – Adenauer Forst',
  },
  {
    id: 'karussell',
    kind: 'neutral',
    start: 0.42,
    end: 0.58,
    label: 'Karussell – Hohe Acht',
  },
  {
    id: 'pflanzgarten',
    kind: 'brake',
    start: 0.58,
    end: 0.7,
    label: 'Pflanzgarten',
  },
  {
    id: 'galgenkopf',
    kind: 'neutral',
    start: 0.7,
    end: 0.78,
    label: 'Schwalbenschwanz – Galgenkopf',
  },
  {
    id: 'doettinger',
    kind: 'drs',
    start: 0.78,
    end: 0.94,
    label: 'Döttinger Höhe',
  },
  {
    id: 'tiergarten',
    kind: 'brake',
    start: 0.94,
    end: 1.0,
    label: 'Tiergarten / Hohenrain',
  },
] as const

/** Wall-clock animation length for the longer of the two cars (seconds). */
export const ANIM_DURATION_S = 14

/** Car colours — VI grey, Pilot Aston Martin racing green. */
export const CAR_COLORS = {
  vi: '#9aa3ad',
  dil: '#00665e',
} as const

/**
 * Recognizable Nordschleife closed path (viewBox 0 0 840 620).
 * Bottom-left tip = Start/Finish; long SE diagonal = Döttinger Höhe;
 * northern bite ≈ Aremberg; eastern hook ≈ Pflanzgarten / Karussell area.
 */
export const NORDSCHLEIFE_PATH =
  'M 175 555 ' +
  'C 155 528 138 485 130 440 ' +
  'C 120 370 115 305 125 250 ' +
  'C 135 195 155 155 195 130 ' +
  'C 230 108 255 95 270 70 ' +
  'C 288 40 320 28 355 40 ' +
  'C 395 55 415 95 430 140 ' +
  'C 450 195 465 235 450 275 ' +
  'C 435 312 400 325 365 335 ' +
  'C 330 345 305 365 310 400 ' +
  'C 318 445 350 465 395 470 ' +
  'C 450 478 510 465 555 430 ' +
  'C 590 402 610 365 625 330 ' +
  'C 645 285 675 265 715 275 ' +
  'C 760 288 790 330 800 375 ' +
  'C 812 425 800 475 770 515 ' +
  'C 738 558 685 575 625 568 ' +
  'C 540 558 455 575 380 585 ' +
  'C 310 594 245 590 210 575 ' +
  'C 192 566 182 560 175 555 Z'

export function getScenario(id: LapScenarioId): LapScenario {
  const found = LAP_SCENARIOS.find((s) => s.id === id)
  if (!found) throw new Error(`Unknown lap scenario: ${id}`)
  return found
}

export function zoneAt(progress: number): TrackZone {
  const p = ((progress % 1) + 1) % 1
  for (const z of TRACK_ZONES) {
    if (p >= z.start && p < z.end) return z
  }
  return TRACK_ZONES[TRACK_ZONES.length - 1]!
}

/** Base relative speed along the path (unitless). Higher = faster. */
export function baseSpeedAt(progress: number): number {
  const kind = zoneAt(progress).kind
  if (kind === 'brake') return 0.42
  if (kind === 'drs') return 1.55
  return 1
}

/**
 * Instantaneous relative speed for a car given scenario biases.
 * `role` selects VI DRS advantage vs Pilot brake penalty.
 */
export function speedAt(
  progress: number,
  scenario: LapScenario,
  role: 'vi' | 'dil',
): number {
  const kind = zoneAt(progress).kind
  let v = baseSpeedAt(progress)
  if (role === 'vi' && kind === 'drs') v *= scenario.viDrsBias
  if (role === 'dil' && kind === 'brake') v /= scenario.dilBrakeBias
  if (role === 'dil' && kind === 'drs') v *= 0.92
  return Math.max(0.2, v)
}

/**
 * Build a cumulative time table for progress samples so that
 * progress→1 maps to `lapTimeS`, with zone-weighted pacing.
 */
export function buildTimeMap(
  scenario: LapScenario,
  role: 'vi' | 'dil',
  samples = 512,
): { progress: number; t: number }[] {
  const lapTime = role === 'vi' ? scenario.viTimeS : scenario.dilTimeS
  const pts: { progress: number; raw: number }[] = [{ progress: 0, raw: 0 }]
  let raw = 0
  for (let i = 1; i <= samples; i++) {
    const p0 = (i - 1) / samples
    const p1 = i / samples
    const mid = (p0 + p1) / 2
    const v = speedAt(mid, scenario, role)
    raw += (p1 - p0) / v
    pts.push({ progress: p1, raw })
  }
  const scale = lapTime / (pts[pts.length - 1]!.raw || 1)
  return pts.map((p) => ({ progress: p.progress, t: p.raw * scale }))
}

/** Invert time map: sim-time seconds → path progress [0, 1]. */
export function progressAtTime(
  timeMap: { progress: number; t: number }[],
  t: number,
): number {
  if (t <= 0) return 0
  const last = timeMap[timeMap.length - 1]!
  if (t >= last.t) return 1
  // Binary search
  let lo = 0
  let hi = timeMap.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (timeMap[mid]!.t <= t) lo = mid
    else hi = mid
  }
  const a = timeMap[lo]!
  const b = timeMap[hi]!
  const span = b.t - a.t || 1
  const u = (t - a.t) / span
  return a.progress + (b.progress - a.progress) * u
}

/** Wall-clock scale: longest car lap → ANIM_DURATION_S. */
export function wallClockScale(scenario: LapScenario): number {
  const maxT = Math.max(scenario.viTimeS, scenario.dilTimeS)
  return ANIM_DURATION_S / maxT
}

export function formatLapTime(seconds: number): string {
  return `${seconds.toFixed(2)}s`
}
