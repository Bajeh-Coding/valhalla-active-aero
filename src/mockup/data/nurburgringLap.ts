/**
 * Cap 5 — Nürburgring dual-car lap simulation anchors.
 * Lap times: guide Slide 6 / Figura 6.1 (exact). Topology: authentic Nordschleife path (Wikimedia Pitlane02 CC BY-SA).
 * Brake (red) / DRS (green) zones mapped to classic sectors; zone glow calibrated from zones-reference.png.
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
 * Authentic Nordschleife centerline (viewBox 0 0 840 620).
 * Derived from Wikimedia Commons "Circuit Nürburgring-2013-Nordschleife.svg"
 * by Pitlane02 (CC BY-SA 3.0) — the standard Wikipedia track diagram.
 * Start/Finish ≈ bottom; Döttinger Höhe ≈ right/SE run; Karussell ≈ NE.
 */
export const NORDSCHLEIFE_PATH =
  'M 325.18,571.36 L 309.35,554.09 C 293.51,567.04 287.76,580.00 279.12,580.00 C' +
  ' 276.24,577.12 270.48,575.68 269.04,575.68 C 256.09,571.36 250.33,574.24 240.25,574.24 C' +
  ' 237.37,574.24 235.93,571.36 234.49,569.92 C 222.98,559.85 231.61,564.16 237.37,572.80 M' +
  ' 228.73,564.16 C 221.54,556.97 220.10,552.65 218.66,549.77 C 212.90,548.33 204.26,549.77' +
  ' 201.38,545.45 C 198.50,539.69 197.06,533.93 191.30,528.18 C 185.55,525.30 179.79,520.98' +
  ' 174.03,516.66 C 166.83,509.46 159.63,502.26 151.00,489.31 C 140.92,474.91 140.92,470.59' +
  ' 145.24,459.08 C 149.56,447.56 151.00,436.04 151.00,424.53 C 151.00,400.05 140.92,378.46' +
  ' 130.84,358.31 C 126.52,346.79 117.89,339.59 107.81,333.83 C 100.61,329.51 97.73,328.08' +
  ' 97.73,325.20 C 96.29,323.76 99.17,319.44 100.61,319.44 C 107.81,312.24 107.81,316.56' +
  ' 110.69,315.12 M 109.25,313.68 C 120.77,307.92 133.72,300.72 142.36,290.65 C' +
  ' 149.56,280.57 161.07,276.25 166.83,266.17 L 175.47,251.78 C 175.47,237.38 175.47,234.50' +
  ' 181.23,228.74 C 186.99,224.43 186.99,224.43 185.55,221.55 C 185.55,218.67 184.11,215.79' +
  ' 186.99,212.91 C 205.70,192.76 240.25,163.96 225.85,138.05 C 221.54,133.73 217.22,135.17' +
  ' 212.90,132.29 C 208.58,130.85 202.82,125.10 202.82,120.78 C 201.38,116.46 204.26,113.58' +
  ' 210.02,112.14 C 212.90,112.14 214.34,110.70 215.78,109.26 C 220.10,106.38 222.98,100.62' +
  ' 222.98,99.18 C 231.61,66.17 250.33,76.15 266.16,96.30 C 269.04,102.06 267.60,94.86' +
  ' 274.80,93.43 C 277.68,91.99 286.32,90.55 293.51,89.11 C 300.71,89.11 307.91,90.55' +
  ' 315.11,91.99 C 317.99,91.99 320.87,90.55 323.74,86.23 C 326.62,81.91 323.74,74.71' +
  ' 325.18,71.83 C 329.50,66.07 336.70,64.63 342.46,61.75 C 355.42,54.56 374.13,56.00' +
  ' 384.21,48.80 C 389.97,47.36 395.72,38.72 401.48,40.16 C 402.92,40.16 404.36,41.60' +
  ' 405.80,41.60 L 405.80,44.48 L 407.24,66.07 C 407.24,74.71 407.24,86.23 408.68,97.74 C' +
  ' 417.32,109.26 431.71,112.14 444.67,117.90 C 460.50,120.78 477.78,119.34 495.05,123.66 C' +
  ' 510.89,125.10 522.41,135.17 533.92,143.81 C 541.12,146.69 541.12,146.69 545.44,148.13 C' +
  ' 549.76,148.13 551.20,146.69 556.96,145.25 C 558.39,143.81 562.71,142.37 568.47,135.17 C' +
  ' 575.67,129.41 595.82,117.90 605.90,120.78 C 605.90,125.10 601.58,127.97 594.38,132.29 L' +
  ' 579.99,143.81 C 578.55,145.25 591.51,151.01 611.66,130.85 C 615.98,127.97 620.30,126.54' +
  ' 626.05,123.66 C 627.49,119.34 634.69,113.58 641.89,100.62 C 657.73,93.43 656.29,91.99' +
  ' 672.12,96.30 C 677.88,96.30 682.20,97.74 685.08,99.18 C 689.40,102.06 693.71,102.06' +
  ' 696.59,107.82 C 698.03,109.26 702.35,110.70 708.11,112.14 C 712.43,115.02 712.43,115.02' +
  ' 716.75,120.78 C 725.39,129.41 726.82,130.85 723.95,142.37 C 721.07,152.45 721.07,159.65' +
  ' 734.02,163.96 C 739.78,163.96 742.66,168.28 742.66,178.36 C 741.22,188.44 739.78,189.88' +
  ' 731.14,191.32 C 728.26,192.76 722.51,189.88 718.19,191.32 L 712.43,191.32 C' +
  ' 708.11,195.63 705.23,201.39 703.79,205.71 C 696.59,215.79 695.15,220.11 695.15,237.38 C' +
  ' 695.15,247.46 695.15,248.90 693.71,251.78 C 690.84,257.54 689.40,257.54 680.76,260.42 C' +
  ' 676.44,261.85 672.12,264.73 669.24,270.49 C 660.60,280.57 656.29,294.97 646.21,303.60 C' +
  ' 643.33,306.48 639.01,309.36 637.57,310.80 C 633.25,313.68 627.49,316.56 620.30,318.00 C' +
  ' 617.42,319.44 604.46,322.32 601.58,323.76 M 601.58,323.04 C 597.26,322.32 592.94,322.32' +
  ' 588.63,320.88 C 572.79,313.68 568.47,316.56 559.83,328.08 C 556.96,332.39 559.83,333.83' +
  ' 562.71,336.71 C 568.47,341.03 575.67,341.03 582.87,343.91 C 587.19,345.35 588.63,348.23' +
  ' 595.82,353.99 C 598.70,364.06 600.14,372.70 590.07,380.62 C 584.31,383.50 584.31,384.22' +
  ' 579.99,387.10 L 413.00,493.63 C 413.00,493.63 398.60,505.14 397.16,506.58 C' +
  ' 378.45,520.98 368.37,541.13 352.54,558.41 C 349.66,564.16 348.22,564.16 348.22,567.04 C' +
  ' 348.22,569.92 342.46,569.92 336.70,571.36 C 333.82,574.24 328.06,572.80 325.18,571.36'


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
