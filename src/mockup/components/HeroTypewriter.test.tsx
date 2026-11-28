import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, render, screen } from '@testing-library/react'
import { HERO_SUPPORTING_LINE, HeroTypewriter } from './HeroTypewriter'

function mockMatchMedia(reduced: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: reduced && query.includes('prefers-reduced-motion: reduce'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

describe('HeroTypewriter', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('stays empty until ready even after the start delay', () => {
    mockMatchMedia(false)
    render(<HeroTypewriter ready={false} />)
    const el = screen.getByTestId('hero-typewriter')
    expect(el.textContent).toBe('')

    act(() => {
      vi.advanceTimersByTime(900 + HERO_SUPPORTING_LINE.length * 28 + 100)
    })
    expect(el.textContent).toBe('')
    expect(el.querySelector('.hero-typewriter-cursor')).toBeNull()
  })

  it('shows full copy immediately when reduced motion is preferred and ready', () => {
    mockMatchMedia(true)
    render(<HeroTypewriter ready />)
    const el = screen.getByTestId('hero-typewriter')
    expect(el.getAttribute('aria-label')).toBe(HERO_SUPPORTING_LINE)
    expect(el.textContent).toBe(HERO_SUPPORTING_LINE)
    expect(el.querySelector('.hero-typewriter-cursor')).toBeNull()
  })

  it('keeps reduced-motion copy hidden until ready', () => {
    mockMatchMedia(true)
    const { rerender } = render(<HeroTypewriter ready={false} />)
    const el = screen.getByTestId('hero-typewriter')
    expect(el.textContent).toBe('')

    rerender(<HeroTypewriter ready />)
    expect(el.textContent).toBe(HERO_SUPPORTING_LINE)
  })

  it('types the supporting line after ready + delay, then keeps it', () => {
    mockMatchMedia(false)
    const { rerender } = render(<HeroTypewriter ready={false} />)
    const el = screen.getByTestId('hero-typewriter')
    expect(el.textContent).toBe('')

    act(() => {
      vi.advanceTimersByTime(900)
    })
    expect(el.textContent).toBe('')

    rerender(<HeroTypewriter ready />)
    expect(el.textContent).toBe('')
    expect(el.querySelector('.hero-typewriter-cursor')).not.toBeNull()

    act(() => {
      vi.advanceTimersByTime(900)
    })
    expect(el.textContent?.length ?? 0).toBeLessThanOrEqual(1)

    act(() => {
      vi.advanceTimersByTime(HERO_SUPPORTING_LINE.length * 28 + 50)
    })
    expect(el.textContent).toBe(HERO_SUPPORTING_LINE)
    expect(el.querySelector('.hero-typewriter-cursor')).toBeNull()
  })
})
