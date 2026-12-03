import { useCallback, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { heroPlates } from '../data/works'
import TelegramLink from './TelegramLink'

const clamp = (value: number) => Math.max(-1, Math.min(1, value))
const PING_DURATION = 2100

type WorkTitle = { slug: string; title: string }

export default function Hero() {
  const { t } = useTranslation()
  const titleLines = t('hero.title').split('. ').filter(Boolean)
  const visualRef = useRef<HTMLDivElement>(null)
  const hitRef = useRef<HTMLDivElement>(null)
  const pingTimerRef = useRef<number | null>(null)
  const pingTargetRef = useRef<HTMLElement | null>(null)
  const workItems = t('works.items', { returnObjects: true }) as WorkTitle[]
  const titleFor = (slug: string) =>
    workItems.find((item) => item.slug === slug)?.title ?? slug

  const goToWork = useCallback((slug: string) => {
    const target = document.querySelector<HTMLElement>(
      `[data-work-slug="${slug}"]`,
    )
    if (!target) return

    if (pingTimerRef.current) window.clearTimeout(pingTimerRef.current)
    pingTargetRef.current?.classList.remove('is-pinged')

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    target.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'center',
    })

    target.classList.remove('is-pinged')
    void target.offsetWidth
    target.classList.add('is-pinged')
    pingTargetRef.current = target

    pingTimerRef.current = window.setTimeout(() => {
      target.classList.remove('is-pinged')
      pingTargetRef.current = null
      pingTimerRef.current = null
    }, PING_DURATION)
  }, [])

  useEffect(
    () => () => {
      if (pingTimerRef.current) window.clearTimeout(pingTimerRef.current)
      pingTargetRef.current?.classList.remove('is-pinged')
    },
    [],
  )

  useEffect(() => {
    const visual = visualRef.current
    const hit = hitRef.current
    if (!visual || !hit) return

    let frame = 0
    let pointerX = 0
    let pointerY = 0
    let active: string | null = null

    const plates = () =>
      Array.from(visual.querySelectorAll<HTMLElement>('.plate'))

    const setActive = (slug: string | null) => {
      if (slug === active) return
      active = slug
      for (const plate of plates()) {
        plate.classList.toggle('is-active', plate.dataset.heroWork === slug)
      }
    }

    const pick = (x: number, y: number) => {
      let best: { slug: string; distance: number } | null = null

      for (const plate of plates()) {
        const rect = plate.getBoundingClientRect()
        if (
          x < rect.left - 48 ||
          x > rect.right + 48 ||
          y < rect.top - 48 ||
          y > rect.bottom + 48
        ) {
          continue
        }

        const distance = Math.hypot(
          (x - (rect.left + rect.width / 2)) / Math.max(rect.width, 1),
          (y - (rect.top + rect.height / 2)) / Math.max(rect.height, 1),
        )
        const slug = plate.dataset.heroWork
        if (slug && (!best || distance < best.distance)) {
          best = { slug, distance }
        }
      }

      return best?.slug ?? null
    }

    const update = () => {
      frame = 0
      setActive(pick(pointerX, pointerY))
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY
      schedule()
    }

    const onLeave = () => {
      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
      setActive(null)
    }

    const onClick = (event: MouseEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY
      const slug = active ?? pick(pointerX, pointerY)
      if (slug) goToWork(slug)
    }

    hit.addEventListener('pointermove', onMove, { passive: true })
    hit.addEventListener('pointerleave', onLeave)
    hit.addEventListener('click', onClick)

    return () => {
      hit.removeEventListener('pointermove', onMove)
      hit.removeEventListener('pointerleave', onLeave)
      hit.removeEventListener('click', onClick)
      window.cancelAnimationFrame(frame)
      setActive(null)
    }
  }, [goToWork])

  useEffect(() => {
    const visual = visualRef.current
    if (!visual) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let rect = visual.getBoundingClientRect()
    let targetX = 0
    let targetY = 0
    let targetGlow = 0
    let currentX = 0
    let currentY = 0
    let currentGlow = 0
    let frame = 0
    let running = false

    const updateRect = () => {
      rect = visual.getBoundingClientRect()
    }

    const render = () => {
      currentX += (targetX - currentX) * 0.1
      currentY += (targetY - currentY) * 0.1
      currentGlow += (targetGlow - currentGlow) * 0.1

      const settled =
        Math.abs(targetX - currentX) < 0.001 &&
        Math.abs(targetY - currentY) < 0.001 &&
        Math.abs(targetGlow - currentGlow) < 0.001

      if (settled) {
        currentX = targetX
        currentY = targetY
        currentGlow = targetGlow
      }

      visual.style.setProperty('--px', currentX.toFixed(4))
      visual.style.setProperty('--py', currentY.toFixed(4))
      visual.style.setProperty('--glow', currentGlow.toFixed(4))

      if (settled) {
        running = false
        return
      }

      frame = window.requestAnimationFrame(render)
    }

    const start = () => {
      if (running) return
      running = true
      frame = window.requestAnimationFrame(render)
    }

    const onMove = (event: PointerEvent) => {
      if (!rect.width || !rect.height) return
      const x = (event.clientX - rect.left) / rect.width
      const y = (event.clientY - rect.top) / rect.height
      targetX = clamp((x - 0.5) * 2)
      targetY = clamp((y - 0.5) * 2)
      targetGlow = Math.max(0, 1 - Math.hypot(targetX, targetY))
      start()
    }

    const onLeave = () => {
      targetX = 0
      targetY = 0
      targetGlow = 0
      start()
    }

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frame)
        running = false
      } else {
        updateRect()
        start()
      }
    }

    const resizeObserver = new ResizeObserver(updateRect)
    resizeObserver.observe(visual)

    visual.addEventListener('pointerenter', updateRect)
    visual.addEventListener('pointermove', onMove, { passive: true })
    visual.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', updateRect)
    window.addEventListener('scroll', updateRect, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      resizeObserver.disconnect()
      visual.removeEventListener('pointerenter', updateRect)
      visual.removeEventListener('pointermove', onMove)
      visual.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', updateRect)
      window.removeEventListener('scroll', updateRect)
      document.removeEventListener('visibilitychange', onVisibility)
      window.cancelAnimationFrame(frame)
      visual.style.removeProperty('--px')
      visual.style.removeProperty('--py')
      visual.style.removeProperty('--glow')
    }
  }, [])

  return (
    <section className="hero" data-room="hero">
      <div className="shell hero__grid">
        <div className="hero__copy">
          <h1 className="hero__title">
            {titleLines.map((line) => (
              <span className="hero__line" key={line}>
                {line}
                {line.endsWith('.') ? '' : '.'}
              </span>
            ))}
          </h1>
          <p className="hero__subtitle">{t('hero.subtitle')}</p>
          <div className="hero__actions">
            <TelegramLink placement="hero" />
            <a className="btn btn--ghost" href="#works">
              {t('cta.works')}
            </a>
          </div>
          <p className="hero__note">{t('hero.note')}</p>
        </div>

        <div className="hero__visual" ref={visualRef}>
          <div className="hero__floor" />
          <div className="hero__glow" />
          <div className="hero__stack">
            {heroPlates.map((plate) => (
              <button
                key={plate.slug}
                type="button"
                className={`plate ${plate.className}`}
                data-hero-work={plate.slug}
                onClick={() => goToWork(plate.slug)}
                aria-label={`${titleFor(plate.slug)}. ${t('hero.openWork')}`}
                title={titleFor(plate.slug)}
              >
                <img
                  src={`/works/${plate.slug}-800.webp`}
                  width={plate.w}
                  height={plate.h}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </button>
            ))}
          </div>
          <div ref={hitRef} className="hero__hit" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
