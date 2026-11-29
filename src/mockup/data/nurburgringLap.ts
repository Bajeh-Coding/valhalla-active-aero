/**
 * Cap 5 — Nürburgring Nordschleife dual-car lap simulation (DIL Figura 6.1 times).
 *
 * Circuit: Nordschleife silhouette (not GP-Strecke). Path = continuous centerline;
 * F1-style apex bias is applied to car markers only.
 *
 * Racing-line intent from official FIA / FIA-adjacent Nordschleife racing:
 *   - FIA WTCR Race of Germany (Nordschleife / 24h layout) — FIA.com race reports
 *   - ADAC 24h Nürburgring (FIA Grade combined layout) — Full Grip 24h turn guide
 *   - Coach Dave Academy Nordschleife track guide (AC Evo)
 *
 * Zone kinds follow Valhalla Active Aero state machine (Cap 4):
 *   DRS       — low drag on flat / straight runs (|ay| low, throttle)
 *   MaxP      — cornering aero-balance through technical complexes
 *   Aerobrake — airbrake under heavy braking entries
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

/** Valhalla Active Aero modes shown on the Nordschleife silhouette. */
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
 * Progress zones clockwise from S/F on NORDSCHLEIFE_PATH.
 *
 * Mapped from FIA WTCR / 24h Nürburgring racing-line notes + Full Grip / Coach Dave
 * sector intent onto Valhalla DRS / MaxP / Aerobrake (Cap 4).
 *
 * Honest limits: schematic centerline (no GPS telemetry file); sector bands, not
 * exact boards; climb Bergwerk→Karussell is compressed in the art.
 */
export const TRACK_ZONES: readonly TrackZone[] = [
  {
    id: 'hatzenbach-entry',
    kind: 'aerobrake',
    start: 0.0,
    end: 0.04,
    label: 'Schmitz / Hatzenbach entry — Aerobrake',
    intensity: 1.05,
  },
  {
    id: 'hatzenbach-hocheichen',
    kind: 'maxp',
    start: 0.04,
    end: 0.1,
    label: 'Hatzenbach / Hocheichen — MaxP',
    intensity: 1.1,
  },
  {
    id: 'flugplatz',
    kind: 'maxp',
    start: 0.1,
    end: 0.14,
    label: 'Flugplatz crest — MaxP (lift / commit)',
    intensity: 1.05,
  },
  {
    id: 'schwedenkreuz-run',
    kind: 'drs',
    start: 0.14,
    end: 0.33,
    label: 'Kottenborn / Schwedenkreuz flat run — DRS',
    intensity: 1.2,
  },
  {
    id: 'aremberg',
    kind: 'aerobrake',
    start: 0.33,
    end: 0.37,
    label: 'Aremberg entry — Aerobrake',
    intensity: 1.25,
  },
  {
    id: 'fuchsroehre',
    kind: 'drs',
    start: 0.37,
    end: 0.43,
    label: 'Fuchsröhre / Foxhole flat — DRS',
    intensity: 1.1,
  },
  {
    id: 'adenauer-forst',
    kind: 'aerobrake',
    start: 0.43,
    end: 0.5,
    label: 'Adenauer Forst (brake uphill) — Aerobrake',
    intensity: 1.25,
  },
  {
    id: 'metzgesfeld-kallenhard',
    kind: 'maxp',
    start: 0.5,
    end: 0.55,
    label: 'Metzgesfeld / Miss-Hit-Miss — MaxP',
    intensity: 1.1,
  },
  {
    id: 'wehrseifen',
    kind: 'aerobrake',
    start: 0.55,
    end: 0.59,
    label: 'Wehrseifen — Aerobrake',
    intensity: 1.2,
  },
  {
    id: 'breidscheid',
    kind: 'maxp',
    start: 0.59,
    end: 0.61,
    label: 'Breidscheid / Ex-Mühle — MaxP',
    intensity: 1.05,
  },
  {
    id: 'bergwerk',
    kind: 'aerobrake',
    start: 0.61,
    end: 0.64,
    label: 'Bergwerk — Aerobrake',
    intensity: 1.3,
  },
  {
    id: 'kesselchen-climb',
    kind: 'drs',
    start: 0.64,
    end: 0.655,
    label: 'Climb toward Klostertal — DRS',
    intensity: 1.05,
  },
  {
    id: 'karussell-hohe-acht',
    kind: 'aerobrake',
    start: 0.655,
    end: 0.72,
    label: 'Steilstrecke / Karussell / Hohe Acht — Aerobrake',
    intensity: 1.25,
  },
  {
    id: 'run-to-brunnchen',
    kind: 'drs',
    start: 0.72,
    end: 0.745,
    label: 'Downhill run to Brünnchen — DRS',
    intensity: 1.05,
  },
  {
    id: 'brunnchen',
    kind: 'aerobrake',
    start: 0.745,
    end: 0.78,
    label: 'Brünnchen — Aerobrake',
    intensity: 1.15,
  },
  {
    id: 'pflanzgarten-bellof',
    kind: 'drs',
    start: 0.78,
    end: 0.825,
    label: 'Pflanzgarten / Bellof-S — DRS',
    intensity: 1.1,
  },
  {
    id: 'schwalben-kleines',
    kind: 'aerobrake',
    start: 0.825,
    end: 0.87,
    label: 'Schwalbenschwanz / Kleines Karussell — Aerobrake',
    intensity: 1.15,
  },
  {
    id: 'doettinger',
    kind: 'drs',
    start: 0.87,
    end: 0.935,
    label: 'Galgenkopf exit / Döttinger Höhe — DRS',
    intensity: 1.4,
  },
  {
    id: 'tiergarten-hohenrain',
    kind: 'aerobrake',
    start: 0.935,
    end: 1.0,
    label: 'Tiergarten / Hohenrain — Aerobrake',
    intensity: 1.25,
  },
] as const

