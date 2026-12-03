import type { Locale } from './types'

const en: Locale = {
  meta: {
    title: 'Rodion: websites and Telegram bots, end to end',
    description:
      'Design, development and launch of websites and Telegram bots. One developer instead of a team, from idea to launch.',
  },
  a11y: {
    skip: 'Skip to content',
  },
  sound: {
    enable: 'Enable sound',
    disable: 'Mute sound',
  },
  nav: {
    works: 'Work',
    services: 'Services',
    process: 'Process',
    faq: 'FAQ',
  },
  cta: {
    telegram: 'Message on Telegram',
    works: 'View work',
    discuss: 'Discuss a project',
    prefill: "Hi! I saw your landing page. I'd like to discuss a website or a bot.",
    micro: "I'll answer questions, suggest a solution and a price range. No obligation.",
  },
  hero: {
    title: 'A site that sells. A bot that works.',
    subtitle:
      'Design, development and launch, end to end. One developer instead of a team, no handoff between designer and developer.',
    note: '5+ years of product development, 150+ dashboards. Timelines: landing 1-3 days, bot 4-6 days.',
    openWork: 'Go to case',
  },
  works: {
    title: 'Selected work',
    lead: 'From concepts to working products: interfaces, landing pages, mobile apps.',
    disclaimer:
      'Ancient Lens and Teotale are live projects. Plus concepts that show range and NDA projects I show in private.',
    concept: 'Design concept',
    live: 'Live project',
    liveProof: 'Live now:',
    visit: 'Open site',
    featuredLabel: 'Featured cases',
    othersLabel: 'More work',
    open: 'Open case',
    items: [
      {
        slug: 'hostmetrics',
        title: 'HostMetrics',
        category: 'SaaS, analytics',
        task: 'Show Turo hosts where they are losing money and what to do about it.',
        focus: 'Data, filters, table, trust in the numbers.',
      },
      {
        slug: 'fastbite',
        title: 'Fastbite',
        category: 'Delivery, catalog',
        task: 'Make a delivery catalog that lets people order fast.',
        focus: 'Categories, prices, cart, appetizing photography.',
      },
      {
        slug: 'teotale',
        title: 'Teotale',
        category: 'Game server, live project',
        task: 'Show a Vintage Story server so a player instantly understands the rules, status and how to join.',
        focus: 'Atmosphere, server details, clear entry.',
        live: true,
        liveUrl: 'https://www.teotale.com/uk',
      },
      {
        slug: 'notionism',
        title: 'Notionism',
        category: 'Notion templates, SaaS',
        task: 'Make a Notion template library where finding the right one is easy.',
        focus: 'Catalog, typography, clear cards.',
      },
      {
        slug: 'saas-landing',
        title: 'SaaS Platform',
        category: 'Landing, product',
        task: 'Present a SaaS platform as a reliable product, not a feature list.',
        focus: 'Hierarchy, trust, restrained palette.',
      },
      {
        slug: 'odessa-opera',
        title: 'Odessa Opera',
        category: 'Travel, booking',
        task: 'Sell an evening at the opera through atmosphere, not a list of shows.',
        focus: 'Typography, photography, a short path to tickets.',
      },
      {
        slug: 'esim-checkout',
        title: 'eSIM Checkout',
        category: 'Mobile app, checkout',
        task: 'Guide users from plan selection to checkout without extra steps.',
        focus: 'Form, trust, mobile flow.',
      },
      {
        slug: 'fintech-calculator',
        title: 'Payment Calculator',
        category: 'Fintech, calculator',
        task: 'Make a deposit calculation clear at a glance.',
        focus: 'Data, states, legibility.',
      },
      {
        slug: 'casino-slots',
        title: 'Slots',
        category: 'Game UI',
        task: 'Keep the game UI vivid without becoming chaotic.',
        focus: 'Accents, rhythm, controls.',
      },
      {
        slug: 'profile-dashboard',
        title: 'Profile',
        category: 'SaaS, profile',
        task: 'Turn profile settings into a clear hierarchy.',
        focus: 'Navigation, density, states.',
      },
      {
        slug: 'auth-flow',
        title: 'Sign In Flow',
        category: 'Mobile app, auth',
        task: 'Remove friction from sign-up and verification.',
        focus: 'Short path, errors, trust.',
      },
      {
        slug: 'ancientlens',
        title: 'Ancient Lens',
        category: 'Game analytics, live project',
        task: 'Show a Dota 2 match review so the key numbers read in seconds.',
        focus: 'Data density, hierarchy, tables, dark theme.',
        live: true,
        liveUrl: 'https://ancientlens.info/match/9005246611',
      },
    ],
  },
  worksCta: {
    title: 'Like the style?',
    text: "I'll build the same for your product: from structure to launch.",
    button: 'Discuss a project',
  },
  lightbox: {
    open: 'Open larger',
    close: 'Close',
    prev: 'Previous work',
    next: 'Next work',
    taskLabel: 'Task',
    focusLabel: 'Focus',
    roleLabel: 'Role',
    toolLabel: 'Tool',
    roleValue: 'UI/UX, visual design',
    toolValue: 'Figma',
    roleLive: 'Design and development',
    toolLive: 'Figma, code',
    cta: 'I want a similar project',
    scrollHint: 'Scroll the case: the image is long.',
  },
  services: {
    title: 'What you can order',
    lead: 'I take the whole task: think it through, design it, build it and launch it.',
    items: [
      {
        title: 'Landing pages',
        description: 'A one-page site for a launch, campaign or service. Structure, copy, design, build.',
        duration: '1-3 days',
      },
      {
        title: 'Websites',
        description: 'Corporate, multi-page, online stores. Responsive, payments, integrations.',
        duration: '5-7 days',
      },
      {
        title: 'Telegram bots',
        description: 'Orders, catalog, payments, notifications, integrations. A bot for your process.',
        duration: '4-6 days',
      },
    ],
    botLabel: 'Bot scenarios',
    botScenarios: ['Orders', 'Catalog', 'Payments', 'Notifications', 'Integrations'],
    note: "Don't see your scenario? Message me. We'll discuss the scope.",
  },
  experience: {
    title: 'Experience behind the interfaces',
    lead: '5+ years of product development at SaaS companies. There is working code behind the interfaces.',
    points: [
      { title: 'SaaS and platforms', text: 'Role-based apps, admin panels, dashboards, realtime.' },
      { title: 'Payments and data', text: 'Stripe, PostgreSQL, auth, webhooks.' },
      { title: 'Full cycle', text: 'Design, frontend, backend, deploy and launch.' },
    ],
  },
  process: {
    title: 'How it works',
    steps: [
      { title: 'Brief', text: '15 minutes on Telegram: task, timeline, budget.' },
      { title: 'Prototype and design', text: 'I show structure and visuals before code.' },
      { title: 'Development', text: 'I build, connect integrations, test.' },
      { title: 'Launch', text: 'Deploy, analytics, handover.' },
    ],
  },
  faq: {
    title: 'Questions',
    items: [
      {
        q: 'How much does it cost?',
        a: "It depends on the task and scope. I'll give a range after a short brief on Telegram.",
      },
      {
        q: 'How long does it take?',
        a: 'Landing: 1-3 days, website: 5-7 days, bot: 4-6 days. The exact timeline is fixed after the brief.',
      },
      {
        q: 'Who does the design?',
        a: 'I do. No need to hire a separate designer and hand off the task.',
      },
      {
        q: 'What about revisions?',
        a: 'Included. The number of rounds is agreed before we start.',
      },
      {
        q: 'Can I see real projects?',
        a: "Yes. Ancient Lens and Teotale are live: links are in the cases. Other projects under NDA I'll show in private.",
      },
      {
        q: 'How do payments work?',
        a: 'In stages. We discuss it on Telegram.',
      },
    ],
  },
  final: {
    title: 'Shall we discuss your project?',
    text: "Tell me the task, and I'll suggest a solution, timeline and price range.",
  },
  footer: {
    made: 'This landing page is my own case: design, code and motion.',
    rights: '© 2026 Rodion',
  },
}

export default en
