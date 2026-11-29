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
  'M 314.18,567.08 C 309.67,560.25 310.80,558.55 305.81,558.22 C 303.50,558.07' +
  ' 300.66,558.25 297.52,563.87 C 295.80,566.97 294.02,569.38 291.43,571.69 C 286.31,576.25' +
  ' 280.88,580.02 274.20,580.00 C 267.25,579.99 265.00,576.47 256.78,573.86 C 251.14,572.07' +
  ' 241.28,571.63 238.13,573.12 C 235.60,574.32 236.01,574.49 234.02,574.75 C 231.47,575.06' +
  ' 229.09,573.63 227.22,571.62 C 224.33,568.53 223.10,566.32 220.29,562.63 C 218.24,559.96' +
  ' 214.86,558.28 213.05,555.15 C 211.84,553.05 212.30,551.93 209.50,549.78 C 207.52,548.27' +
  ' 198.96,548.41 193.21,546.41 C 188.78,544.87 189.18,538.98 186.22,534.43 C 183.31,529.96' +
  ' 168.40,521.12 159.89,513.97 C 149.78,503.36 149.36,502.29 145.29,497.75 C 141.22,493.18' +
  ' 137.69,489.67 134.43,485.15 C 132.18,482.02 130.07,477.40 130.69,472.03 C 132.06,460.19' +
  ' 138.80,450.70 138.92,437.23 C 139.01,427.98 139.68,423.74 137.56,408.52 C 136.70,402.37' +
  ' 134.60,398.18 132.32,392.42 C 127.03,379.15 121.06,366.08 114.10,353.23 C 111.48,348.42' +
  ' 107.69,344.68 103.36,342.13 C 98.49,339.26 92.58,336.86 87.13,334.14 C 84.40,332.77' +
  ' 83.12,329.62 83.64,326.90 C 84.69,321.51 92.35,321.12 101.36,316.93 C 112.31,311.82' +
  ' 117.15,308.86 123.33,303.44 C 130.98,296.73 137.80,292.09 145.29,284.85 C 150.51,279.81' +
  ' 155.00,276.63 159.15,268.37 C 161.47,263.74 163.10,259.91 164.38,254.52 C 166.25,246.67' +
  ' 164.55,239.78 165.75,235.56 C 167.20,230.50 172.93,229.61 173.74,225.82 C 174.50,222.33' +
  ' 170.28,218.21 172.25,213.10 C 173.45,209.96 181.45,205.82 187.22,200.74 C 191.83,196.68' +
  ' 191.21,195.70 195.71,190.89 C 204.31,181.64 204.91,182.99 214.17,172.54 C 218.04,168.17' +
  ' 220.79,164.20 221.92,158.68 C 223.38,151.51 220.04,145.08 217.54,139.34 C 216.74,137.48' +
  ' 215.30,136.35 212.93,135.48 C 210.94,134.75 207.72,135.72 205.56,134.86 C 201.83,133.35' +
  ' 199.58,132.22 196.08,129.48 C 191.77,126.11 189.92,123.12 189.71,120.50 C 189.47,117.26' +
  ' 191.41,116.09 193.83,115.01 C 199.19,112.61 206.96,108.24 212.43,102.65 C 215.51,99.51' +
  ' 213.98,95.52 215.68,91.30 C 216.63,88.92 218.74,85.01 221.54,82.31 C 225.53,78.45' +
  ' 231.23,76.43 238.13,79.57 C 245.25,82.81 251.12,86.44 257.98,92.80 C 259.86,94.54' +
  ' 259.17,100.06 263.09,99.91 C 268.29,99.71 265.64,96.30 271.08,93.67 C 279.65,89.53' +
  ' 291.28,89.08 299.90,91.30 C 303.94,92.30 308.65,94.68 312.76,94.04 C 318.10,93.21' +
  ' 320.04,88.76 320.49,86.68 C 321.54,81.94 320.34,74.99 322.99,71.59 C 325.71,68.10' +
  ' 327.05,66.22 344.09,60.73 C 360.24,55.51 366.05,58.49 374.41,55.23 C 383.95,51.51' +
  ' 391.57,39.54 398.99,40.01 C 402.91,40.26 406.63,42.31 407.36,46.87 C 408.66,55.10' +
  ' 406.66,63.21 406.60,70.71 C 406.48,87.56 411.35,96.99 414.72,100.66 C 421.36,107.88' +
  ' 428.44,112.20 436.55,116.00 C 442.67,118.87 447.53,121.64 456.02,121.75 C 472.05,121.96' +
  ' 484.22,121.87 496.45,124.62 C 504.35,126.39 512.48,128.41 519.17,132.98 C 524.29,136.47' +
  ' 527.08,139.79 532.02,142.83 C 541.13,148.45 547.70,151.06 555.23,149.95 C 561.16,149.09' +
  ' 569.58,143.55 575.94,138.23 C 581.32,133.72 586.23,126.87 593.16,125.37 C 603.53,123.12' +
  ' 608.62,124.45 615.51,121.62 C 621.60,119.12 624.69,119.07 626.37,120.63 C 630.67,124.60' +
  ' 627.50,129.10 624.49,131.35 C 617.50,136.60 605.69,146.12 602.27,146.96 C 594.06,148.98' +
  ' 595.63,155.87 597.46,157.68 C 601.73,161.91 608.16,158.86 608.99,155.78 C 609.59,153.48' +
  ' 611.36,152.03 614.85,149.54 C 618.84,146.68 623.01,144.48 630.57,141.80 C 633.86,140.63' +
  ' 636.06,139.45 644.93,138.43 C 651.32,137.69 657.84,129.36 663.01,121.94 C 669.68,112.40' +
  ' 663.41,110.77 664.92,105.28 C 666.17,100.70 667.40,95.97 673.28,91.92 C 678.38,88.41' +
  ' 705.25,97.43 707.22,98.66 C 711.98,101.59 714.29,107.22 718.70,109.27 C 723.82,111.64' +
  ' 725.92,111.67 730.18,113.63 C 733.18,115.01 742.55,128.46 742.66,132.11 C 742.86,138.12' +
  ' 732.50,154.55 738.67,159.93 C 744.13,164.69 745.74,163.34 751.91,166.42 C 756.14,168.55' +
  ' 756.14,175.42 756.39,180.15 C 756.64,184.77 756.52,190.88 752.77,192.88 C 745.29,196.87' +
  ' 735.15,190.75 726.69,193.13 C 722.19,194.39 723.70,200.24 718.08,207.36 C 711.55,215.61' +
  ' 708.47,224.81 708.47,229.94 C 708.47,237.56 709.22,247.29 708.60,254.16 C 708.27,257.84' +
  ' 706.18,261.98 702.86,263.63 C 697.37,266.38 692.19,265.89 687.63,269.13 C 682.76,272.58' +
  ' 679.89,276.40 675.41,281.35 C 671.03,286.18 670.27,289.05 667.54,294.96 C 665.18,300.07' +
  ' 663.17,302.20 660.43,305.45 C 657.99,308.32 654.21,309.71 651.07,311.81 C 648.08,313.80' +
  ' 645.36,317.10 640.34,318.42 C 626.71,322.00 613.83,327.85 600.78,328.77 C 592.19,329.39' +
  ' 589.30,318.67 580.81,318.79 C 577.27,318.85 573.87,320.76 570.83,322.91 C 565.65,326.57' +
  ' 560.46,329.04 560.85,333.40 C 562.10,347.25 587.92,346.37 594.79,357.10 C 597.03,360.61' +
  ' 600.34,365.61 599.78,374.08 C 599.48,378.70 595.74,382.53 592.29,385.30 C 584.25,391.80' +
  ' 556.10,407.77 537.63,418.87 L 446.53,475.40 C 429.81,485.89 403.28,501.56 396.12,506.98' +
  ' C 378.91,519.98 364.05,544.50 360.13,550.09 C 357.70,553.57 349.43,559.41 348.50,562.06' +
  ' C 347.45,565.15 347.76,570.99 344.69,573.16 C 341.00,575.79 339.04,574.75 335.25,574.81' +
  ' C 331.98,574.86 332.88,575.61 329.35,576.36 C 326.54,576.96 321.11,576.62 316.25,569.86' +
  ' L 314.18,567.08 Z'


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
