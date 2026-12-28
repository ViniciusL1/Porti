export const profile = {
  name: 'Vinicius',
  portrait: null as string | null,
  cv: { pt: 'assets/about/curPT.pdf', en: 'assets/about/curEN.pdf' },
  links: [
    { label: 'GitHub', href: 'https://github.com/ViniciusL1' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vini-lm/' },
  ],
  skills: [
    'TypeScript',
    'Java',
    'Kotlin',
    'Angular',
    'React',
    'Spring Boot',
    'Android',
    'Jetpack Compose',
    'Bootstrap',
  ],
} as const;