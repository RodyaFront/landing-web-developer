export const LIGHT_BUDGET = {
  maxDpr: 2,
  liteDpr: 1.5,
  dustCount: 140,
  liteDustCount: 56,
  maxOccluders: 16,
  occlusionFps: 30,
} as const

type NavigatorWithMemory = Navigator & { deviceMemory?: number }

export function isLightLite() {
  if (typeof window === 'undefined') return true
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true
  if (window.matchMedia('(pointer: coarse)').matches) return true

  const cores = navigator.hardwareConcurrency ?? 8
  const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 8
  return cores <= 2 || memory <= 2
}

export function setLightQuality(lite: boolean) {
  document.documentElement.dataset.lightQuality = lite ? 'lite' : 'full'
}
