/**
 * Cap 5 — Nürburgring GP dual-car lap simulation (DIL Figura 6.1 times).
 *
 * Circuit: Grand-Prix-Strecke (not Nordschleife). Path derived from Wikimedia
 * GP-Strecke map (Will Pittenger / updates), fitted to viewBox 840×620.
 *
 * Zone kinds follow Valhalla Active Aero state machine (Cap 4):
 *   DRS       — low drag on straights (|ay| low, throttle)
 *   MaxP      — cornering aero-balance
 *   Aerobrake — airbrake under heavy braking
 * Informed by Aston Martin F1-derived active aero philosophy + Coach Dave GP
 * braking/line notes (T1 / Dunlop / Veedol / Coca-Cola).
 */

export type LapScenarioId = 'pasiv-original' | 'pasiv-nou' | 'activ-maxp'

export interface LapScenario {
  id: LapScenarioId
  label: string
  shortLabel: string
  viTimeS: number
  dilTimeS: number
  /** Extra DRS advantage for VI relative to Pilot (1 = shared). */
  viDrsBias: number
  /** Extra Aerobrake penalty for Pilot relative to VI (1 = shared). */
  dilBrakeBias: number
}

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

/** Valhalla Active Aero modes shown on the GP lap silhouette. */
export type TrackZoneKind = 'drs' | 'maxp' | 'aerobrake'

export interface TrackZone {
  id: string
  kind: TrackZoneKind
  start: number
  end: number
  label: string
  intensity?: number
}

export interface TrackZoneCallout {
  zoneId: string
  shortLabel: string
  x: number
  y: number
  kind: TrackZoneKind
  anchor?: 'start' | 'middle' | 'end'
}

export const ZONE_COLORS = {
  drs: '#35ad74',
  maxp: '#c4df00',
  aerobrake: '#d24e3f',
} as const

/**
 * Progress zones clockwise from S/F on GP_STRECKE_PATH.
 * Boundaries from path curvature (apex clusters) + Valhalla Cap 4 intent:
 * DRS on straights, Aerobrake on heavy entries, MaxP through corner complexes.
 */
export const TRACK_ZONES: readonly TrackZone[] = [
  {
    id: 'sf-straight',
    kind: 'drs',
    start: 0.0,
    end: 0.14,
    label: 'Start/Finish straight — DRS',
    intensity: 1.25,
  },
  {
    id: 't1-yokohama',
    kind: 'aerobrake',
    start: 0.14,
    end: 0.18,
    label: 'T1 Yokohama-S entry — Aerobrake',
    intensity: 1.3,
  },
  {
    id: 'mercedes-arena',
    kind: 'maxp',
    start: 0.18,
    end: 0.31,
    label: 'T1 exit + Mercedes-Arena — MaxP',
    intensity: 1.15,
  },
  {
    id: 'to-dunlop',
    kind: 'drs',
    start: 0.31,
    end: 0.38,
    label: 'Run to Dunlop — DRS',
    intensity: 1.05,
  },
  {
    id: 't7-dunlop',
    kind: 'aerobrake',
    start: 0.38,
    end: 0.42,
    label: 'T7 Dunlop-Kehre entry — Aerobrake',
    intensity: 1.25,
  },
  {
    id: 'dunlop-hairpin',
    kind: 'maxp',
    start: 0.42,
    end: 0.56,
    label: 'Dunlop-Kehre — MaxP',
    intensity: 1.2,
  },
  {
    id: 'after-dunlop',
    kind: 'drs',
    start: 0.56,
    end: 0.6,
    label: 'Exit Dunlop climb — DRS',
    intensity: 1.05,
  },
  {
    id: 'schumacher-bit',
    kind: 'maxp',
    start: 0.6,
    end: 0.78,
    label: 'Schumacher-S / Bit-Kurve — MaxP',
    intensity: 1.15,
  },
  {
    id: 'back-straight',
    kind: 'drs',
    start: 0.78,
    end: 0.84,
    label: 'ADVAN back straight — DRS',
    intensity: 1.3,
  },
  {
    id: 'veedol',
    kind: 'aerobrake',
    start: 0.84,
    end: 0.88,
    label: 'NGK/Veedol chicane entry — Aerobrake',
    intensity: 1.2,
  },
  {
    id: 'veedol-coca',
    kind: 'maxp',
    start: 0.88,
    end: 0.95,
    label: 'Veedol + Coca-Cola — MaxP',
    intensity: 1.1,
  },
  {
    id: 'exit-to-sf',
    kind: 'drs',
    start: 0.95,
    end: 1.0,
    label: 'Exit onto S/F — DRS',
    intensity: 1.2,
  },
] as const

