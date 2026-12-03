import { useEffect, useRef } from 'react'
import { atmosphere } from '../lib/atmosphere'
import { isLightLite, LIGHT_BUDGET } from '../lib/lightBudget'

const MAX_DPR = LIGHT_BUDGET.maxDpr
const BEAM_SIGMA = 290
const AIR_RADIUS = 270
const DUST_GAIN = 1.8
const WARM: [number, number, number] = [243, 239, 230]
const DEFAULT_COLOR: [number, number, number] = [154, 176, 255]

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  depth: number
  size: number
  alpha: number
  phase: number
}

function parseColor(value: string): [number, number, number] | null {
  const raw = value.trim()
  if (!raw) return null

  if (raw.startsWith('#')) {
    const hex = raw.slice(1)
    if (hex.length === 3) {
      return [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
      ]
    }
    if (hex.length === 6) {
      return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ]
    }
    return null
  }

  const match = raw.match(/^rgba?\(([^)]+)\)$/i)
  if (match) {
    const parts = match[1].split(',').map(Number)
    if (parts.length >= 3 && parts.slice(0, 3).every(Number.isFinite)) {
      return [parts[0], parts[1], parts[2]]
    }
  }

  return null
}

function mixColor(
  a: [number, number, number],
  b: [number, number, number],
  amount: number,
): [number, number, number] {
  return [
    Math.round(a[0] + (b[0] - a[0]) * amount),
    Math.round(a[1] + (b[1] - a[1]) * amount),
    Math.round(a[2] + (b[2] - a[2]) * amount),
  ]
}

function makeSprite(color: [number, number, number]) {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  )
  gradient.addColorStop(0, `rgba(${color[0]},${color[1]},${color[2]},1)`)
  gradient.addColorStop(0.3, `rgba(${color[0]},${color[1]},${color[2]},0.55)`)
  gradient.addColorStop(1, `rgba(${color[0]},${color[1]},${color[2]},0)`)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  return canvas
}

export default function DustField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const fine = window.matchMedia('(pointer: fine)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let liteMode = isLightLite()
    const animated = fine && !reduced
    const staticSprite = makeSprite(mixColor(DEFAULT_COLOR, WARM, 0.1))

    let width = 0
    let height = 0
    let dpr = 1
    let particles: Particle[] = []
    let frame = 0
    let running = false
    let last = 0
    let time = 0
    let sprite = staticSprite
    let spriteKey = ''

    const resize = () => {
      dpr = Math.min(
        window.devicePixelRatio || 1,
        liteMode ? LIGHT_BUDGET.liteDpr : MAX_DPR,
      )
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const makeParticle = (): Particle => {
      const depth = 0.35 + Math.random() * 0.65
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        depth,
        size: 0.8 + depth * 2.3,
        alpha: 0.18 + depth * 0.42,
        phase: Math.random() * Math.PI * 2,
      }
    }

    const initParticles = () => {
      const count = liteMode
        ? LIGHT_BUDGET.liteDustCount
        : Math.min(
            LIGHT_BUDGET.dustCount,
            Math.max(100, Math.round(width / 12)),
          )
      particles = Array.from({ length: count }, makeParticle)
    }

    const drawParticle = (particle: Particle, brightness: number) => {
      if (brightness <= 0.01) return
      const size = particle.size * 3.8
      ctx.globalAlpha = Math.min(0.9, brightness * particle.alpha * 2.4)
      ctx.drawImage(
        sprite,
        particle.x - size / 2,
        particle.y - size / 2,
        size,
        size,
      )
    }

    const drawStatic = () => {
      resize()
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = 0; i < 40; i += 1) {
        const depth = 0.35 + Math.random() * 0.65
        const size = (0.8 + depth * 2.3) * 3.4
        const x = Math.random() * width
        const y = Math.random() * height
        ctx.globalAlpha = 0.13 + depth * 0.18
        ctx.drawImage(staticSprite, x - size / 2, y - size / 2, size, size)
      }

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const render = (now: number) => {
      const dt = Math.min(now - last, 32)
      last = now
      const step = Math.min(dt / 16.667, 2)
      time += dt / 1000

      const light = atmosphere.light
      const color = mixColor(
        parseColor(light.color) ?? DEFAULT_COLOR,
        WARM,
        0.1,
      )
      const key = color.join(',')
      if (key !== spriteKey) {
        sprite = makeSprite(color)
        spriteKey = key
      }

      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (const particle of particles) {
        const flow =
          Math.sin(particle.x * 0.0018 + time * 0.12) * 1.6 +
          Math.cos(particle.y * 0.0022 - time * 0.09) * 1.1

        particle.vx += Math.cos(flow) * 0.0022 * particle.depth * step
        particle.vy += Math.sin(flow) * 0.0022 * particle.depth * step
        particle.vx += (Math.random() - 0.5) * 0.012 * step
        particle.vy +=
          (Math.random() - 0.5) * 0.012 * step + 0.0008 * step

        const dx = particle.x - light.x
        const dy = particle.y - light.y
        const dist = Math.hypot(dx, dy)

        if (dist < AIR_RADIUS && Math.hypot(light.windX, light.windY) > 1.5) {
          const falloff = 1 - dist / AIR_RADIUS
          const push = 0.0075 * falloff * particle.depth * step
          particle.vx += light.windX * push
          particle.vy += light.windY * push
        }

        particle.vx *= 0.985
        particle.vy *= 0.985
        particle.vx = Math.max(-1.4, Math.min(1.4, particle.vx))
        particle.vy = Math.max(-1.4, Math.min(1.4, particle.vy))
        particle.x += particle.vx * step
        particle.y += particle.vy * step

        const margin = 24
        if (particle.x < -margin) particle.x = width + margin
        if (particle.x > width + margin) particle.x = -margin
        if (particle.y < -margin) particle.y = height + margin
        if (particle.y > height + margin) particle.y = -margin

        if (light.opacity > 0.01) {
          const beam = Math.exp(
            -(dist * dist) / (2 * BEAM_SIGMA * BEAM_SIGMA),
          )
          const twinkle = 0.9 + 0.1 * Math.sin(time * 0.8 + particle.phase)
          const brightness =
            light.opacity *
            beam *
            (0.35 + particle.depth * 0.65) *
            twinkle *
            DUST_GAIN
          drawParticle(particle, brightness)
        }
      }

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      frame = window.requestAnimationFrame(render)
    }

    const start = () => {
      if (!animated || running) return
      running = true
      last = performance.now()
      frame = window.requestAnimationFrame(render)
    }

    const stop = () => {
      running = false
      window.cancelAnimationFrame(frame)
    }

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }

    const qualityObserver = new MutationObserver(() => {
      const next = document.documentElement.dataset.lightQuality === 'lite'
      if (next === liteMode) return

      liteMode = next
      if (animated) {
        resize()
        initParticles()
      }
    })

    if (animated) {
      resize()
      initParticles()
      start()
      window.addEventListener('resize', resize)
      document.addEventListener('visibilitychange', onVisibility)
    } else {
      drawStatic()
      window.addEventListener('resize', drawStatic)
    }

    qualityObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-light-quality'],
    })

    return () => {
      stop()
      qualityObserver.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('resize', drawStatic)
      document.removeEventListener('visibilitychange', onVisibility)
      ctx.clearRect(0, 0, width, height)
    }
  }, [])

  return <canvas ref={canvasRef} className="dust-field" aria-hidden="true" />
}
