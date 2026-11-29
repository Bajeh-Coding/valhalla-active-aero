import { describe, expect, it } from 'vitest'
import {
  ANIM_DURATION_S,
  LAP_SCENARIOS,
  TRACK_ZONES,
  buildTimeMap,
  formatLapTime,
  getScenario,
  progressAtTime,
  speedAt,
  wallClockScale,
  zoneAt,
} from './nurburgringLap'

describe('nurburgringLap scenarios', () => {
  it('locks the three guide Figura 6.1 times', () => {
    expect(LAP_SCENARIOS.map((s) => [s.id, s.viTimeS, s.dilTimeS])).toEqual([
      ['pasiv-original', 115.48, 134.82],
      ['pasiv-nou', 114.08, 131.61],
      ['activ-maxp', 112.29, 129.06],
    ])
  })

  it('MaxP vs Pasiv Nou human delta is −2.55 s', () => {
    const nou = getScenario('pasiv-nou')
    const maxp = getScenario('activ-maxp')
    expect(maxp.dilTimeS - nou.dilTimeS).toBeCloseTo(-2.55, 2)
  })
})

describe('nurburgringLap zones & pacing', () => {
  it('covers the full lap with Valhalla DRS / MaxP / Aerobrake only', () => {
    expect(TRACK_ZONES.every((z) => z.end > z.start)).toBe(true)
    expect(TRACK_ZONES[0]!.start).toBe(0)
    expect(TRACK_ZONES[TRACK_ZONES.length - 1]!.end).toBe(1)
    for (let i = 1; i < TRACK_ZONES.length; i++) {
      expect(TRACK_ZONES[i]!.start).toBe(TRACK_ZONES[i - 1]!.end)
    }
    const kinds = new Set(TRACK_ZONES.map((z) => z.kind))
    expect(kinds).toEqual(new Set(['drs', 'maxp', 'aerobrake']))
  })

  it('maps GP sectors to DRS / MaxP / Aerobrake', () => {
    expect(zoneAt(0.05).kind).toBe('drs') // S/F straight
    expect(zoneAt(0.16).kind).toBe('aerobrake') // T1 Yokohama entry
    expect(zoneAt(0.24).kind).toBe('maxp') // Mercedes-Arena
    expect(zoneAt(0.34).kind).toBe('drs') // run to Dunlop
    expect(zoneAt(0.4).kind).toBe('aerobrake') // T7 Dunlop entry
    expect(zoneAt(0.5).kind).toBe('maxp') // Dunlop hairpin
    expect(zoneAt(0.58).kind).toBe('drs') // exit Dunlop
    expect(zoneAt(0.65).kind).toBe('maxp') // Schumacher-S
    expect(zoneAt(0.75).kind).toBe('maxp') // Bit-Kurve
    expect(zoneAt(0.81).kind).toBe('drs') // ADVAN back straight
    expect(zoneAt(0.86).kind).toBe('aerobrake') // Veedol entry
    expect(zoneAt(0.92).kind).toBe('maxp') // Veedol / Coca-Cola
    expect(zoneAt(0.97).kind).toBe('drs') // exit to S/F
  })

  it('VI is faster than Pilot on DRS in Pasiv Original', () => {
    const s = getScenario('pasiv-original')
    const vi = speedAt(0.81, s, 'vi')
    const dil = speedAt(0.81, s, 'dil')
    expect(vi).toBeGreaterThan(dil)
  })

  it('time maps finish at exact lap times', () => {
    const s = getScenario('pasiv-original')
    const viMap = buildTimeMap(s, 'vi')
    const dilMap = buildTimeMap(s, 'dil')
    expect(viMap[viMap.length - 1]!.t).toBeCloseTo(s.viTimeS, 5)
    expect(dilMap[dilMap.length - 1]!.t).toBeCloseTo(s.dilTimeS, 5)
    expect(progressAtTime(viMap, s.viTimeS)).toBe(1)
    expect(progressAtTime(dilMap, 0)).toBe(0)
    expect(progressAtTime(viMap, s.viTimeS / 2)).toBeGreaterThan(0.2)
    expect(progressAtTime(viMap, s.viTimeS / 2)).toBeLessThan(0.8)
  })

  it('scales wall clock to ANIM_DURATION_S on the longer car', () => {
    const s = getScenario('pasiv-original')
    expect(wallClockScale(s) * s.dilTimeS).toBeCloseTo(ANIM_DURATION_S, 5)
  })

  it('formats lap times to hundredths', () => {
    expect(formatLapTime(115.48)).toBe('115.48s')
  })
})
