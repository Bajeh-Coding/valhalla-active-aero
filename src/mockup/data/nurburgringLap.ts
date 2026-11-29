/**
 * Cap 5 — Nürburgring dual-car lap simulation anchors.
 * Lap times: guide Slide 6 / Figura 6.1 (exact).
 * Topology + racing line: schematic offset from traced Nordschleife silhouette,
 * biased toward apex/exit using Full Grip Motorsport Nürburgring 24h track guide
 * (https://www.fullgripmotorsport.com/academy/trackguides/nurburgring_24h).
 * Brake / DRS zones mapped to Full Grip sector notes (T20–T169 + Döttinger).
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
 * Progress zones on the Cap 5 racing-line path, clockwise from S/F.
 *
 * Source: Full Grip Motorsport — Nürburgring 24h Track Guide
 * https://www.fullgripmotorsport.com/academy/trackguides/nurburgring_24h
 *
 * Mapped to Nordschleife turns T20–T169 (+ Döttinger Höhe / Tiergarten finish).
 * Cap 5 art is Nordschleife-focused (not the full 24h GP+Nordschleife loop);
 * GP Turn 1 / Veedol from that guide are out of scope for this SVG.
 *
 * Honest limits: schematic silhouette; climb Bergwerk→Karussell is compressed;
 * brake marks are sector bands, not exact 50m/100m boards.
 */
export const TRACK_ZONES: readonly TrackZone[] = [
  {
    id: 'hatzenbach-entry',
    kind: 'brake',
    start: 0.0,
    end: 0.04,
    label: 'Hatzenbach entry (FG T20)',
    intensity: 1.05,
  },
  {
    id: 'hatzenbach-hocheichen',
    kind: 'neutral',
    start: 0.04,
    end: 0.1,
    label: 'Hatzenbach / Hocheichen',
  },
  {
    id: 'flugplatz-schwedenkreuz',
    kind: 'drs',
    start: 0.1,
    end: 0.33,
    label: 'Flugplatz / Schwedenkreuz (FG T40–T50)',
    intensity: 1.2,
  },
  {
    id: 'aremberg',
    kind: 'brake',
    start: 0.33,
    end: 0.38,
    label: 'Aremberg (FG T60)',
    intensity: 1.25,
  },
  {
    id: 'fuchsroehre',
    kind: 'neutral',
    start: 0.38,
    end: 0.44,
    label: 'Fuchsröhre (FG T70)',
  },
  {
    id: 'adenauer-forst',
    kind: 'brake',
    start: 0.44,
    end: 0.52,
    label: 'Adenauer Forst (FG T80)',
    intensity: 1.25,
  },
  {
    id: 'metzgesfeld-kallenhard',
    kind: 'neutral',
    start: 0.52,
    end: 0.56,
    label: 'Metzgesfeld / Kallenhard (FG T90–T100)',
  },
  {
    id: 'wehrseifen',
    kind: 'brake',
    start: 0.56,
    end: 0.6,
    label: 'Wehrseifen (FG T110)',
    intensity: 1.2,
  },
  {
    id: 'breidscheid',
    kind: 'neutral',
    start: 0.6,
    end: 0.615,
    label: 'Breidscheid (FG T120)',
  },
  {
    id: 'bergwerk',
    kind: 'brake',
    start: 0.615,
    end: 0.64,
    label: 'Bergwerk (FG T130)',
    intensity: 1.3,
  },
  {
    id: 'kesselchen-climb',
    kind: 'drs',
    start: 0.64,
    end: 0.66,
    label: 'Kesselchen climb → Karussell',
    intensity: 1.05,
  },
  {
    id: 'karussell-hohe-acht',
    kind: 'brake',
    start: 0.66,
    end: 0.74,
    label: 'Karussell / Hohe Acht (FG T140–T150)',
    intensity: 1.25,
  },
  {
    id: 'pflanzgarten',
    kind: 'drs',
    start: 0.74,
    end: 0.82,
    label: 'Pflanzgarten (FG T160 — bravery / push)',
    intensity: 1.15,
  },
  {
    id: 'schwalben-galgenkopf',
    kind: 'brake',
    start: 0.82,
    end: 0.875,
    label: 'Schwalbenschwanz / Galgenkopf (FG T165–T169)',
    intensity: 1.15,
  },
  {
    id: 'doettinger',
    kind: 'drs',
    start: 0.875,
    end: 0.94,
    label: 'Döttinger Höhe (FG overtaking straight)',
    intensity: 1.4,
  },
  {
    id: 'tiergarten-hohenrain',
    kind: 'brake',
    start: 0.94,
    end: 1.0,
    label: 'Tiergarten / Hohenrain',
    intensity: 1.25,
  },
] as const

