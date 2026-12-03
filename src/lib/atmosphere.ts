export type AtmosphereLight = {
  x: number
  y: number
  opacity: number
  color: string
  windX: number
  windY: number
}

const initialX = typeof window === 'undefined' ? 0 : window.innerWidth * 0.68
const initialY = typeof window === 'undefined' ? 0 : window.innerHeight * 0.34

export const atmosphere: { light: AtmosphereLight } = {
  light: {
    x: initialX,
    y: initialY,
    opacity: 0,
    color: '#9ab0ff',
    windX: 0,
    windY: 0,
  },
}