export const TRACK_ZONE_CALLOUTS: readonly TrackZoneCallout[] = [
  { zoneId: 'sf-straight', shortLabel: 'DRS', x: 690, y: 455, kind: 'drs' },
  { zoneId: 't1-yokohama', shortLabel: 'Aerobrake T1', x: 520, y: 330, kind: 'aerobrake', anchor: 'end' },
  { zoneId: 'mercedes-arena', shortLabel: 'MaxP Arena', x: 575, y: 230, kind: 'maxp' },
  { zoneId: 't7-dunlop', shortLabel: 'Aerobrake T7', x: 255, y: 255, kind: 'aerobrake', anchor: 'end' },
  { zoneId: 'dunlop-hairpin', shortLabel: 'MaxP Dunlop', x: 55, y: 145, kind: 'maxp' },
  { zoneId: 'schumacher-bit', shortLabel: 'MaxP S/Bit', x: 280, y: 200, kind: 'maxp' },
  { zoneId: 'back-straight', shortLabel: 'DRS', x: 560, y: 160, kind: 'drs' },
  { zoneId: 'veedol', shortLabel: 'Aerobrake', x: 655, y: 220, kind: 'aerobrake' },
  { zoneId: 'veedol-coca', shortLabel: 'MaxP', x: 720, y: 355, kind: 'maxp' },
] as const

export const ANIM_DURATION_S = 14

export const CAR_COLORS = {
  vi: '#9aa3ad',
  dil: '#00665e',
} as const

/**
 * Nürburgring GP-Strecke centerline for Cap 5 (viewBox 840×620).
 * Racing bias is applied to car markers only — path stroke stays continuous.
 */
