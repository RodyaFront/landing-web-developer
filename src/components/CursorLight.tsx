import { useEffect, useRef } from 'react'

const FOCUS_SELECTOR = '.work-card, .feature__media, .btn'
const LERP = 0.08

export default function CursorLight() {
  const lightRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const light = lightRef.current
    if (!light) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let x = window.innerWidth * 0.68
    let y = window.innerHeight * 0.34
    let targetX = x
    let targetY = y
    let opacity = 0
    let targetOpacity = 0.58
    let scale = 1
    let targetScale = 1
    let pointerX = x
    let pointerY = y
    let lastPointerX = x
    let lastPointerY = y
    let lastMove = performance.now()
    let overHeroScene = false
    let overLightSection = false
    let focusEl: HTMLElement | null = null
    let focusRect: DOMRect | null = null
    let frame = 0
    let running = false

    const updateFocusRect = () => {
      if (focusEl && focusEl.isConnected) {
        focusRect = focusEl.getBoundingClientRect()
      } else {
        focusEl = null
        focusRect = null
      }
    }

    const apply = () => {
      light.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`
      light.style.opacity = opacity.toFixed(3)
      const root = document.documentElement
      root.style.setProperty('--gx', `${x.toFixed(1)}px`)
      root.style.setProperty('--gy', `${y.toFixed(1)}px`)
      root.style.setProperty('--gopacity', opacity.toFixed(3))
    }

    const render = () => {
      const idle = performance.now() - lastMove > 600
      const speed = Math.min(
        Math.hypot(pointerX - lastPointerX, pointerY - lastPointerY) / 90,
        1,
      )
      lastPointerX = pointerX
      lastPointerY = pointerY

      if (focusRect && focusEl?.closest('.final')) {
        targetX = focusRect.left + focusRect.width / 2
        targetY = focusRect.top + focusRect.height / 2
        targetOpacity = 0
        targetScale = 0.8
      } else if (focusRect) {
        const isWork =
          (focusEl?.classList.contains('work-card') ||
            focusEl?.classList.contains('feature__media')) ??
          false
        targetX = focusRect.left + focusRect.width / 2
        targetY = focusRect.top + focusRect.height / 2
        targetOpacity = isWork ? 0.85 : 0.6
        targetScale = isWork ? 1.1 : 0.72
      } else {
        targetX = pointerX
        targetY = pointerY
        targetOpacity = overLightSection ? 0 : overHeroScene ? 0.32 : idle ? 0.45 : 0.7 + speed * 0.12
        targetScale = 1 + speed * 0.12
      }

      x += (targetX - x) * LERP
      y += (targetY - y) * LERP
      opacity += (targetOpacity - opacity) * 0.08
      scale += (targetScale - scale) * 0.08
      apply()

      const settled =
        Math.abs(targetX - x) < 0.5 &&
        Math.abs(targetY - y) < 0.5 &&
        Math.abs(targetOpacity - opacity) < 0.005 &&
        Math.abs(targetScale - scale) < 0.005

      if (settled) {
        x = targetX
        y = targetY
        opacity = targetOpacity
        scale = targetScale
        apply()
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

    const syncFocus = (target: EventTarget | null) => {
      const el = target instanceof Element ? target.closest(FOCUS_SELECTOR) : null
      if (el !== focusEl) {
        focusEl = el as HTMLElement | null
        updateFocusRect()
        start()
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY
      lastMove = performance.now()
      overHeroScene =
        event.target instanceof Element && event.target.closest('.hero__visual') !== null
      overLightSection =
        event.target instanceof Element && event.target.closest('.final') !== null
      syncFocus(event.target)
      start()
    }

    const onFocusIn = (event: FocusEvent) => {
      const el =
        event.target instanceof Element ? event.target.closest(FOCUS_SELECTOR) : null
      if (el) {
        focusEl = el as HTMLElement
        updateFocusRect()
        lastMove = performance.now()
        start()
      }
    }

    const onFocusOut = (event: FocusEvent) => {
      if (!focusEl) return
      const next =
        event.relatedTarget instanceof Element
          ? event.relatedTarget.closest(FOCUS_SELECTOR)
          : null
      if (!next) {
        focusEl = null
        focusRect = null
        start()
      }
    }

    const onScroll = () => {
      if (focusEl) updateFocusRect()

      const under = document.elementFromPoint(pointerX, pointerY)
      overLightSection = under instanceof Element && under.closest('.final') !== null
      start()
    }

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(frame)
        running = false
      } else {
        start()
      }
    }

    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    document.addEventListener('visibilitychange', onVisibility)

    apply()
    start()

    return () => {
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      window.cancelAnimationFrame(frame)
      light.style.transform = ''
      light.style.opacity = ''
      const root = document.documentElement
      root.style.removeProperty('--gx')
      root.style.removeProperty('--gy')
      root.style.removeProperty('--gopacity')
    }
  }, [])

  return (
    <>
      <div className="page-grid" aria-hidden="true" />
      <div className="blueprint" aria-hidden="true" />
      <div ref={lightRef} className="cursor-light" aria-hidden="true" />
    </>
  )
}
