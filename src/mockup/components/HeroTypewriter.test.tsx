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

  it('shows full copy immediately when reduced motion is preferred', () => {
    mockMatchMedia(true)
    render(<HeroTypewriter />)
    const el = screen.getByTestId('hero-typewriter')
    expect(el.getAttribute('aria-label')).toBe(HERO_SUPPORTING_LINE)
    expect(el.textContent).toBe(HERO_SUPPORTING_LINE)
    expect(el.querySelector('.hero-typewriter-cursor')).toBeNull()
  })

  it('types the supporting line after delay, then keeps it', () => {
    mockMatchMedia(false)
    render(<HeroTypewriter />)
    const el = screen.getByTestId('hero-typewriter')
    expect(el.textContent).toBe('')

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