/** Pro mode labels — midpoints on the racing-line path. */
export const TRACK_ZONE_CALLOUTS: readonly TrackZoneCallout[] = [
  {
    zoneId: 'flugplatz-schwedenkreuz',
    shortLabel: 'Flugplatz push',
    x: 210,
    y: 455,
    kind: 'drs',
    anchor: 'start',
  },
  {
    zoneId: 'aremberg',
    shortLabel: 'Aremberg brake',
    x: 170,
    y: 308,
    kind: 'brake',
    anchor: 'end',
  },
  {
    zoneId: 'adenauer-forst',
    shortLabel: 'AF brake',
    x: 252,
    y: 102,
    kind: 'brake',
    anchor: 'start',
  },
  {
    zoneId: 'wehrseifen',
    shortLabel: 'Wehrseifen brake',
    x: 430,
    y: 30,
    kind: 'brake',
  },
  {
    zoneId: 'bergwerk',
    shortLabel: 'Bergwerk brake',
    x: 500,
    y: 88,
    kind: 'brake',
  },
  {
    zoneId: 'karussell-hohe-acht',
    shortLabel: 'Karussell brake',
    x: 592,
    y: 104,
    kind: 'brake',
  },
  {
    zoneId: 'pflanzgarten',
    shortLabel: 'Pflanzgarten push',
    x: 640,
    y: 214,
    kind: 'drs',
    anchor: 'start',
  },
  {
    zoneId: 'doettinger',
    shortLabel: 'Dottinger push',
    x: 448,
    y: 358,
    kind: 'drs',
  },
  {
    zoneId: 'tiergarten-hohenrain',
    shortLabel: 'Hohenrain brake',
    x: 360,
    y: 432,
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
 * Cap 5 racing-line path: traced Nordschleife silhouette with curvature-based
 * apex/exit offset (schematic). Not a surveyed GPS racing line — tuned so the
 * car trajectory reads as a racing line vs a dead centerline, guided by Full Grip
 * sector intent. ViewBox 840×620.
 */
export const NORDSCHLEIFE_PATH =
  'M 346.88 447.26 L 328.35 454.96 L 306.49 450.37 L 303.10 74.00 L 306.13 448.67 L 310.66 ' +
  '438.56 L 299.39 418.82 L 297.82 408.85 L 298.39 358.82 L 297.21 308.84 L 296.03 258.85 L ' +
  '294.85 208.87 L 293.67 158.88 L 292.49 108.89 L 291.29 58.91 L 290.44 41.09 L 288.60 91.06 ' +
  'L 287.14 141.03 L 285.70 191.01 L 284.25 240.99 L 282.80 290.97 L 281.35 340.95 L 279.91 ' +
  '390.93 L 275.18 440.81 L 263.65 460.49 L 268.37 466.55 L 265.34 486.59 L 254.29 484.95 L ' +
  '219.22 492.76 L 220.28 506.40 L 227.79 518.77 L 221.32 80.00 L 213.82 556.98 L 206.24 ' +
  '563.69 L 195.08 582.28 L 166.15 584.78 L 162.66 572.09 L 178.77 551.70 L 178.08 531.71 L ' +
  '177.64 481.71 L 176.45 431.72 L 175.26 381.74 L 174.07 331.75 L 172.88 281.77 L 171.69 ' +
  '231.78 L 170.49 181.79 L 169.30 131.81 L 168.29 82.00 L 166.33 31.85 L 166.15 68.16 L ' +
  '165.79 118.16 L 165.27 168.15 L 164.75 218.15 L 164.23 268.15 L 163.71 318.14 L 163.19 ' +
  '368.14 L 162.67 14.00 L 162.15 468.14 L 161.39 518.13 L 169.86 568.22 L 166.88 560.87 L ' +
  '175.96 555.84 L 178.54 545.72 L 191.59 496.62 L 194.32 487.94 L 205.20 487.52 L 201.39 ' +
  '477.66 L 187.10 470.27 L 187.81 446.32 L 204.88 450.37 L 216.16 447.97 L 226.90 422.55 L ' +
  '235.34 373.12 L 240.81 323.41 L 245.49 273.63 L 250.18 85.00 L 254.87 174.07 L 259.55 ' +
  '124.29 L 264.24 74.51 L 269.47 24.78 L 271.61 4.90 L 271.01 5.20 L 273.01 25.10 L 277.80 ' +
  '74.87 L 282.15 124.68 L 286.50 49.00 L 290.85 224.30 L 295.20 274.11 L 299.55 323.92 L ' +
  '306.29 363.49 L 304.73 373.66 L 280.50 405.89 L 325.30 433.42 L 312.11 378.71 L 293.76 ' +
  '406.41 L 283.95 404.04 L 273.68 406.52 L 265.66 401.12 L 259.33 392.90 L 250.97 389.21 L ' +
  '237.23 375.34 L 227.20 371.65 L 222.17 362.18 L 205.94 350.38 L 196.66 332.82 L 194.53 ' +
  '325.62 L 196.31 315.78 L 191.71 285.53 L 194.48 235.48 L 193.74 49.00 L 193.00 135.49 L ' +
  '192.26 85.50 L 191.53 35.51 L 191.24 14.49 L 192.10 64.48 L 192.95 114.47 L 193.81 47.00 L ' +
  '194.66 214.46 L 193.21 264.49 L 190.86 242.55 L 191.00 222.84 L 186.18 221.19 L 194.40 ' +
  '200.67 L 200.89 193.11 L 215.34 180.39 L 226.38 167.57 L 246.30 157.63 L 262.87 131.66 L ' +
  '276.63 117.83 L 281.55 91.86 L 279.33 41.89 L 275.51 12.09 L 279.48 8.27 L 278.53 48.31 L ' +
  '275.20 58.09 L 254.19 86.57 L 273.65 93.19 L 274.01 82.59 L 283.12 60.59 L 285.79 57.50 L ' +
  '301.06 56.65 L 306.87 60.40 L 315.98 64.61 L 347.06 71.27 L 355.90 61.57 L 370.46 48.14 L ' +
  '400.51 43.61 L 406.79 27.76 L 425.97 15.93 L 445.75 31.84 L 424.36 60.40 L 414.53 75.22 L ' +
  '423.01 100.39 L 461.39 105.61 L 472.77 86.90 L 467.82 73.20 L 462.66 59.40 L 463.33 48.54 ' +
  'L 452.08 20.46 L 501.21 17.52 L 502.12 28.03 L 494.23 42.38 L 493.52 64.50 L 498.15 73.39 ' +
  'L 513.98 88.31 L 511.43 123.86 L 520.82 127.37 L 544.14 106.80 L 571.90 107.28 L 580.71 ' +
  '123.25 L 601.58 130.06 L 603.55 103.02 L 616.40 79.83 L 632.95 86.35 L 637.10 97.57 L ' +
  '644.77 104.66 L 659.31 102.81 L 662.90 93.41 L 655.88 81.24 L 658.07 14.00 L 662.47 51.39 ' +
  'L 659.03 58.31 L 663.42 88.20 L 664.46 108.18 L 672.67 127.96 L 671.12 136.51 L 664.38 ' +
  '148.83 L 689.26 174.63 L 681.28 189.63 L 663.69 185.30 L 650.93 181.84 L 639.42 191.79 L ' +
  '633.29 200.06 L 622.11 202.51 L 613.70 215.29 L 620.09 228.13 L 621.34 243.50 L 617.31 ' +
  '251.22 L 574.23 236.26 L 574.99 226.20 L 586.84 215.58 L 593.38 185.20 L 590.46 135.28 L ' +
  '587.76 85.35 L 585.21 45.43 L 584.25 47.00 L 580.87 64.39 L 573.86 113.91 L 567.78 163.54 ' +
  'L 561.22 213.11 L 561.42 223.20 L 568.69 234.17 L 567.33 244.08 L 553.14 253.18 L 543.16 ' +
  '252.63 L 531.19 253.26 L 539.77 258.85 L 565.42 279.22 L 555.81 301.02 L 530.55 296.67 L ' +
  '522.67 302.92 L 511.30 303.23 L 503.04 308.93 L 478.30 325.82 L 459.56 332.97 L 444.24 ' +
  '347.41 L 441.81 365.78 L 411.25 371.29 L 399.19 346.89 L 421.16 325.66 L 420.53 65.00 L ' +
  '416.36 245.80 L 413.62 195.88 L 410.88 145.95 L 408.15 96.03 L 405.07 46.12 L 404.74 53.86 ' +
  'L 405.40 103.86 L 406.13 85.00 L 406.86 203.85 L 407.59 253.84 L 408.29 303.84 L 410.05 ' +
  '343.82 L 405.45 353.89 L 402.34 362.07 L 388.11 380.09 L 381.61 387.83 L 364.92 399.16 L ' +
  '349.76 427.25 L 340.00 429.40 L 317.49 425.46 L 321.21 472.95 L 331.21 470.57 Z'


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
