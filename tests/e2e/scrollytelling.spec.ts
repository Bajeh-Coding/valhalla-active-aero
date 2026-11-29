import { expect, test, type ConsoleMessage, type Page } from '@playwright/test'

const KNOWN_BENIGN = [/Download the React DevTools/i]

function isBenignConsole(msg: ConsoleMessage): boolean {
  return KNOWN_BENIGN.some((re) => re.test(msg.text()))
}

async function attachErrorTrap(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message}`)
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error' && !isBenignConsole(msg)) {
      errors.push(`console.error: ${msg.text()}`)
    }
  })
  return errors
}

const CHAPTER_IDS = [
  'cadru',
  'kamm',
  'modelare-14dof',
  'pachet-aero',
  'state-machine',
  'nurburgring',
  'valhalla-serie',
  'pi-rom',
  'discutii',
  'concluzii',
] as const

async function dismissBootSplash(page: Page) {
  const start = page.getByTestId('boot-splash-start')
  await expect(start).toBeVisible({ timeout: 15_000 })
  await start.click()
}

/** Instant scroll — avoids Playwright stability waits on R3F/canvas chapters. */
async function scrollChapter(page: Page, testId: string) {
  await page.getByTestId(testId).evaluate((el) =>
    el.scrollIntoView({ block: 'start', behavior: 'instant' }),
  )
}

async function gotoApp(page: Page) {
  // Splash still requires Start; reduced motion skips the logo hold.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'networkidle' })
  await dismissBootSplash(page)
  await expect(page.getByTestId('mockup-talk')).toBeVisible({
    timeout: 30_000,
  })
  await page.waitForTimeout(500)
}

test.describe('Boot splash', () => {
  test('Start → logo → presentation', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.getByTestId('boot-splash')).toBeVisible()
    await expect(page.getByTestId('boot-splash-start')).toBeVisible()
    await expect(page.getByTestId('app-shell')).toHaveCSS('opacity', '0')

    await page.getByTestId('boot-splash-start').click()
    await expect(page.getByTestId('boot-splash-logo')).toBeVisible({
      timeout: 5_000,
    })
    await expect(page.getByTestId('app-shell')).toHaveCSS('opacity', '1', {
      timeout: 8_000,
    })
    await expect(page.getByTestId('boot-splash')).toHaveCount(0, {
      timeout: 3_000,
    })
    await expect(page.getByTestId('chapter-cadru')).toBeVisible()
    // Title page is unnumbered — not in top nav; content nav starts at 1 (kamm).
    await expect(page.getByTestId('nav-cadru')).toHaveCount(0)
    await expect(page.getByTestId('nav-kamm')).toHaveText(/^\s*1\s*$/)
    await expect(page.getByTestId('nav-kamm')).not.toHaveAttribute(
      'aria-current',
      'true',
    )
  })
})

test.describe('Mockup titlu + 9 capitole E2E (ghid)', () => {
  test('boots title page after splash without console errors', async ({
    page,
  }) => {
    const errors = await attachErrorTrap(page)
    await gotoApp(page)

    await expect(page.getByTestId('mockup-hero')).toHaveCount(0)
    await expect(page.getByTestId('chapter-cadru')).toBeVisible()
    await expect(page.getByTestId('chapter-cadru')).toContainText(
      /Sisteme Integrate de Aerodinamică Activă/i,
    )
    await expect(page.getByTestId('chapter-nav')).toBeVisible()
    await expect(page.getByTestId('nav-cadru')).toHaveCount(0)
    await expect(page.getByTestId('nav-kamm')).toHaveText(/^\s*1\s*$/)
    await expect(page.getByTestId('nav-concluzii')).toHaveText(/^\s*9\s*$/)
    await expect(page.getByTestId('nav-kamm')).not.toHaveAttribute(
      'aria-current',
      'true',
    )
    await expect(
      page.locator('img[src*="/images/am-official/"]'),
    ).not.toHaveCount(0)
    const h2Font = await page
      .getByTestId('chapter-cadru')
      .getByRole('heading', { level: 2 })
      .evaluate((el) => getComputedStyle(el).fontFamily)
    expect(h2Font).toMatch(/AstonMartinFlare/)

    expect(errors, errors.join('\n')).toEqual([])
  })

  test('Title page full title visible in first viewport without scroll', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await gotoApp(page)

    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(8)

    const headline = page
      .getByTestId('chapter-cadru')
      .getByRole('heading', { level: 2 })
    await expect(headline).toBeInViewport()

    const fullyVisible = await headline.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return r.top >= 0 && r.bottom <= window.innerHeight
    })
    expect(fullyVisible).toBe(true)

    // Title fills one screen — first content chapter must not peek into the first viewport.
    const cap2BelowFold = await page.evaluate(() => {
      const cap1 = document.querySelector('[data-testid="chapter-cadru"]')
      const cap2 = document.querySelector('[data-testid="chapter-kamm"]')
      if (!(cap1 instanceof HTMLElement) || !(cap2 instanceof HTMLElement)) {
        return false
      }
      const cap1Bottom = cap1.getBoundingClientRect().bottom
      const cap2Top = cap2.getBoundingClientRect().top
      return (
        cap1Bottom >= window.innerHeight - 1 &&
        cap2Top >= window.innerHeight - 1
      )
    })
    expect(cap2BelowFold).toBe(true)

    // Mobile: same first-viewport guarantee + Cap 2 below fold.
    await page.setViewportSize({ width: 390, height: 844 })
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(200)
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(8)
    await expect(headline).toBeInViewport()
    const mobileFullyVisible = await headline.evaluate((el) => {
      const r = el.getBoundingClientRect()
      return r.top >= 0 && r.bottom <= window.innerHeight
    })
    expect(mobileFullyVisible).toBe(true)
    const mobileCap2BelowFold = await page.evaluate(() => {
      const cap1 = document.querySelector('[data-testid="chapter-cadru"]')
      const cap2 = document.querySelector('[data-testid="chapter-kamm"]')
      if (!(cap1 instanceof HTMLElement) || !(cap2 instanceof HTMLElement)) {
        return false
      }
      return (
        cap1.getBoundingClientRect().bottom >= window.innerHeight - 1 &&
        cap2.getBoundingClientRect().top >= window.innerHeight - 1
      )
    })
    expect(mobileCap2BelowFold).toBe(true)
  })

  test('renders title + 9 content chapters with required visuals', async ({
    page,
  }) => {
    test.setTimeout(180_000)
    const errors = await attachErrorTrap(page)
    await gotoApp(page)

    const cadru = page.getByTestId('chapter-cadru')
    await cadru.scrollIntoViewIfNeeded()
    await expect(cadru).toBeVisible()
    await expect(cadru).toContainText(
      /Sisteme Integrate de Aerodinamică Activă/i,
    )
    // Cinema title — headline only (no lime number, no body copy).
    await expect(page.getByTestId('chapter-cadru-bullets')).toHaveCount(0)
    await expect(page.getByTestId('chapter-cadru-scroll-hint')).toBeVisible()
    await expect(
      page.getByTestId('chapter-cadru').getByText(/^0?\d$/),
    ).toHaveCount(0)
    await expect(cadru).not.toContainText(/PI-ROM/i)
    await expect(cadru).not.toContainText(/Politecnico di Torino/i)

    const kamm = page.getByTestId('chapter-kamm')
    await kamm.scrollIntoViewIfNeeded()
    await expect(kamm).toBeVisible()
    // Content Cap 1: lime 01; no «Kamm» eyebrow under the title.
    await expect(kamm.getByText(/^01$/)).toBeVisible()
    await expect(kamm.getByText('Kamm', { exact: true })).toHaveCount(0)
    const kammBullets = page.getByTestId('chapter-kamm-bullets')
    await expect(kammBullets.locator('li')).toHaveCount(4)
    await expect(kammBullets).toContainText(/Limita Fizică Pasivă/)
    await expect(kammBullets).toContainText(/Fy,max = μ \* Fz/)
    await expect(kammBullets).toContainText(
      /Ecuațiile Fundamentale ale Forțelor Aerodinamice/,
    )
    await expect(kammBullets).toContainText(/FD = 0\.5/)
    await expect(kammBullets).toContainText(/FL = 0\.5/)
    await expect(kammBullets).toContainText(/Penalizarea Energetică a Drag-ului/)
    await expect(kammBullets).toContainText(/Ipoteza Regimului Cvasi-Static/)
    await expect(kammBullets).toContainText(/2 Hz/)
    await expect(page.getByTestId('chapter-kamm-equations')).toHaveCount(0)
    await expect(page.getByTestId('diagram-kamm')).toBeVisible()

    const dof = page.getByTestId('chapter-modelare-14dof')
    await dof.scrollIntoViewIfNeeded()
    await expect(dof).toBeVisible()
    await expect(page.getByTestId('chapter-modelare-14dof-dof')).toContainText(
      /6 DOF/i,
    )
    await expect(page.getByTestId('chapter-modelare-14dof-specs')).toContainText(
      /2050 kg/i,
    )
    await expect(page.getByTestId('chapter-modelare-14dof-specs')).toContainText(
      /1257 kW/i,
    )
    await expect(page.getByTestId('chapter-modelare-14dof-specs')).toContainText(
      /2691 mm/i,
    )
    await expect(page.getByTestId('chapter-modelare-14dof-specs')).toContainText(
      /43% Față/i,
    )
    await expect(page.getByTestId('diagram-dof14')).toBeVisible()
    await expect(page.getByTestId('cap03-dof-viewer')).toBeVisible()
    await expect(page.getByTestId('dof-hotspot-monocoque')).toBeVisible()
    await page.getByTestId('dof-hotspot-monocoque').click()
    await expect(page.getByTestId('dof-popover-monocoque')).toBeVisible()
    await expect(page.getByTestId('dof-popover-monocoque')).toContainText(/6 DOF/i)
    await expect(page.getByTestId('dof-popover-monocoque')).toContainText(
      /roll, pitch, yaw/i,
    )
    await page.getByTestId('dof-hotspot-wheel-front').click()
    await expect(page.getByTestId('dof-popover-wheel-front')).toBeVisible()
    await expect(page.getByTestId('dof-popover-wheel-front')).toContainText(
      /4 DOF/i,
    )

    const pachet = page.getByTestId('chapter-pachet-aero')
    await pachet.scrollIntoViewIfNeeded()
    await expect(pachet).toBeVisible()
    await expect(pachet).toContainText(/788 N/)
    await expect(page.getByTestId('chapter-pachet-aero-figure')).toContainText(
      /Figura 4\.1/i,
    )
    await expect(
      page.getByTestId('chapter-pachet-aero-figure').locator('svg'),
    ).toBeVisible()
    await expect(page.getByTestId('chapter-pachet-aero-figure')).toHaveAttribute(
      'data-chart-id',
      'fig-4-1-fl-fd-aoa',
    )

    const states = page.getByTestId('chapter-state-machine')
    await scrollChapter(page, 'chapter-state-machine')
    await expect(states).toBeVisible()
    await expect(page.getByTestId('chapter-state-machine-modes')).toContainText(
      /AOA = 0°/,
    )
    await expect(page.getByTestId('chapter-state-machine-modes')).toContainText(
      /10\.650s/,
    )
    await expect(page.getByTestId('diagram-state-machine')).toBeVisible()
    await expect(page.getByTestId('diagram-state-machine')).toHaveAttribute(
      'data-variant',
      'cards',
    )
    await expect(page.getByTestId('cap05-simulator-slot')).toBeVisible()
    await expect(page.getByTestId('active-aero-simulator')).toBeVisible()

    const dil = page.getByTestId('chapter-nurburgring')
    await scrollChapter(page, 'chapter-nurburgring')
    await expect(dil).toBeVisible()
    await expect(dil).toContainText(/-2\.55/)
    await expect(page.getByTestId('chapter-nurburgring-lap-rail')).toBeVisible()
    await expect(page.getByTestId('nurburgring-lap-sim')).toBeVisible()
    await expect(page.getByTestId('nurb-scenario-pasiv-original')).toBeVisible()
    await expect(page.getByTestId('nurb-scenario-pasiv-nou')).toBeVisible()
    await expect(page.getByTestId('nurb-scenario-activ-maxp')).toBeVisible()
    await expect(page.getByTestId('nurb-track-svg')).toBeVisible()
    await expect(page.getByTestId('nurb-car-vi')).toBeVisible()
    await expect(page.getByTestId('nurb-car-dil')).toBeVisible()
    await expect(page.getByTestId('chapter-nurburgring-figure')).toContainText(
      /Figura 6\.1/i,
    )
    await expect(
      page.getByTestId('chapter-nurburgring-figure').locator('svg'),
    ).toBeVisible()
    await expect(page.getByTestId('chapter-nurburgring-figure')).toContainText(
      /129\.06/,
    )

    const valhalla = page.getByTestId('chapter-valhalla-serie')
    await scrollChapter(page, 'chapter-valhalla-serie')
    await expect(valhalla).toBeVisible()
    await expect(valhalla).toContainText(/1,079 PS|1079 PS/)

    // Cap07: aero surfaces rail first, then downforce chart below (not inside rail).
    const aeroRail = page.getByTestId('chapter-valhalla-serie-aero-rail')
    const aeroPanel = page.getByTestId('chapter-valhalla-serie-surfaces')
    const downforceFigure = page.getByTestId('chapter-valhalla-serie-figure')
    await expect(aeroRail).toBeVisible()
    await expect(aeroPanel).toBeVisible()
    await expect(aeroPanel).toContainText(/Aerodynamic Directives/i)
    await expect(aeroPanel).toContainText(/Active Equilibrium/)
    await expect(aeroPanel).toContainText(/Concealed Extraction/)
    await expect(aeroPanel).toContainText(/Venturi Velocity/)
    await expect(aeroPanel).toContainText(/255 mm/)
    await scrollChapter(page, 'surface-front-wing')
    await expect(page.getByTestId('surface-front-wing')).toBeVisible()
    await expect(page.getByTestId('surface-rear-wing')).toBeVisible()
    await expect(page.getByTestId('surface-door-ducts')).toBeVisible()
    await expect(
      aeroRail.locator('[data-testid="chapter-valhalla-serie-figure"]'),
    ).toHaveCount(0)

    await expect(downforceFigure).toContainText(/Figura 7\.1/i)
    await expect(downforceFigure.locator('svg')).toBeVisible()
    await expect(downforceFigure).toContainText(/600 kg @ 240/)

    // DOM order: figure follows the aero rail (chart after surfaces, not nested).
    const figureFollowsRail = await page.evaluate(() => {
      const rail = document.querySelector(
        '[data-testid="chapter-valhalla-serie-aero-rail"]',
      )
      const fig = document.querySelector(
        '[data-testid="chapter-valhalla-serie-figure"]',
      )
      if (!rail || !fig) return false
      return Boolean(
        rail.compareDocumentPosition(fig) & Node.DOCUMENT_POSITION_FOLLOWING,
      )
    })
    expect(figureFollowsRail).toBe(true)

    const pirom = page.getByTestId('chapter-pi-rom')
    await pirom.scrollIntoViewIfNeeded()
    await expect(pirom).toBeVisible()
    await expect(pirom).toContainText(/0\.0906 ms/)
    await expect(page.getByTestId('chapter-pi-rom-figure')).toContainText(
      /Figura 8\.1/i,
    )
    await expect(
      page.getByTestId('chapter-pi-rom-figure').locator('svg'),
    ).toBeVisible()
    await expect(page.getByTestId('chapter-pi-rom-figure')).toContainText(
      /0\.0906/,
    )
    await expect(page.getByTestId('chapter-pi-rom-figure')).toContainText(
      /2\.4081/,
    )

    const disc = page.getByTestId('chapter-discutii')
    await disc.scrollIntoViewIfNeeded()
    await expect(disc).toBeVisible()
    await expect(disc).toContainText(/Concurrent Engineering/i)
    await expect(page.getByTestId('diagram-synergy')).toBeVisible()

    const concl = page.getByTestId('chapter-concluzii')
    await concl.scrollIntoViewIfNeeded()
    await expect(concl).toBeVisible()
    await expect(page.getByTestId('chapter-concluzii-kpi')).toContainText(
      /−2\.55|−2.55|-2\.55/,
    )
    await expect(page.getByTestId('chapter-concluzii-references')).toContainText(
      /SAE 2020-36-0079/i,
    )
    await expect(page.getByTestId('chapter-concluzii-references')).toContainText(
      /Subramanian/i,
    )

    // DOM presence only — avoid re-scrolling (R3F chapters can freeze PW evaluate).
    for (const id of CHAPTER_IDS) {
      const section = page.getByTestId(`chapter-${id}`)
      await expect(section).toHaveCount(1)
      await expect(section).not.toContainText(/placeholder/i)
    }

    expect(CHAPTER_IDS).toHaveLength(10)
    expect(page.getByTestId('chapter-simulator')).toHaveCount(0)
    expect(errors, errors.join('\n')).toEqual([])
  })

  test('Content Cap 4 Active Aero simulator responds to mode and speed', async ({
    page,
  }) => {
    const errors = await attachErrorTrap(page)
    await gotoApp(page)

    await page.getByTestId('nav-state-machine').click()
    await page.waitForTimeout(700)
    const chapter = page.getByTestId('chapter-state-machine')
    await expect(chapter).toBeVisible()
    await expect(chapter).toContainText(/State Machine|Logica Mecatronică/i)
    // Top nav shows section numbers only (no titles); state-machine is 4.
    await expect(page.getByTestId('nav-state-machine')).toHaveText(/^\s*4\s*$/)

    const slot = page.getByTestId('cap05-simulator-slot')
    await slot.scrollIntoViewIfNeeded()
    await expect(slot).toBeVisible()

    const sim = page.getByTestId('active-aero-simulator')
    await expect(sim).toBeVisible()
    await expect(page.getByTestId('sim-visual')).toBeVisible()
    await expect(page.getByTestId('sim-chart')).toBeVisible()

    await page.getByTestId('sim-mode-DRS').click()
    await expect(page.getByTestId('sim-metric-mode')).toHaveText(/DRS|STANDARD/)
    await expect(page.getByTestId('sim-throttle')).toBeVisible()
    await expect(page.getByTestId('sim-speed')).toBeVisible()
    // Cap5 layout: no lateral-acceleration (ay) slider; 3D stage exclusive right.
    await expect(page.getByTestId('sim-ay')).toHaveCount(0)

    await page.getByTestId('sim-mode-AEROBRAKE').click()
    await expect(page.getByTestId('sim-metric-mode')).toHaveText(/AEROBRAKE/)
    await expect(page.getByTestId('sim-brake')).toBeVisible()
    await expect(page.getByTestId('sim-metric-aoa')).toContainText(/19/)

    await page.getByTestId('sim-mode-MAXP').click()
    await page.getByTestId('sim-speed').fill('160')
    await expect(page.getByTestId('sim-table3-anchor')).toBeVisible()
    await expect(page.getByTestId('sim-table3-anchor')).toContainText(/788/)

    await expect(page.getByTestId('sim-surface-rear-wing')).toBeVisible()
    await expect(page.getByTestId('sim-surface-front-wing')).toBeVisible()
    await expect(page.getByTestId('sim-surface-splitter')).toBeVisible()
    await expect(page.getByTestId('sim-surface-airdam')).toBeVisible()
    await expect(page.getByTestId('sim-surface-diffuser')).toBeVisible()
    await expect(page.getByTestId('sim-wheel-rear')).toBeVisible()
    await expect(page.getByTestId('sim-surface-legend')).toContainText(/T-wing/i)
    await expect(page.getByTestId('sim-visual')).toContainText(/Valhalla 3D/i)

    await page.getByTestId('sim-mode-DRS').click()
    await expect(page.getByTestId('sim-visual')).toHaveAttribute(
      'data-splitter',
      'OPEN',
    )

    await expect(page.getByTestId('diagram-state-machine')).toHaveAttribute(
      'data-variant',
      'cards',
    )
    expect(errors, errors.join('\n')).toEqual([])
  })

  test('chapter nav jumps to mid chapter', async ({ page }) => {
    const errors = await attachErrorTrap(page)
    await gotoApp(page)

    await page.getByTestId('nav-state-machine').click()
    await page.waitForTimeout(600)
    await expect(page.getByTestId('chapter-state-machine')).toBeInViewport()

    // Nav force-reveals chapter + media so content is never a black void.
    const revealed = page
      .getByTestId('chapter-state-machine')
      .locator('.chapter-reveal.is-revealed')
    await expect(revealed.first()).toBeVisible()

    expect(errors, errors.join('\n')).toEqual([])
  })

  test('Cap 5 Nordschleife lap sim scenarios + reduced-motion finish', async ({
    page,
  }) => {
    // gotoApp uses reduced-motion — run jumps straight to finished times.
    const errors = await attachErrorTrap(page)
    await gotoApp(page)

    await page.getByTestId('nav-nurburgring').click()
    await scrollChapter(page, 'nurburgring-lap-sim')
    await expect(page.getByTestId('nurburgring-lap-sim')).toBeVisible()
    await expect(page.getByTestId('nav-nurburgring')).toHaveAttribute(
      'aria-current',
      'true',
    )

    const runScenario = async (id: string, vi: RegExp, dil: RegExp) => {
      await page.getByTestId(`nurb-scenario-${id}`).click({ force: true })
      await page.getByTestId('nurb-run').click({ force: true })
      await expect(page.getByTestId('nurb-run-state')).toHaveAttribute(
        'data-state',
        'finished',
      )
      await expect(page.getByTestId('nurb-time-vi')).toContainText(vi)
      await expect(page.getByTestId('nurb-time-dil')).toContainText(dil)
    }

    await runScenario('pasiv-original', /115\.48/, /134\.82/)
    await page.getByTestId('nurb-scenario-pasiv-nou').click({ force: true })
    await expect(page.getByTestId('nurb-run-state')).toHaveAttribute(
      'data-state',
      'idle',
    )
    await runScenario('pasiv-nou', /114\.08/, /131\.61/)
    await runScenario('activ-maxp', /112\.29/, /129\.06/)

    expect(errors, errors.join('\n')).toEqual([])
  })

  test('scroll reveals next chapter with spectacular enter (motion on)', async ({
    page,
  }) => {
    const errors = await attachErrorTrap(page)
    // Motion path (not reduced): strong opacity/blur/Y + clip wipe + stagger.
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/', { waitUntil: 'networkidle' })
    await dismissBootSplash(page)
    await expect(page.getByTestId('mockup-talk')).toBeVisible({
      timeout: 30_000,
    })
    await page.waitForTimeout(700)

    const kamm = page.getByTestId('chapter-kamm')
    // Cap 2 title block starts unrevealed while Cap 1 fills the viewport.
    const titleReveal = kamm.locator('.chapter-reveal.chapter-reveal-stagger')
    await expect(titleReveal).toHaveCount(1)
    const pre = await titleReveal.evaluate((el) => {
      const s = getComputedStyle(el)
      return {
        revealed: el.classList.contains('is-revealed'),
        opacity: Number.parseFloat(s.opacity),
        filter: s.filter,
      }
    })
    expect(pre.revealed).toBe(false)
    expect(pre.opacity).toBeLessThan(0.15)
    expect(pre.filter).toMatch(/blur/i)

    await kamm.scrollIntoViewIfNeeded()
    await page.waitForTimeout(1300)

    await expect(titleReveal).toHaveClass(/is-revealed/)
    await expect(titleReveal).toBeVisible()
    const post = await titleReveal.evaluate((el) => {
      const s = getComputedStyle(el)
      return {
        opacity: Number.parseFloat(s.opacity),
        filter: s.filter,
        items: el.querySelectorAll('.chapter-reveal-item').length,
      }
    })
    expect(post.opacity).toBeGreaterThan(0.9)
    expect(post.filter === 'none' || !/blur\(\s*[1-9]/i.test(post.filter)).toBe(
      true,
    )
    expect(post.items).toBeGreaterThanOrEqual(2)

    // Media band also enters via chapter-media-reveal.
    const media = kamm.locator('.chapter-reveal.chapter-media-reveal')
    await expect(media).toHaveClass(/is-revealed/)

    expect(errors, errors.join('\n')).toEqual([])
  })

  test('reduced-motion chapter enter is instant (no blur/clip wait)', async ({
    page,
  }) => {
    const errors = await attachErrorTrap(page)
    await gotoApp(page)

    const kamm = page.getByTestId('chapter-kamm')
    await kamm.scrollIntoViewIfNeeded()
    const titleReveal = kamm.locator('.chapter-reveal.chapter-reveal-stagger')
    await expect(titleReveal).toHaveClass(/is-revealed/)
    const style = await titleReveal.evaluate((el) => {
      const s = getComputedStyle(el)
      return { opacity: s.opacity, filter: s.filter, transition: s.transition }
    })
    expect(style.opacity).toBe('1')
    // Prefer filter:none — blur(0) was left by weaker reduced-motion specificity.
    expect(style.filter === 'none' || style.filter === '').toBe(true)

    expect(errors, errors.join('\n')).toEqual([])
  })

  test('guide figures and Cap 4 modes visible after nav', async ({ page }) => {
    const errors = await attachErrorTrap(page)
    await gotoApp(page)

    await page.getByTestId('nav-pachet-aero').click()
    await page.waitForTimeout(700)
    await page.getByTestId('chapter-pachet-aero-figure').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('chapter-pachet-aero-figure')).toBeVisible()

    await page.getByTestId('nav-state-machine').click()
    await page.waitForTimeout(700)
    await expect(page.getByTestId('chapter-state-machine-modes')).toBeVisible()
    await expect(page.getByTestId('diagram-state-machine')).toBeVisible()
    await expect(page.getByTestId('cap05-simulator-slot')).toBeVisible()
    await expect(page.getByTestId('active-aero-simulator')).toBeVisible()

    expect(errors, errors.join('\n')).toEqual([])
  })
})
