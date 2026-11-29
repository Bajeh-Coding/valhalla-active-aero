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
  /** Relative visual/physics weight in its kind (default 1). */
  intensity?: number
}

export interface TrackZoneCallout {
  zoneId: string
  shortLabel: string
  x: number
  y: number
  kind: Exclude<TrackZoneKind, 'neutral'>
  anchor?: 'start' | 'middle' | 'end'
}

/**
 * Progress zones clockwise from Start/Finish on OUR traced SVG centerline.
 *
 * Remapped 2026-11-29 by sampling NORDSCHLEIFE_PATH vertices against named
 * Nordschleife sectors (Hatzenbach → Flugplatz/Schwedenkreuz → Aremberg →
 * Fuchsröhre → Adenauer Forst → Wehrseifen → Bergwerk → Kesselchen/Klostertal →
 * Karussell → Brünnchen/Pflanzgarten → Galgenkopf → Döttinger Höhe →
 * Tiergarten/Hohenrain). Earlier ranges were evenly guessed and sat on the
 * wrong geometry (e.g. “Aremberg” painted on the Flugplatz lobe).
 *
 * These are schematic didactic overlays — not telemetry-grade brake markers.
 * Cars follow the SVG centerline; we do NOT simulate an optimized racing line
 * (apex clipping). Kesselchen is short on this silhouette because the uphill
 * run is compressed in the path art.
 */
export const TRACK_ZONES: readonly TrackZone[] = [
  {
    id: 'nordkehre',
    kind: 'brake',
    start: 0.0,
    end: 0.03,
    label: 'Nordkehre',
    intensity: 1.05,
  },
  {
    id: 'hatzenbach',
    kind: 'neutral',
    start: 0.03,
    end: 0.08,
    label: 'Hatzenbach',
  },
  {
    id: 'flugplatz-schwedenkreuz',
    kind: 'drs',
    start: 0.08,
    end: 0.31,
    label: 'Flugplatz / Schwedenkreuz',
    intensity: 1.15,
  },
  {
    id: 'aremberg',
    kind: 'brake',
    start: 0.31,
    end: 0.36,
    label: 'Aremberg',
    intensity: 1.2,
  },
  {
    id: 'fuchsroehre',
    kind: 'neutral',
    start: 0.36,
    end: 0.42,
    label: 'Fuchsröhre',
  },
  {
    id: 'adenauer-forst',
    kind: 'brake',
    start: 0.42,
    end: 0.5,
    label: 'Adenauer Forst',
    intensity: 1.2,
  },
  {
    id: 'metzgesfeld-kallenhard',
    kind: 'neutral',
    start: 0.5,
    end: 0.54,
    label: 'Metzgesfeld / Kallenhard',
  },
  {
    id: 'wehrseifen-exmuehle',
    kind: 'brake',
    start: 0.54,
    end: 0.58,
    label: 'Wehrseifen / Ex-Mühle',
    intensity: 1.15,
  },
  {
    id: 'bergwerk',
    kind: 'neutral',
    start: 0.58,
    end: 0.61,
    label: 'Bergwerk',
  },
  {
    id: 'kesselchen-klostertal',
    kind: 'drs',
    start: 0.61,
    end: 0.64,
    label: 'Kesselchen / Klostertal',
    intensity: 1.05,
  },
  {
    id: 'karussell-hohe-acht',
    kind: 'brake',
    start: 0.64,
    end: 0.7,
    label: 'Karussell / Hohe Acht',
    intensity: 1.25,
  },
  {
    id: 'wippermann',
    kind: 'neutral',
    start: 0.7,
    end: 0.75,
    label: 'Wippermann / Eschbach',
  },
  {
    id: 'brunnchen-pflanzgarten',
    kind: 'brake',
    start: 0.75,
    end: 0.82,
    label: 'Brünnchen / Pflanzgarten',
    intensity: 1.2,
  },
  {
    id: 'schwalbenschwanz-galgenkopf',
    kind: 'neutral',
    start: 0.82,
    end: 0.86,
    label: 'Schwalbenschwanz / Galgenkopf',
  },
  {
    id: 'doettinger',
    kind: 'drs',
    start: 0.86,
    end: 0.935,
    label: 'Döttinger Höhe',
    intensity: 1.35,
  },
  {
    id: 'tiergarten-hohenrain',
    kind: 'brake',
    start: 0.935,
    end: 1.0,
    label: 'Tiergarten / Hohenrain',
    intensity: 1.25,
  },
] as const

