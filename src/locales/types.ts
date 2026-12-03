export type Locale = {
  meta: {
    title: string
    description: string
  }
  a11y: {
    skip: string
  }
  sound: {
    enable: string
    disable: string
  }
  nav: {
    works: string
    services: string
    process: string
    faq: string
  }
  cta: {
    telegram: string
    works: string
    discuss: string
    prefill: string
    micro: string
  }
  hero: {
    title: string
    subtitle: string
    note: string
    openWork: string
  }
  works: {
    title: string
    lead: string
    disclaimer: string
    concept: string
    live: string
    liveProof: string
    visit: string
    featuredLabel: string
    othersLabel: string
    open: string
    items: {
      slug: string
      title: string
      category: string
      task: string
      focus: string
      live?: boolean
      liveUrl?: string
    }[]
  }
  worksCta: {
    title: string
    text: string
    button: string
  }
  lightbox: {
    open: string
    close: string
    prev: string
    next: string
    taskLabel: string
    focusLabel: string
    roleLabel: string
    toolLabel: string
    roleValue: string
    toolValue: string
    roleLive: string
    toolLive: string
    cta: string
    scrollHint: string
  }
  services: {
    title: string
    lead: string
    items: { title: string; description: string; duration: string }[]
    botLabel: string
    botScenarios: string[]
    note: string
  }
  experience: {
    title: string
    lead: string
    points: { title: string; text: string }[]
  }
  process: {
    title: string
    steps: { title: string; text: string }[]
  }
  faq: {
    title: string
    items: { q: string; a: string }[]
  }
  final: {
    title: string
    text: string
  }
  footer: {
    made: string
    rights: string
  }
}