export const GP_STRECKE_PATH =
  'M 784.90 505.81 L 782.74 506.32 L 780.38 506.68 L 777.99 506.81 L 775.63 506.75 L 773.36 ' +
  '506.53 L 771.13 506.11 L 768.66 505.31 L 766.45 504.41 L 765.06 503.78 L 654.15 424.52 L' +
  '513.17 327.69 L 505.91 320.40 L 489.84 304.18 L 473.53 287.49 L 465.55 278.81 L 464.88 ' +
  '277.17 L 464.75 275.90 L 465.01 274.82 L 465.55 273.76 L 466.23 272.86 L 467.11 272.24 L' +
  '468.30 271.75 L 469.96 271.24 L 472.21 270.78 L 474.94 270.53 L 477.94 270.48 L 481.00 ' +
  '270.61 L 483.83 270.87 L 486.61 271.32 L 489.81 272.04 L 493.93 273.13 L 499.57 274.97 L' +
  '506.27 277.46 L 512.95 279.99 L 518.53 281.96 L 522.61 283.27 L 525.78 284.27 L 528.48 ' +
  '284.98 L 531.15 285.43 L 533.74 285.67 L 536.04 285.70 L 538.26 285.52 L 540.61 285.11 L' +
  '543.16 284.51 L 545.74 283.68 L 548.29 282.54 L 550.70 281.01 L 552.97 279.02 L 555.06 ' +
  '276.64 L 556.87 274.00 L 558.27 271.24 L 559.25 268.68 L 559.88 266.33 L 560.22 263.86 L' +
  '560.30 260.91 L 560.18 257.65 L 559.80 254.22 L 559.00 250.16 L 557.64 245.06 L 555.12 ' +
  '238.05 L 551.47 229.60 L 547.52 221.23 L 544.08 214.47 L 541.63 209.71 L 539.73 206.12 L' +
  '537.88 203.31 L 535.57 200.90 L 532.77 198.88 L 529.86 197.43 L 526.89 196.46 L 523.90 ' +
  '195.86 L 520.86 195.61 L 517.84 195.75 L 515.01 196.26 L 512.54 197.12 L 510.53 198.27 L' +
  '508.91 199.62 L 507.61 201.14 L 506.55 202.80 L 505.80 204.27 L 505.39 205.63 L 505.16 ' +
  '207.38 L 504.97 210.05 L 505.10 214.86 L 505.65 221.16 L 506.26 226.63 L 506.55 228.97 L' +
  '506.56 229.76 L 506.48 231.62 L 506.16 233.81 L 505.45 235.60 L 504.44 236.78 L 503.27 ' +
  '237.70 L 501.85 238.48 L 500.08 239.22 L 497.33 239.77 L 493.82 239.99 L 490.80 240.03 L' +
  '489.52 240.01 L 408.31 238.12 L 407.10 238.13 L 404.61 238.09 L 400.79 237.94 L 395.96 ' +
  '237.63 L 392.23 237.22 L 389.86 236.83 L 388.73 236.58 L 300.60 221.40 L 298.90 221.46 L' +
  '294.87 221.69 L 290.12 222.17 L 286.25 222.98 L 283.54 224.07 L 281.14 225.36 L 278.92 ' +
  '226.83 L 276.78 228.50 L 274.62 230.95 L 272.64 234.04 L 271.19 236.68 L 270.63 237.80 L' +
  '257.27 272.77 L 256.48 274.59 L 255.18 277.27 L 253.69 279.80 L 252.33 281.35 L 251.28 ' +
  '282.36 L 250.27 283.12 L 249.03 283.80 L 247.31 284.55 L 245.15 285.26 L 242.74 285.81 L' +
  '240.28 286.07 L 238.06 285.97 L 236.02 285.56 L 234.03 284.91 L 232.12 284.04 L 229.93 ' +
  '282.67 L 227.20 280.32 L 224.76 277.87 L 223.23 276.22 L 192.73 236.54 L 190.17 233.88 L' +
  '183.90 227.44 L 176.06 219.56 L 168.76 212.57 L 162.43 206.86 L 155.99 201.25 L 149.31 ' +
  '195.79 L 142.27 190.50 L 134.71 185.35 L 126.74 180.36 L 118.65 175.63 L 110.73 171.26 L' +
  '102.99 167.27 L 95.31 163.61 L 87.77 160.22 L 80.45 157.06 L 73.00 154.12 L 65.50 151.41 ' +
  'L 58.70 148.93 L 53.33 146.66 L 49.89 144.90 L 47.92 143.70 L 46.67 142.70 L 45.39 ' +
  '141.52 L 44.01 140.23 L 42.93 139.03 L 42.08 137.77 L 41.38 136.25 L 40.77 134.34 L' +
  '40.28 132.18 L 40.02 130.01 L 40.08 128.05 L 40.38 126.43 L 40.81 125.03 L 41.42 123.72 ' +
  'L 42.29 122.37 L 43.28 120.92 L 44.34 119.46 L 45.59 118.09 L 47.16 116.88 L 49.22 ' +
  '115.80 L 51.61 114.80 L 54.06 113.97 L 56.26 113.41 L 58.19 113.19 L 60.04 113.26 L' +
  '61.88 113.52 L 63.73 113.85 L 65.64 114.31 L 67.57 114.97 L 69.47 115.78 L 71.30 116.69 ' +
  'L 72.94 117.65 L 74.44 118.70 L 76.02 119.92 L 77.93 121.42 L 79.86 123.04 L 81.80 ' +
  '124.80 L 84.41 127.07 L 88.34 130.26 L 104.24 141.49 L 133.00 161.31 L 160.55 180.19 L' +
  '172.86 188.60 L 173.91 189.24 L 176.47 190.71 L 179.67 192.39 L 182.64 193.65 L 185.17 ' +
  '194.34 L 187.69 194.80 L 190.29 195.08 L 193.05 195.23 L 195.82 195.30 L 198.62 195.24 L' +
  '201.71 194.93 L 205.35 194.28 L 209.72 193.03 L 214.60 191.23 L 219.67 189.22 L 224.59 ' +
  '187.34 L 229.45 185.50 L 234.39 183.56 L 239.07 181.86 L 243.19 180.72 L 246.41 180.18 L' +
  '248.92 180.00 L 251.25 180.01 L 253.92 180.09 L 257.68 180.32 L 262.04 180.75 L 265.66 ' +
  '181.16 L 267.16 181.35 L 428.01 209.15 L 430.11 209.46 L 433.29 209.79 L 436.51 209.87 L' +
  '438.88 209.48 L 440.89 208.79 L 442.71 207.86 L 444.40 206.73 L 446.02 205.34 L 447.68 ' +
  '203.31 L 449.10 201.23 L 449.97 199.85 L 468.39 145.71 L 468.93 144.66 L 470.31 142.18 L' +
  '472.14 139.25 L 474.06 136.88 L 475.87 135.18 L 477.70 133.65 L 479.65 132.32 L 481.82 ' +
  '131.23 L 483.94 130.44 L 485.92 129.90 L 488.10 129.43 L 490.80 128.86 L 494.59 128.83 L' +
  '498.95 129.62 L 502.54 130.58 L 504.03 131.04 L 642.43 214.36 L 644.24 215.87 L 647.11 ' +
  '218.40 L 650.22 221.44 L 652.96 224.61 L 655.56 228.16 L 657.73 231.38 L 659.02 233.41 L' +
  '730.48 388.56 L 730.74 389.09 L 731.38 390.32 L 732.20 391.69 L 733.00 392.66 L 733.63 ' +
  '393.13 L 734.16 393.40 L 734.74 393.53 L 735.53 393.61 L 736.79 393.51 L 738.36 393.18 L' +
  '739.69 392.83 L 740.26 392.66 L 741.00 392.35 L 742.80 391.64 L 744.98 390.89 L 746.88 ' +
  '390.46 L 748.22 390.33 L 749.32 390.33 L 750.42 390.55 L 751.77 391.09 L 753.08 391.83 L' +
  '754.18 392.80 L 755.46 394.30 L 757.29 396.61 L 759.96 400.38 L 763.11 405.33 L 766.19 ' +
  '410.38 L 768.64 414.43 L 770.19 416.85 L 771.24 418.38 L 772.26 419.90 L 773.69 422.31 L' +
  '776.08 426.85 L 779.00 432.72 L 781.48 437.81 L 782.52 439.97 L 798.99 480.64 L 799.38 ' +
  '482.66 L 799.83 485.79 L 800.00 489.05 L 799.60 491.68 L 798.87 494.14 L 797.87 496.43 L' +
  '796.63 498.43 L 795.19 500.02 L 793.70 501.37 L 792.14 502.54 L 790.49 503.55 L 788.72 ' +
  '504.42 L 786.87 505.18 Z'