/** Pro mode labels — coordinates sampled near zone midpoints on the SVG path. */
export const TRACK_ZONE_CALLOUTS: readonly TrackZoneCallout[] = [
  {
    zoneId: 'flugplatz-schwedenkreuz',
    shortLabel: 'Flugplatz push',
    x: 198,
    y: 470,
    kind: 'drs',
    anchor: 'start',
  },
  {
    zoneId: 'aremberg',
    shortLabel: 'Aremberg brake',
    x: 168,
    y: 320,
    kind: 'brake',
    anchor: 'end',
  },
  {
    zoneId: 'adenauer-forst',
    shortLabel: 'AF brake',
    x: 248,
    y: 118,
    kind: 'brake',
    anchor: 'start',
  },
  {
    zoneId: 'wehrseifen-exmuehle',
    shortLabel: 'Wehrseifen brake',
    x: 414,
    y: 28,
    kind: 'brake',
  },
  {
    zoneId: 'kesselchen-klostertal',
    shortLabel: 'Kesselchen push',
    x: 512,
    y: 92,
    kind: 'drs',
  },
  {
    zoneId: 'karussell-hohe-acht',
    shortLabel: 'Karussell brake',
    x: 590,
    y: 108,
    kind: 'brake',
  },
  {
    zoneId: 'brunnchen-pflanzgarten',
    shortLabel: 'Pflanzgarten brake',
    x: 640,
    y: 236,
    kind: 'brake',
    anchor: 'start',
  },
  {
    zoneId: 'doettinger',
    shortLabel: 'Dottinger push',
    x: 468,
    y: 352,
    kind: 'drs',
  },
  {
    zoneId: 'tiergarten-hohenrain',
    shortLabel: 'Hohenrain brake',
    x: 360,
    y: 430,
    kind: 'brake',
    anchor: 'start',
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
 * Nordschleife path traced from user-provided reference map
 * (Nürburgring Nordschleife km layout image) and fit to viewBox 840x620.
 * Includes the characteristic lower GP-link tail and long Döttinger diagonal.
 */
export const NORDSCHLEIFE_PATH =
  'M 347.00 448.50 L 329.00 450.25 L 318.50 453.25 L 311.25 451.00 L 300.75 459.00 L 290.50' +
  ' 464.25 L 277.50 474.00 L 267.25 478.50 L 263.50 482.00 L 254.75 486.75 L 243.00 485.75 L' +
  ' 225.00 513.50 L 229.75 535.00 L 232.25 548.00 L 204.25 563.00 L 180.00 580.50 L 166.75' +
  ' 584.25 L 161.00 578.75 L 163.75 571.00 L 164.25 563.75 L 181.25 547.00 L 191.50 524.75 L' +
  ' 205.75 494.25 L 210.00 483.00 L 199.50 472.25 L 196.75 460.75 L 230.75 430.25 L 271.25' +
  ' 421.00 L 307.25 412.00 L 315.25 406.00 L 293.25 407.25 L 268.00 405.00 L 247.75 389.75 L' +
  ' 244.50 381.25 L 239.00 379.25 L 203.25 348.25 L 191.25 329.00 L 195.50 305.00 L 191.00' +
  ' 298.00 L 195.75 278.50 L 183.75 235.25 L 180.50 215.50 L 197.50 202.50 L 208.25 187.00 L' +
  ' 216.00 186.75 L 228.50 178.25 L 243.25 154.75 L 276.25 122.50 L 286.00 108.75 L 277.75' +
  ' 98.00 L 270.50 95.00 L 278.75 74.00 L 284.25 70.75 L 291.00 69.75 L 302.00 54.00 L' +
  ' 308.75 55.00 L 329.50 66.75 L 339.00 64.00 L 358.75 62.00 L 373.25 48.50 L 393.25 43.25' +
  ' L 417.75 37.00 L 430.75 41.00 L 430.75 61.00 L 436.00 76.00 L 447.75 83.50 L 477.25' +
  ' 90.25 L 513.00 107.00 L 532.50 112.75 L 546.50 107.00 L 564.25 102.75 L 576.50 106.50 L' +
  ' 576.75 118.50 L 588.00 120.50 L 610.75 99.00 L 633.50 90.50 L 647.25 106.50 L 662.00' +
  ' 119.50 L 664.50 140.00 L 675.25 167.75 L 665.50 175.75 L 654.25 181.25 L 642.25 180.75 L' +
  ' 632.25 204.75 L 621.75 216.00 L 621.25 223.75 L 608.50 226.75 L 595.75 237.50 L 584.75' +
  ' 246.25 L 557.25 249.50 L 539.25 246.25 L 536.00 248.75 L 542.00 257.50 L 549.25 275.00 L' +
  ' 547.25 286.75 L 537.75 291.25 L 526.00 300.25 L 486.25 323.25 L 422.25 353.25 L 404.25' +
  ' 363.25 L 409.25 367.75 L 399.75 368.25 L 336.00 425.00 L 319.00 448.50 Z'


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
