type TrackProps = Record<string, string>

declare global {
  interface Window {
    umami?: {
      track: (event: string, props?: TrackProps) => void
    }
  }
}

export function track(event: string, props?: TrackProps) {
  try {
    window.umami?.track(event, props)
  } catch {
    // analytics must never break the page
  }
}

export function initAnalytics() {
  const src = import.meta.env.VITE_UMAMI_SRC
  const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID
  if (!src || !websiteId) return

  const script = document.createElement('script')
  script.src = src
  script.defer = true
  script.dataset.websiteId = websiteId
  document.head.appendChild(script)
}
