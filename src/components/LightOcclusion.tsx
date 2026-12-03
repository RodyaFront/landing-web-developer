import { useEffect } from 'react'
import { isLightLite, LIGHT_BUDGET } from '../lib/lightBudget'

const OCCLUDER_SELECTOR =
  '.plate, .feature__media, .work-card__frame, .lightbox__image'
const OCCLUSION_INTERVAL = 1000 / LIGHT_BUDGET.occlusionFps

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export default function LightOcclusion() {
  useEffect(() => {
    if (isLightLite()) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let elements: HTMLElement[] = []
    let rects = new Map<HTMLElement, DOMRect>()
    let pointerX = window.innerWidth * 0.68
    let pointerY = window.innerHeight * 0.34
    let frame = 0
    let lastRun = 0
    let refreshTimer = 0
    let hidden = document.hidden

    const clearElement = (el: HTMLElement) => {
      el.style.removeProperty('--occl-shadow')
    }

    const clear = () => {
      for (const el of elements) clearElement(el)
    }

    const collect = () => {
      const next = Array.from(
        document.querySelectorAll<HTMLElement>(OCCLUDER_SELECTOR),
      )
        .filter((el) => el.isConnected)
        .slice(0, LIGHT_BUDGET.maxOccluders)

      for (const el of elements) {
        if (!next.includes(el)) clearElement(el)
      }

      elements = next
      rects = new Map(
        elements.map((el) => [el, el.getBoundingClientRect()]),
      )
    }

    const apply = (now: number) => {
      frame = 0
      if (hidden) return
      if (document.documentElement.dataset.lightQuality === 'lite') {
        clear()
        return
      }

      if (now - lastRun < OCCLUSION_INTERVAL) {
        frame = window.requestAnimationFrame(apply)
        return
      }
      lastRun = now

      for (const el of elements) {
        if (!el.isConnected) continue

        let rect = rects.get(el)
        if (!rect) {
          rect = el.getBoundingClientRect()
          rects.set(el, rect)
        }

        if (rect.bottom < -160 || rect.top > window.innerHeight + 160) {
          clearElement(el)
          continue
        }

        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const dx = (cx - pointerX) / Math.max(rect.width / 2, 1)
        const dy = (cy - pointerY) / Math.max(rect.height / 2, 1)
        const distance = Math.hypot(pointerX - cx, pointerY - cy)
        const reach = Math.max(rect.width, rect.height) * 1.5 + 320
        const strength = Math.max(0, 1 - distance / reach)

        if (strength < 0.02) {
          clearElement(el)
          continue
        }

        const offsetX = clamp(dx, -1.3, 1.3) * 16
        const offsetY = clamp(dy, -1.3, 1.3) * 16
        const alpha = 0.06 + strength * 0.42
        el.style.setProperty(
          '--occl-shadow',
          `${offsetX.toFixed(1)}px ${offsetY.toFixed(1)}px 32px -12px rgba(0,0,0,${alpha.toFixed(3)})`,
        )
      }
    }

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(apply)
    }

    const refresh = () => {
      refreshTimer = 0
      collect()
      schedule()
    }

    const queueRefresh = () => {
      if (refreshTimer) return
      refreshTimer = window.setTimeout(refresh, 80)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointerX = event.clientX
      pointerY = event.clientY
      schedule()
    }

    const onScroll = () => {
      rects.clear()
      schedule()
    }

    const onResize = () => {
      rects.clear()
      queueRefresh()
    }

    const onVisibility = () => {
      hidden = document.hidden
      if (!hidden) schedule()
    }

    const onLeave = () => {
      clear()
    }

    const observer = new MutationObserver(queueRefresh)
    const qualityObserver = new MutationObserver(() => {
      if (document.documentElement.dataset.lightQuality === 'lite') {
        clear()
      } else {
        rects.clear()
        schedule()
      }
    })

    collect()
    schedule()
    observer.observe(document.body, { childList: true, subtree: true })
    qualityObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-light-quality'],
    })
    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onLeave, { passive: true })
    document.addEventListener('scroll', onScroll, {
      passive: true,
      capture: true,
    })
    window.addEventListener('resize', onResize)
    window.addEventListener('blur', onLeave)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      observer.disconnect()
      qualityObserver.disconnect()
      window.clearTimeout(refreshTimer)
      window.cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('blur', onLeave)
      document.removeEventListener('visibilitychange', onVisibility)
      clear()
    }
  }, [])

  return null
}
