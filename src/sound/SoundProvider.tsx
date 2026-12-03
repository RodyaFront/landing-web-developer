import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { track } from '../lib/analytics'

type SfxName = 'hover' | 'tap' | 'press' | 'release'

type SoundContextValue = {
  enabled: boolean
  toggle: () => void
}

const SoundContext = createContext<SoundContextValue | null>(null)

const STORAGE_KEY = 'rodion-sfx'
const SOURCES: Record<SfxName, string> = {
  hover: '/sounds/link-tap.mp3',
  tap: '/sounds/link-tap.mp3',
  press: '/sounds/btn-down.mp3',
  release: '/sounds/btn-up.mp3',
}
const TONE: Record<
  SfxName,
  { gain: number; lowpass: number; attack: number; rate?: number }
> = {
  hover: { gain: 0.1, lowpass: 2800, attack: 0.002, rate: 0.96 },
  tap: { gain: 0.1, lowpass: 5200, attack: 0.0015 },
  press: { gain: 0.21, lowpass: 5200, attack: 0.001 },
  release: { gain: 0.26, lowpass: 4600, attack: 0.001 },
}
const PITCH_SPREAD: Record<SfxName, number> = {
  hover: 0.03,
  tap: 0.02,
  press: 0.02,
  release: 0.03,
}

const HOVER_SELECTOR = 'a[href], button, [role="button"], summary'
const MECHANICAL_SELECTOR =
  '.btn, .sound-toggle, .lightbox__close, .lightbox__nav, [role="button"]'
const INTERACTIVE_SELECTOR = 'a[href], button, [role="button"], summary'

function isDisabled(el: Element) {
  return el.matches(':disabled') || el.getAttribute('aria-disabled') === 'true'
}

function defaultEnabled() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === '1' || stored === '0') return stored === '1'
  } catch {
    // Storage can be unavailable in private windows.
  }

  if (!window.matchMedia('(pointer: fine)').matches) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  return true
}

