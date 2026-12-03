export type WorkImage = {
  slug: string
  w: number
  h: number
  large?: number
  expanded?: { w: number; h: number }
}

export const workImages: Record<string, WorkImage> = {
  hostmetrics: { slug: 'hostmetrics', w: 1600, h: 900, expanded: { w: 1600, h: 6965 } },
  'saas-landing': { slug: 'saas-landing', w: 1600, h: 960 },
  fastbite: { slug: 'fastbite', w: 1600, h: 1760, expanded: { w: 1600, h: 7307 } },
  'odessa-opera': { slug: 'odessa-opera', w: 1600, h: 900 },
  'esim-checkout': { slug: 'esim-checkout', w: 1600, h: 1200 },
  'fintech-calculator': { slug: 'fintech-calculator', w: 1600, h: 1200 },
  'casino-slots': { slug: 'casino-slots', w: 1600, h: 1200 },
  'profile-dashboard': { slug: 'profile-dashboard', w: 1600, h: 1200 },
  'auth-flow': { slug: 'auth-flow', w: 1600, h: 1200 },
  teotale: {
    slug: 'teotale',
    w: 1440,
    h: 1000,
    large: 1440,
    expanded: { w: 1440, h: 4453 },
  },
  notionism: { slug: 'notionism', w: 1600, h: 900 },
  ancientlens: {
    slug: 'ancientlens',
    w: 1440,
    h: 1000,
    large: 1440,
    expanded: { w: 1440, h: 1977 },
  },
}

export const heroPlates = [
  { slug: 'fastbite', className: 'plate--a', w: 800, h: 880 },
  { slug: 'esim-checkout', className: 'plate--b', w: 800, h: 600 },
  { slug: 'saas-landing', className: 'plate--c', w: 800, h: 480 },
]
