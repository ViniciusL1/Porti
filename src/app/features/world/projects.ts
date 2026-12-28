export interface ProjectScreen {
  name: string;
  image: string;
  alt: string;
  description?: string;
  href?: string;
}
export interface Project {
  id: string;
  name: string;
  category: string;
  description: string;
  objective?: string;
  technicalHighlight?: string;
  technologies: readonly string[];
  icon?: string;
  screens: readonly ProjectScreen[];
  links: readonly { label: string; href: string }[];
  diagram?: { label: string; paths: string[]; captions: string[] };
}
export const projects: readonly Project[] = [
  {
    id: 'portifolio',
    name: 'Portifolio',
    category: 'Web interativa',
    description: 'Um portfólio em forma de paisagem navegável.',
    objective: 'Conectar as seções em um só percurso.',
    technicalHighlight: 'Sincronizar câmera e rolagem nos dois sentidos.',
    technologies: ['Angular', 'TypeScript', 'SVG', 'SCSS'],
    screens: [
      {
        name: 'Início',
        image: '/assets/projects/home.webp',
        href: '#track',
        alt: 'Tela inicial: mirante de madrugada',
        description: 'As cores do céu e a luz do rio mudam conforme o seu horário.',
      },
      {
        name: 'Perfil',
        image: '/assets/projects/about.webp',
        href: '#about',
        alt: 'Perfil e margem do lago',
        description: 'Apresentação pessoal, com uma animação de gota que se adapta à tela.',
      },
      {
        name: 'Tecnologias',
        image: '/assets/projects/dive.webp',
        href: '#technologies',
        alt: 'Formação, Vih e tecnologias',
        description: 'Formação e tecnologias, em lista completa para quem prefere menos movimento.',
      },
    ],
    links: [],
    diagram: {
      label: 'A rolagem controla a linha do tempo e transforma o cenário.',
      captions: ['Scroll', 'Tempo', 'Cena'],
      paths: [
        'M19 9 Q19 3 26 3H32Q39 3 39 10V25Q39 32 31 32H26Q19 32 19 25ZM29 8V15',
        'M52 19Q77 13 91 18L85 12M91 18L84 23',
        'M106 18H149M114 13V23M139 13V23M126 9V26',
        'M163 18Q183 23 202 15L194 11M202 15L197 22',
        'M213 26L226 9L237 22L246 14L258 26M214 31Q222 27 236 31T258 30',
      ],
    },
  },
  {
    id: 'branchory',
    name: 'Branchory',
    category: 'Desktop',
    description: 'Aplicativo desktop para projetos Git.',
    objective: 'Acompanhar os repositórios locais.',
    technicalHighlight: 'Combinar a interface Angular com o ambiente desktop do Tauri.',
    technologies: ['Tauri', 'Angular', 'Typescript'],
    screens: [
      {
        name: 'Capa',
        image: '/assets/projects/dash.webp',
        alt: 'Capa do Branchory com símbolo de ramificação',
      },
      {
        name: 'Projetos',
        image: '/assets/projects/project.webp',
        alt: 'Projetos em branchory'
      }
    ],
    links: [{ label: 'GitHub', href: 'https://github.com/ViniciusL1/Branchory' }],
    diagram: {
      label: 'Esboço de uma ramificação Git com commits locais.',
      captions: ['Git local', 'Branch', 'Commit'],
      paths: [
        'M17 26H244',
        'M58 26C93 26 83 7 119 7H165Q186 7 199 26',
        'M30 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M120 7a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M216 26a5 5 0 1 0 10 0a5 5 0 1 0 -10 0',
      ],
    },
  },
];
