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

type SfxName = 'hover' | 'click'

type SoundContextValue = {
  enabled: boolean
  toggle: () => void
}

const SoundContext = createContext<SoundContextValue | null>(null)

const STORAGE_KEY = 'rodion-sfx'
const SOURCES: Record<SfxName, string> = {
  hover: '/sounds/ui-hover-tap-soft.wav',
  click: '/sounds/ui-click-press.wav',
}
const TONE: Record<SfxName, { gain: number; lowpass: number; attack: number }> = {
  hover: { gain: 0.9, lowpass: 3000, attack: 0.005 },
  click: { gain: 0.85, lowpass: 6500, attack: 0.0015 },
}
const PITCH_SPREAD: Record<SfxName, number> = { hover: 0.025, click: 0.025 }

const HOVER_SELECTOR =
  '.btn, .work-card, .feature__media, .faq__trigger, .lightbox__nav, .lightbox__close'
const CLICK_SELECTOR = 'a, button, [role="button"], summary'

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
  const lastHoverAtRef = useRef(0)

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
    source.playbackRate.value = 1 + (Math.random() * 2 - 1) * PITCH_SPREAD[name]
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
      // Give feedback before muting; the last click is allowed to finish.
      play('click')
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
      void ensureRunning().then(() => play('click'))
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

    const onClick = (event: MouseEvent) => {
      if (!enabledRef.current) return
      const target = event.target instanceof Element ? event.target : null
      const el = target?.closest(CLICK_SELECTOR)
      if (!el || el.closest('.sound-toggle') || isDisabled(el)) return
      void ensureRunning().then(() => play('click'))
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!enabledRef.current || event.pointerType !== 'mouse') return
      const ctx = ctxRef.current
      if (!ctx || ctx.state !== 'running') return

      const target = event.target instanceof Element ? event.target : null
      const el = target?.closest(HOVER_SELECTOR)
      if (!el || el.closest('.sound-toggle') || isDisabled(el)) return
      if (el === lastHoverRef.current) return

      lastHoverRef.current = el
      const now = performance.now()
      if (now - lastHoverAtRef.current < 110) return
      lastHoverAtRef.current = now
      play('hover')
    }

    document.addEventListener('pointerdown', onGesture, {
      passive: true,
      capture: true,
    })
    document.addEventListener('keydown', onGesture)
    document.addEventListener('click', onClick)
    document.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      document.removeEventListener('pointerdown', onGesture, true)
      document.removeEventListener('keydown', onGesture)
      document.removeEventListener('click', onClick)
      document.removeEventListener('pointermove', onPointerMove)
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