/** @deprecated Alias kept so older imports keep working during rename. */
export const NORDSCHLEIFE_PATH = GP_STRECKE_PATH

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

export function baseSpeedAt(progress: number): number {
  const kind = zoneAt(progress).kind
  if (kind === 'aerobrake') return 0.42
  if (kind === 'drs') return 1.55
  return 1.05 // MaxP cornering
}

export function speedAt(
  progress: number,
  scenario: LapScenario,
  role: 'vi' | 'dil',
): number {
  const kind = zoneAt(progress).kind
  let v = baseSpeedAt(progress)
  if (role === 'vi' && kind === 'drs') v *= scenario.viDrsBias
  if (role === 'dil' && kind === 'aerobrake') v /= scenario.dilBrakeBias
  if (role === 'dil' && kind === 'drs') v *= 0.92
  if (role === 'vi' && kind === 'maxp') v *= 1.04
  return Math.max(0.2, v)
}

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

export function progressAtTime(
  timeMap: { progress: number; t: number }[],
  t: number,
): number {
  if (t <= 0) return 0
  const last = timeMap[timeMap.length - 1]!
  if (t >= last.t) return 1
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

export function wallClockScale(scenario: LapScenario): number {
  const maxT = Math.max(scenario.viTimeS, scenario.dilTimeS)
  return ANIM_DURATION_S / maxT
}

export function formatLapTime(seconds: number): string {
  return `${seconds.toFixed(2)}s`
}
