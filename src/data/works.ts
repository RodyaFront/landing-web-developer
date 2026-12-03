export type WorkImage = {
  slug: string
  w: number
  h: number
  large?: number
  accent?: string
  expanded?: { w: number; h: number }
}

export const workImages: Record<string, WorkImage> = {
  hostmetrics: {
    slug: 'hostmetrics',
    w: 1600,
    h: 900,
    accent: '#8b7cff',
    expanded: { w: 1600, h: 6965 },
  },
  'saas-landing': { slug: 'saas-landing', w: 1600, h: 960, accent: '#3ddc97' },
  fastbite: {
    slug: 'fastbite',
    w: 1600,
    h: 1760,
    accent: '#ff7a45',
    expanded: { w: 1600, h: 7307 },
  },
  'odessa-opera': { slug: 'odessa-opera', w: 1600, h: 900, accent: '#4aa8ff' },
  'esim-checkout': { slug: 'esim-checkout', w: 1600, h: 1200, accent: '#35d0b0' },
  'fintech-calculator': {
    slug: 'fintech-calculator',
    w: 1600,
    h: 1200,
    accent: '#b7ff4a',
  },
  'casino-slots': { slug: 'casino-slots', w: 1600, h: 1200, accent: '#a35bff' },
  'profile-dashboard': {
    slug: 'profile-dashboard',
    w: 1600,
    h: 1200,
    accent: '#8ec5ff',
  },
  'auth-flow': { slug: 'auth-flow', w: 1600, h: 1200, accent: '#3ed9c4' },
  teotale: {
    slug: 'teotale',
    w: 1440,
    h: 1000,
    large: 1440,
    accent: '#8fcf6b',
    expanded: { w: 1440, h: 4453 },
  },
  notionism: { slug: 'notionism', w: 1600, h: 900, accent: '#ff5c7a' },
  ancientlens: {
    slug: 'ancientlens',
    w: 1440,
    h: 1000,
    large: 1440,
    accent: '#ff6b5e',
    expanded: { w: 1440, h: 1977 },
  },
}

export const heroPlates = [
  { slug: 'fastbite', className: 'plate--a', w: 800, h: 880 },
  { slug: 'esim-checkout', className: 'plate--b', w: 800, h: 600 },
  { slug: 'saas-landing', className: 'plate--c', w: 800, h: 480 },
  { slug: 'hostmetrics', className: 'plate--d', w: 800, h: 450 },
  { slug: 'teotale', className: 'plate--e', w: 720, h: 500 },
  { slug: 'ancientlens', className: 'plate--f', w: 720, h: 500 },
]