export const TRACK_ZONE_CALLOUTS: readonly TrackZoneCallout[] = [
  {
    zoneId: 'schwedenkreuz-run',
    shortLabel: 'DRS Schwedenkreuz',
    x: 210,
    y: 455,
    kind: 'drs',
  },
  {
    zoneId: 'aremberg',
    shortLabel: 'Aerobrake Aremberg',
    x: 170,
    y: 308,
    kind: 'aerobrake',
    anchor: 'end',
  },
  {
    zoneId: 'adenauer-forst',
    shortLabel: 'Aerobrake AF',
    x: 252,
    y: 102,
    kind: 'aerobrake',
  },
  {
    zoneId: 'metzgesfeld-kallenhard',
    shortLabel: 'MaxP Metzgesfeld',
    x: 380,
    y: 28,
    kind: 'maxp',
  },
  {
    zoneId: 'wehrseifen',
    shortLabel: 'Aerobrake Wehrseifen',
    x: 430,
    y: 30,
    kind: 'aerobrake',
  },
  {
    zoneId: 'bergwerk',
    shortLabel: 'Aerobrake Bergwerk',
    x: 500,
    y: 88,
    kind: 'aerobrake',
  },
  {
    zoneId: 'karussell-hohe-acht',
    shortLabel: 'Aerobrake Karussell',
    x: 560,
    y: 100,
    kind: 'aerobrake',
  },
  {
    zoneId: 'brunnchen',
    shortLabel: 'Aerobrake Brünnchen',
    x: 680,
    y: 180,
    kind: 'aerobrake',
    anchor: 'end',
  },
  {
    zoneId: 'pflanzgarten-bellof',
    shortLabel: 'DRS Pflanzgarten',
    x: 620,
    y: 230,
    kind: 'drs',
  },
  {
    zoneId: 'doettinger',
    shortLabel: 'DRS Döttinger',
    x: 448,
    y: 358,
    kind: 'drs',
  },
  {
    zoneId: 'tiergarten-hohenrain',
    shortLabel: 'Aerobrake Hohenrain',
    x: 360,
    y: 432,
    kind: 'aerobrake',
  },
] as const

export const ANIM_DURATION_S = 14

export const CAR_COLORS = {
  vi: '#9aa3ad',
  dil: '#00665e',
} as const

/**
 * Nordschleife centerline for Cap 5 (viewBox 840×620).
 * Racing bias is applied to car markers only — path stroke stays continuous.
 */
export const NORDSCHLEIFE_PATH =
  'M 347.00 448.50 L 329.00 450.25 L 318.50 453.25 L 311.25 451.00 L 300.75 459.00 L 290.50 ' +
  '464.25 L 277.50 474.00 L 267.25 478.50 L 263.50 482.00 L 254.75 486.75 L 243.00 485.75 L' +
  '225.00 513.50 L 229.75 535.00 L 232.25 548.00 L 204.25 563.00 L 180.00 580.50 L 166.75 ' +
  '584.25 L 161.00 578.75 L 163.75 571.00 L 164.25 563.75 L 181.25 547.00 L 191.50 524.75 L' +
  '205.75 494.25 L 210.00 483.00 L 199.50 472.25 L 196.75 460.75 L 230.75 430.25 L 271.25 ' +
  '421.00 L 307.25 412.00 L 315.25 406.00 L 293.25 407.25 L 268.00 405.00 L 247.75 389.75 L' +
  '244.50 381.25 L 239.00 379.25 L 203.25 348.25 L 191.25 329.00 L 195.50 305.00 L 191.00 ' +
  '298.00 L 195.75 278.50 L 183.75 235.25 L 180.50 215.50 L 197.50 202.50 L 208.25 187.00 L' +
  '216.00 186.75 L 228.50 178.25 L 243.25 154.75 L 276.25 122.50 L 286.00 108.75 L 277.75 ' +
  '98.00 L 270.50 95.00 L 278.75 74.00 L 284.25 70.75 L 291.00 69.75 L 302.00 54.00 L' +
  '308.75 55.00 L 329.50 66.75 L 339.00 64.00 L 358.75 62.00 L 373.25 48.50 L 393.25 43.25 ' +
  'L 417.75 37.00 L 430.75 41.00 L 430.75 61.00 L 436.00 76.00 L 447.75 83.50 L 477.25 ' +
  '90.25 L 513.00 107.00 L 532.50 112.75 L 546.50 107.00 L 564.25 102.75 L 576.50 106.50 L' +
  '576.75 118.50 L 588.00 120.50 L 610.75 99.00 L 633.50 90.50 L 647.25 106.50 L 662.00 ' +
  '119.50 L 664.50 140.00 L 675.25 167.75 L 665.50 175.75 L 654.25 181.25 L 642.25 180.75 L' +
  '632.25 204.75 L 621.75 216.00 L 621.25 223.75 L 608.50 226.75 L 595.75 237.50 L 584.75 ' +
  '246.25 L 557.25 249.50 L 539.25 246.25 L 536.00 248.75 L 542.00 257.50 L 549.25 275.00 L' +
  '547.25 286.75 L 537.75 291.25 L 526.00 300.25 L 486.25 323.25 L 422.25 353.25 L 404.25 ' +
  '363.25 L 409.25 367.75 L 399.75 368.25 L 336.00 425.00 L 319.00 448.50 Z'

/** @deprecated Alias kept during rename away from GP-Strecke experiment. */
export const GP_STRECKE_PATH = NORDSCHLEIFE_PATH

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