export function SoundProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(defaultEnabled)
  const enabledRef = useRef(enabled)
  const ctxRef = useRef<AudioContext | null>(null)
  const masterRef = useRef<GainNode | null>(null)
  const buffersRef = useRef<Partial<Record<SfxName, AudioBuffer>>>({})
  const loadingRef = useRef<Promise<void> | null>(null)
  const activeRef = useRef(0)
  const lastHoverRef = useRef<Element | null>(null)
  const pressedPointerRef = useRef<{ el: Element; id: number } | null>(null)
  const pressedKeyRef = useRef<{ el: Element; key: string } | null>(null)

  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  const prepare = useCallback(async () => {
    if (!enabledRef.current) return

    if (!ctxRef.current) {
      const AudioCtor =
        window.AudioContext ??
        (window as typeof window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (!AudioCtor) return

      const ctx = new AudioCtor()
      const master = ctx.createGain()
      master.gain.value = 0.8
      master.connect(ctx.destination)
      ctxRef.current = ctx
      masterRef.current = master
    }

    if (loadingRef.current) return loadingRef.current

    const ctx = ctxRef.current
    if (!ctx) return

    loadingRef.current = Promise.all(
      (Object.keys(SOURCES) as SfxName[]).map(async (name) => {
        if (buffersRef.current[name]) return
        try {
          const response = await fetch(SOURCES[name])
          if (!response.ok) return
          const data = await response.arrayBuffer()
          buffersRef.current[name] = await ctx.decodeAudioData(data)
        } catch {
          // Sound is an enhancement. Silence is a valid fallback.
        }
      }),
    ).then(() => undefined)

    return loadingRef.current
  }, [])

  const ensureRunning = useCallback(async () => {
    if (!enabledRef.current) return null
    await prepare()
    const ctx = ctxRef.current
    if (!ctx) return null

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume()
      } catch {
        return null
      }
    }

    return ctx.state === 'running' ? ctx : null
  }, [prepare])

  const play = useCallback((name: SfxName) => {
    if (!enabledRef.current) return

    const ctx = ctxRef.current
    const master = masterRef.current
    const buffer = buffersRef.current[name]
    if (!ctx || ctx.state !== 'running' || !master || !buffer) return
    if (activeRef.current >= 6) return

    const source = ctx.createBufferSource()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()
    const tone = TONE[name]
    source.buffer = buffer
    source.playbackRate.value =
      (tone.rate ?? 1) * (1 + (Math.random() * 2 - 1) * PITCH_SPREAD[name])
    filter.type = 'lowpass'
    filter.frequency.value = tone.lowpass
    filter.Q.value = 0.4
    gain.gain.setValueAtTime(0, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(tone.gain, ctx.currentTime + tone.attack)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(master)
    activeRef.current += 1

    source.onended = () => {
      activeRef.current = Math.max(0, activeRef.current - 1)
      source.disconnect()
      filter.disconnect()
      gain.disconnect()
    }

    source.start()
    window.dispatchEvent(new CustomEvent('sfx:played', { detail: { name } }))
  }, [])

  const toggle = useCallback(() => {
    const next = !enabledRef.current

    if (!next) {
      // Give feedback before muting; the release tail is allowed to finish.
      play('release')
    }

    enabledRef.current = next
    setEnabled(next)

    try {
      localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
    } catch {
      // Preference persistence is optional.
    }

    track('sound_toggle', { enabled: String(next) })

    if (next) {
      void ensureRunning().then(() => play('press'))
    } else {
      window.setTimeout(() => {
        if (!enabledRef.current) void ctxRef.current?.suspend()
      }, 250)
    }
  }, [ensureRunning, play])

  useEffect(() => {
    if (enabled) void prepare()
  }, [enabled, prepare])

  useEffect(() => {
    const onGesture = () => {
      if (enabledRef.current) void ensureRunning()
    }

    const isActivationKey = (event: KeyboardEvent, el: Element) =>
      event.key === 'Enter' ||
      (event.key === ' ' &&
        (el instanceof HTMLButtonElement ||
          el.getAttribute('role') === 'button' ||
          el.tagName === 'SUMMARY'))

    const onPointerDown = (event: PointerEvent) => {
      if (!enabledRef.current || !event.isPrimary) return
      if (event.pointerType === 'mouse' && event.button !== 0) return

      const target = event.target instanceof Element ? event.target : null
      const mechanical = target?.closest(MECHANICAL_SELECTOR)
      if (mechanical) {
        if (mechanical.closest('.sound-toggle') || isDisabled(mechanical)) return
        pressedPointerRef.current = { el: mechanical, id: event.pointerId }
        void ensureRunning().then(() => play('press'))
        return
      }

      const el = target?.closest(INTERACTIVE_SELECTOR)
      if (el && !el.closest('.sound-toggle') && !isDisabled(el)) {
        void ensureRunning().then(() => play('tap'))
      }
    }

    const onPointerUp = (event: PointerEvent) => {
      const pressed = pressedPointerRef.current
      if (!pressed || pressed.id !== event.pointerId) return

      pressedPointerRef.current = null
      if (!enabledRef.current) return
      void ensureRunning().then(() => play('release'))
    }

    const onPointerCancel = (event: PointerEvent) => {
      if (pressedPointerRef.current?.id === event.pointerId) {
        pressedPointerRef.current = null
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (!enabledRef.current || event.repeat) return

      const target = event.target instanceof Element ? event.target : null
      const mechanical = target?.closest(MECHANICAL_SELECTOR)
      if (mechanical) {
        if (mechanical.closest('.sound-toggle') || isDisabled(mechanical)) return
        if (!isActivationKey(event, mechanical)) return
        pressedKeyRef.current = { el: mechanical, key: event.key }
        void ensureRunning().then(() => play('press'))
        return
      }

      const el = target?.closest(INTERACTIVE_SELECTOR)
      if (
        el &&
        !el.closest('.sound-toggle') &&
        !isDisabled(el) &&
        isActivationKey(event, el)
      ) {
        void ensureRunning().then(() => play('tap'))
      }
    }

    const onKeyUp = (event: KeyboardEvent) => {
      const pressed = pressedKeyRef.current
      if (!pressed || pressed.key !== event.key) return

      pressedKeyRef.current = null
      if (!enabledRef.current) return
      void ensureRunning().then(() => play('release'))
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!enabledRef.current || event.pointerType !== 'mouse') return
      const ctx = ctxRef.current
      if (!ctx || ctx.state !== 'running') return

      const target = event.target instanceof Element ? event.target : null
      const el = target?.closest(HOVER_SELECTOR)
      if (!el || isDisabled(el)) {
        lastHoverRef.current = null
        return
      }

      if (el === lastHoverRef.current) return
      lastHoverRef.current = el
      play('hover')
    }

    const onPointerOut = (event: PointerEvent) => {
      const el = lastHoverRef.current
      if (!el) return

      const next = event.relatedTarget
      if (!(next instanceof Node) || !el.contains(next)) {
        lastHoverRef.current = null
      }
    }

    document.addEventListener('pointerdown', onGesture, {
      passive: true,
      capture: true,
    })
    document.addEventListener('keydown', onGesture)
    document.addEventListener('pointerdown', onPointerDown, { passive: true })
    document.addEventListener('pointerup', onPointerUp, { passive: true })
    document.addEventListener('pointercancel', onPointerCancel, { passive: true })
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('keyup', onKeyUp)
    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerout', onPointerOut, { passive: true })

    return () => {
      document.removeEventListener('pointerdown', onGesture, true)
      document.removeEventListener('keydown', onGesture)
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('pointercancel', onPointerCancel)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('keyup', onKeyUp)
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerout', onPointerOut)
    }
  }, [ensureRunning, play])

  return (
    <SoundContext.Provider value={{ enabled, toggle }}>
      {children}
    </SoundContext.Provider>
  )
}

export function useSound() {
  const context = useContext(SoundContext)
  if (!context) {
    throw new Error('useSound must be used within SoundProvider')
  }
  return context
}
