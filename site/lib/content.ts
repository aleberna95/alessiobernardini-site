// Unica fonte dei contenuti del sito. Testi copiati dalla bozza approvata
// (docs/specs/bozza-sito-approvata.html): apostrofi tipografici compresi.

export const CONTACT = {
  email: 'alessiobernardinidev@gmail.com', // DA CONFERMARE con Alessio: il vecchio sito usava alebernardini95@gmail.com
  whatsappUrl: `https://wa.me/393347132869?text=${encodeURIComponent('Ciao Alessio, vorrei parlarti di un progetto.')}`,
  linkedinUrl: 'https://www.linkedin.com/in/alessiobernardini',
  vat: '02607070444',
} as const

export const NAV_LINKS = [
  { label: 'Progetti', href: '#progetti' },
  { label: 'Esperienza', href: '#esperienza' },
  { label: 'Siti', href: '#siti' },
  { label: 'Contatti', href: '#contatti' },
] as const

export const HERO = {
  id: 'top',
  shape: 'AB',
  eyebrow: 'Full Stack Developer · Ascoli Piceno',
  title: 'Sviluppo software per aziende e professionisti.',
  text: 'Gestionali, app e automazioni per aziende di agritech, fintech e mobilità. Oggi in ricerca e sviluppo in CambiaVerso.',
  primaryCta: { label: 'Vedi i progetti', href: '#progetti' },
  secondaryCta: { label: 'Contatti', href: '#contatti' },
} as const

export const ABOUT = {
  id: 'chi-sono',
  shape: '8+',
  eyebrow: '01 · Chi sono',
  text: 'Oltre 8 anni di esperienza in applicazioni web e architetture cloud. Lavoro su mobilità, agritech e fintech, con sviluppo assistito dall’intelligenza artificiale.',
  stats: [
    { value: '8+', label: 'anni di esperienza' },
    { value: '6+', label: 'progetti in produzione' },
    { value: '4', label: 'settori: mobilità, agritech, fintech, vino' },
  ],
} as const

export interface PersonalProject {
  name: string
  tag: string
  description: string
  stack: string
  url: string
  urlLabel: string
}

export const PERSONAL_PROJECTS = {
  id: 'progetti',
  shape: 'ZERO',
  eyebrow: '02 · Progetti personali',
  title: 'Zero',
  intro: 'Una famiglia di app personali. Ognuna ha un server MCP: si collega a Claude e si consulta a parole.',
  items: [
    {
      name: 'Zero Finance',
      tag: 'Fintech',
      description: 'Finanze personali: chat con AI, import degli estratti conto, budget e investimenti, login biometrico. Su Google Play.',
      stack: 'Next.js · Firebase · MCP',
      url: 'https://zerofinance.it',
      urlLabel: 'zerofinance.it',
    },
    {
      name: 'Zero Garage',
      tag: 'Mobilità',
      description: 'L’auto sotto controllo: scadenze, manutenzione, rifornimenti e spese, con promemoria automatici.',
      stack: 'Next.js · Capacitor · MCP',
      url: 'https://zerogarage.app',
      urlLabel: 'zerogarage.app',
    },
    {
      name: 'Zero Fitness',
      tag: 'Sport',
      description: 'Schede, carichi e progressi, con la progressione dei pesi calcolata seduta dopo seduta.',
      stack: 'Next.js · Firebase · MCP',
      url: 'https://zerofitness.app', // dominio DA CONFERMARE
      urlLabel: 'zerofitness.app',
    },
  ] satisfies PersonalProject[],
  footnote: '2026 · Lead Developer & Architect',
} as const

export const CLIENT_WORK = {
  id: 'clienti',
  shape: 'CRM',
  eyebrow: '03 · Progetti per clienti',
  title: 'Gestionali su misura',
  card: {
    name: 'Vinifera',
    tag: 'Wine · 2026',
    role: 'CRM per laboratorio enologico · Lead Developer & Architect',
    description: 'Clienti, preventivi con PDF personalizzati, campioni in lavorazione, pacchetti prepagati e pagamenti a rate. Dashboard in tempo reale, notifiche Telegram ed email.',
    stack: 'Next.js 15 · TypeScript · Firebase · react-pdf · Resend',
    url: 'https://viniferastudioenologico.it',
    urlLabel: 'viniferastudioenologico.it',
  },
} as const

export interface ExperienceItem {
  company: string
  period: string
  current?: boolean
  role?: string
  description: string
  stack?: string
}

export const EXPERIENCE = {
  id: 'esperienza',
  shape: 'R&D',
  eyebrow: '04 · Esperienza',
  title: 'Dove ho lavorato',
  items: [
    {
      company: 'CambiaVerso',
      period: 'nov 2026 – oggi',
      current: true,
      description: 'Ricerca e sviluppo.',
    },
    {
      company: 'Acontel · Agritech 4.0',
      period: 'mag 2023 – ott 2026',
      role: 'Full Stack Developer',
      description: 'Backend per sistemi IoT agricoli con dati in tempo reale: guida del backend end-to-end, API REST, integrazione IoT e modellazione dei dati.',
      stack: 'Node.js · TypeScript · Prisma · Vue 3 · MySQL',
    },
    {
      company: 'OnMobility · Mobilità elettrica',
      period: 'ott 2021 – ott 2026',
      role: 'Full Stack Developer',
      description: 'L’app OnMobility e il gestionale interno di una piattaforma di mobilità elettrica, con backend API REST e MySQL.',
      stack: 'Node.js · MySQL · REST API',
    },
  ] satisfies ExperienceItem[],
} as const

export const SITES = {
  id: 'siti',
  shape: 'WWW',
  eyebrow: '05 · Siti',
  title: 'Online',
  items: [
    {
      label: 'viniferastudioenologico.it',
      url: 'https://viniferastudioenologico.it',
      description: 'Sito del laboratorio Vinifera Studio',
    },
    {
      label: 'colleiano.it',
      url: 'https://colleiano.it',
      description: 'Sito e gestionale della festa di Colleiano',
    },
  ],
} as const

export const CONTACT_SECTION = {
  id: 'contatti',
  shape: '@',
  eyebrow: '06 · Contatti',
  title: 'Hai un progetto in mente?',
} as const

export const FOOTER = {
  owner: 'Alessio Bernardini',
  privacyHref: '/privacy/',
} as const
