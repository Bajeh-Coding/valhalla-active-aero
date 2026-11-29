import { describe, expect, it } from 'vitest'
import { MOCK_CHAPTERS } from './chapters'

describe('MOCK_CHAPTERS display numbering', () => {
  it('keeps the cinema title unnumbered and content chapters 1–9', () => {
    expect(MOCK_CHAPTERS).toHaveLength(10)

    const [title, ...content] = MOCK_CHAPTERS
    expect(title?.id).toBe('cadru')
    expect(title?.number).toBeNull()
    expect(title?.kicker).toBe('')

    expect(content).toHaveLength(9)
    expect(content.map((ch) => ch.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(content.map((ch) => ch.kicker)).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
      '06',
      '07',
      '08',
      '09',
    ])

    expect(content[0]?.id).toBe('kamm')
    expect(content[3]?.id).toBe('state-machine')
    expect(content[3]?.simulator).toBe(true)
    expect(content[4]?.id).toBe('nurburgring')
    expect(content[4]?.number).toBe(5)
    expect(content[4]?.lapSim).toBe(true)
    expect(content[8]?.id).toBe('concluzii')
  })
})
