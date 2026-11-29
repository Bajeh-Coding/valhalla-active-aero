import { describe, expect, it } from 'vitest'
import {
  ANIM_DURATION_S,
  LAP_SCENARIOS,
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
  it('maps Coach Dave Nordschleife sectors to brake / DRS kinds', () => {
    expect(zoneAt(0.12).kind).toBe('neutral') // Flugplatz crest lift
    expect(zoneAt(0.22).kind).toBe('drs') // Schwedenkreuz flat run
    expect(zoneAt(0.35).kind).toBe('brake') // Aremberg
    expect(zoneAt(0.4).kind).toBe('drs') // Fuchsröhre flat
    expect(zoneAt(0.46).kind).toBe('brake') // Adenauer Forst
    expect(zoneAt(0.57).kind).toBe('brake') // Wehrseifen
    expect(zoneAt(0.76).kind).toBe('brake') // Brünnchen
    expect(zoneAt(0.8).kind).toBe('drs') // Pflanzgarten / Bellof
    expect(zoneAt(0.9).kind).toBe('drs') // Döttinger Höhe
    expect(zoneAt(0.97).kind).toBe('brake') // Tiergarten / Hohenrain
  })

  it('VI is faster than Pilot on DRS in Pasiv Original', () => {
    const s = getScenario('pasiv-original')
    const vi = speedAt(0.9, s, 'vi')
    const dil = speedAt(0.9, s, 'dil')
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
