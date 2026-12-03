import { useEffect, useRef } from 'react'
import { atmosphere } from '../lib/atmosphere'
import { isLightLite, setLightQuality } from '../lib/lightBudget'

const FOCUS_SELECTOR = '.work-card, .feature__media, .btn'
const QUIET_SELECTOR =
  'p, h1, h2, h3, h4, .section__lead, .works__disclaimer, .service, .step, .faq__item, .footer, .hero__note, .feature__facts, .feature__meta'
const HALO_LERP = 0.08
const CORE_LERP = 0.16
const LIGHT_LEVEL = 0.75
const CORE_LEVEL = 0.75

export default function CursorLight() {
  const lightRef = useRef<HTMLDivElement>(null)
  const coreRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const light = lightRef.current
    const core = coreRef.current
    if (!light || !core) return

    const lite = isLightLite()
    setLightQuality(lite)

    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let x = window.innerWidth * 0.68
    let y = window.innerHeight * 0.34
    let cx = x
    let cy = y
    let targetX = x
    let targetY = y
    let opacity = 0
    let targetOpacity = 0.58
    let coreOpacity = 0
    let targetCoreOpacity = 0.42
    let scale = 1
    let targetScale = 1
    let coreScale = 1
    let targetCoreScale = 1
    let coreStretch = 0
    let targetCoreStretch = 0
    let gridLight = 0
    let targetGridLight = 0.46
    let pointerX = x
    let pointerY = y
    let windX = 0
    let windY = 0
    let lastPointerX = x
    let lastPointerY = y
    let lastMove = performance.now()
    let overHeroScene = false
    let overLightSection = false
    let overQuiet = false
    let lastFrame = 0
    let slowFrames = 0
    let qualityDegraded = lite
    let focusEl: HTMLElement | null = null
    let focusRect: DOMRect | null = null
    let frame = 0
    let running = false
    let idleTimer = 0

    const root = document.documentElement

    const syncColor = () => {
      const color = getComputedStyle(root).getPropertyValue('--light-core').trim()
      atmosphere.light.color = color || '#9ab0ff'
    }

    const applyAccent = () => {
      const host = focusEl?.closest('[data-accent]')
      const accent = host?.getAttribute('data-accent')
      if (accent) {
        root.style.setProperty('--light-core', accent)
      } else if (focusEl?.classList.contains('btn')) {
        root.style.setProperty('--light-core', '#f2d3a1')
      } else {
        root.style.removeProperty('--light-core')
      }
      syncColor()
    }

    const updateFocusRect = () => {
      if (focusEl && focusEl.isConnected) {
        focusRect = focusEl.getBoundingClientRect()
      } else {
        focusEl = null
        focusRect = null
        root.style.removeProperty('--light-core')
        syncColor()
      }
    }

    const apply = () => {
      light.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`
      light.style.opacity = opacity.toFixed(3)

      const angle = Math.atan2(targetY - cy, targetX - cx)
      const stretchX = coreScale * (1 + coreStretch)
      const stretchY = coreScale * (1 - coreStretch * 0.35)
      core.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) rotate(${angle.toFixed(4)}rad) scale(${stretchX.toFixed(3)}, ${stretchY.toFixed(3)})`
      core.style.opacity = coreOpacity.toFixed(3)

      root.style.setProperty('--gx', `${cx.toFixed(1)}px`)
      root.style.setProperty('--gy', `${cy.toFixed(1)}px`)
      root.style.setProperty('--gopacity', gridLight.toFixed(3))

      atmosphere.light.x = cx
      atmosphere.light.y = cy
      atmosphere.light.opacity = coreOpacity
      atmosphere.light.windX = windX
      atmosphere.light.windY = windY
    }

    const render = () => {
      const now = performance.now()

      if (!qualityDegraded) {
        const delta = lastFrame ? now - lastFrame : 0
        if (delta > 26) slowFrames += 1
        else slowFrames = Math.max(0, slowFrames - 2)

        if (slowFrames > 60) {
          qualityDegraded = true
          setLightQuality(true)
          slowFrames = 0
        }
      }
      lastFrame = now

      const idle = now - lastMove > 600
      const moveX = pointerX - lastPointerX
      const moveY = pointerY - lastPointerY
      const speed = Math.min(Math.hypot(moveX, moveY) / 90, 1)
      windX = moveX
      windY = moveY
      lastPointerX = pointerX
      lastPointerY = pointerY

      targetCoreScale = 1 + speed * 0.06
      targetCoreOpacity = overLightSection
        ? 0
        : overQuiet
          ? 0.12
          : overHeroScene
            ? 0.18
            : idle
              ? 0.28
              : 0.38 + speed * 0.05
      targetCoreStretch = focusRect ? 0 : speed * 0.16
      targetGridLight = overLightSection
        ? 0
        : overQuiet
          ? 0.18
          : overHeroScene
            ? 0.34
            : focusRect
              ? 0.64
              : idle
                ? 0.42
                : 0.54

      if (focusRect && focusEl?.closest('.final')) {
        targetX = focusRect.left + focusRect.width / 2
        targetY = focusRect.top + focusRect.height / 2
        targetOpacity = 0
        targetScale = 0.8
        targetCoreOpacity = 0
        targetCoreScale = 0.6
        targetCoreStretch = 0
        targetGridLight = 0
      } else if (focusRect) {
        const isWork =
          (focusEl?.classList.contains('work-card') ||
            focusEl?.classList.contains('feature__media')) ??
          false
        targetX = focusRect.left + focusRect.width / 2
        targetY = focusRect.top + focusRect.height / 2
        targetOpacity = isWork ? 0.55 : 0.45
        targetScale = isWork ? 1.1 : 0.72
        targetCoreOpacity = isWork ? 0.5 : 0.42
        targetCoreScale = isWork ? 0.8 : 0.6
        targetCoreStretch = 0
        targetGridLight = 0.64
      } else {
        targetX = pointerX
        targetY = pointerY
        targetOpacity = overLightSection
          ? 0
          : overQuiet
            ? 0.16
            : overHeroScene
              ? 0.22
              : idle
                ? 0.3
                : 0.45 + speed * 0.06
        targetScale = 1 + speed * 0.12
      }

      targetOpacity *= LIGHT_LEVEL
      targetCoreOpacity *= LIGHT_LEVEL * CORE_LEVEL

      x += (targetX - x) * HALO_LERP
      y += (targetY - y) * HALO_LERP
      cx += (targetX - cx) * CORE_LERP
      cy += (targetY - cy) * CORE_LERP
      opacity += (targetOpacity - opacity) * 0.08
      coreOpacity += (targetCoreOpacity - coreOpacity) * 0.12
      scale += (targetScale - scale) * 0.08
      coreScale += (targetCoreScale - coreScale) * 0.12
      coreStretch += (targetCoreStretch - coreStretch) * 0.15
      gridLight += (targetGridLight - gridLight) * 0.1

      apply()

      const settled =
        Math.abs(targetX - x) < 0.5 &&
        Math.abs(targetY - y) < 0.5 &&
        Math.abs(targetX - cx) < 0.5 &&
        Math.abs(targetY - cy) < 0.5 &&
        Math.abs(targetOpacity - opacity) < 0.005 &&
        Math.abs(targetCoreOpacity - coreOpacity) < 0.005 &&
        Math.abs(targetScale - scale) < 0.005 &&
        Math.abs(targetCoreScale - coreScale) < 0.005 &&
        Math.abs(targetCoreStretch - coreStretch) < 0.002 &&
        Math.abs(targetGridLight - gridLight) < 0.005

      if (settled) {
        x = targetX
        y = targetY
        cx = targetX
        cy = targetY
        opacity = targetOpacity
        coreOpacity = targetCoreOpacity
        scale = targetScale
        coreScale = targetCoreScale
        coreStretch = targetCoreStretch
        gridLight = targetGridLight
        windX = 0
        windY = 0
        apply()
        running = false
        return
      }

      frame = window.requestAnimationFrame(render)
    }

    const start = () => {
      if (running) return
      running = true
      lastFrame = 0
      frame = window.requestAnimationFrame(render)
    }

    const syncFocus = (target: EventTarget | null) => {
      const el = target instanceof Element ? target.closest(FOCUS_SELECTOR) : null
      if (el !== focusEl) {
        focusEl = el as HTMLElement | null
        updateFocusRect()
        applyAccent()
        start()
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY
      lastMove = performance.now()
      const target = event.target instanceof Element ? event.target : null
      overHeroScene = !!target?.closest('.hero__visual')
      overLightSection = !!target?.closest('.final')
      syncFocus(event.target)
      overQuiet = !!target?.closest(QUIET_SELECTOR) && !focusEl
      start()

      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(() => {
        if (!focusEl) start()
      }, 650)
    }

    const onFocusIn = (event: FocusEvent) => {
      const el =
        event.target instanceof Element ? event.target.closest(FOCUS_SELECTOR) : null
      if (el) {
        focusEl = el as HTMLElement
        overQuiet = false
        updateFocusRect()
        applyAccent()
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
        root.style.removeProperty('--light-core')
        syncColor()
        start()
      }
    }

    const onScroll = () => {
      if (focusEl) updateFocusRect()

      const under = document.elementFromPoint(pointerX, pointerY)
      overLightSection = under instanceof Element && under.closest('.final') !== null
      overQuiet =
        under instanceof Element &&
        !under.closest(FOCUS_SELECTOR) &&
        under.closest(QUIET_SELECTOR) !== null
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

    const roomObserver = new MutationObserver(syncColor)
    roomObserver.observe(root, { attributes: true, attributeFilter: ['data-room'] })
    syncColor()

    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('focusout', onFocusOut)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    document.addEventListener('visibilitychange', onVisibility)

    apply()
    start()
    idleTimer = window.setTimeout(() => {
      if (!focusEl) start()
    }, 650)

    return () => {
      roomObserver.disconnect()
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('focusout', onFocusOut)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      window.clearTimeout(idleTimer)
      window.cancelAnimationFrame(frame)
      atmosphere.light.opacity = 0
      atmosphere.light.windX = 0
      atmosphere.light.windY = 0
      light.style.transform = ''
      light.style.opacity = ''
      core.style.transform = ''
      core.style.opacity = ''
      root.style.removeProperty('--gx')
      root.style.removeProperty('--gy')
      root.style.removeProperty('--gopacity')
      root.style.removeProperty('--light-core')
    }
  }, [])

  return (
    <>
      <div className="page-grid" aria-hidden="true" />
      <div className="blueprint" aria-hidden="true" />
      <div ref={lightRef} className="cursor-light" aria-hidden="true" />
      <div ref={coreRef} className="cursor-core" aria-hidden="true" />
    </>
  )
}
