import { computed, inject, Injectable, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';
const pt = {
  menu: 'Navegação principal',
  home: 'Home',
  about: 'Sobre',
  projects: 'Projetos',
  contact: 'Contato',
  languages: 'Idioma',
  intro: 'Apresentação',
  hello: 'Olá, eu sou',
  role: 'Desenvolvedor fullstack',
  cue: 'Role para explorar ↓',
  title: 'Vinicius — Desenvolvedor Fullstack',
  meta: 'Conheça Vinicius, desenvolvedor fullstack com foco em TypeScript, Java e interfaces com movimento.',
  me: 'mim',
  myName: 'Sou Vinicius,',
  profession: 'desenvolvedor fullstack',
  summary: 'e estudante de Ciência da Computação. Desde 2025, desenvolvo aplicações web com',
  front: 'TypeScript e Angular',
  backend: 'e estruturo servidores e APIs com',
  stack: 'Java e Spring Boot.',
  first:
    'Comecei em 2023 como jovem aprendiz, trabalhando com redes e suporte de hardware e software. Aprendi a investigar problemas por etapas, da conexão física ao comportamento da aplicação.',
  now: 'Hoje, gosto de acompanhar uma funcionalidade de ponta a ponta, da lógica no servidor à interação no navegador. No front-end, tenho especial interesse em acessibilidade, animações e interfaces mais fluidas e com identidade.',
  experience: 'Experiência',
  apprentice: 'Jovem aprendiz',
  support:
    'Instalação de câmeras, manutenção de cabeamento, configuração de redes e suporte de hardware e software.',
  present: 'Presente',
  developer: 'Desenvolvedor Fullstack',
  dev: 'Atuo no desenvolvimento e evolução de aplicações web utilizando TypeScript, Angular, Java e Spring Boot. Minha rotina envolve a implementação de novas funcionalidades, manutenção e refatoração de código legado, desenvolvimento e integração de APIs REST, criação de testes unitários e automação de processos de CI/CD com GitHub Actions, buscando soluções eficientes, escaláveis e de fácil manutenção.',
  study: 'Formação',
  degree: 'Graduação · Em andamento',
  cs: 'Ciência da Computação',
  tech: 'Tecnologias',
  passage: 'Passagem para os projetos',
  lets: 'Entre em',
  talk: 'contato',
  library: 'Biblioteca',
  choose: 'Biblioteca de projetos',
  prev: 'Tela anterior',
  next: 'Próxima tela',
  enlarge: 'Ampliar imagem',
  close: 'Fechar',
  view: 'Ver',
  board: 'Quadro de anotações',
  open: 'Abra um projeto',
  on: 'no',
  monitor: 'monitor',
};
const en: typeof pt = {
  menu: 'Main navigation',
  home: 'Home',
  about: 'About',
  projects: 'Projects',
  contact: 'Contact',
  languages: 'Language',
  intro: 'Introduction',
  hello: 'Hi, I’m',
  role: 'Full-stack developer',
  cue: 'Scroll to explore ↓',
  title: 'Vinicius — Full-stack Developer',
  meta: 'Meet Vinicius, a full-stack developer focused on TypeScript, Java and motion design for the web.',
  me: 'me',
  myName: 'I’m Vinicius, a',
  profession: 'full-stack developer',
  summary: 'and Computer Science student. Since 2025, I’ve been building web applications with',
  front: 'TypeScript and Angular',
  backend: 'and developing servers and APIs with',
  stack: 'Java and Spring Boot.',
  first:
    'I started as an apprentice in 2023, working on networks and providing hardware and software support. I learned to troubleshoot step by step, from physical connections to application behavior.',
  now: 'I like following a feature all the way from server logic to browser interactions. On the front end, I’m particularly interested in accessibility, animation and fluid interfaces with a distinct personality.',
  experience: 'Experience',
  apprentice: 'Apprentice',
  support:
    'Installed cameras, maintained cabling, configured networks and provided hardware and software support.',
  present: 'Present',
  developer: 'Full-stack Developer',
  dev: 'I develop and enhance web applications using TypeScript, Angular, Java, and Spring Boot. My daily responsibilities include implementing new features, maintaining and refactoring legacy code, developing and integrating REST APIs, writing unit tests, and automating CI/CD pipelines with GitHub Actions, with a focus on building efficient, scalable, and maintainable solutions.',
  study: 'Education',
  degree: 'Undergraduate degree · In progress',
  cs: 'Computer Science',
  tech: 'Technologies',
  passage: 'Passage to projects',
  lets: 'Get in',
  talk: 'touch',
  library: 'Library',
  choose: 'Project library',
  prev: 'Previous screen',
  next: 'Next screen',
  enlarge: 'Enlarge image',
  close: 'Close',
  view: 'View',
  board: 'Project notes',
  open: 'Open a project',
  on: 'on the',
  monitor: 'monitor',
};
const copy = { pt, en };
export type Language = keyof typeof copy;
const projectEnglish: Record<string, string> = {
  Portifolio: 'Portfolio',
  'Web interativa': 'Interactive web',
  'Um portfólio em forma de paisagem navegável.': 'A portfolio set in an explorable landscape.',
  'Conectar as seções em um só percurso.': 'Connect the sections in one continuous journey.',
  'Sincronizar câmera e rolagem nos dois sentidos.':
    'Keep the camera in sync with scrolling in both directions.',
  Início: 'Home',
  'Tela inicial: mirante de madrugada': 'The lookout before sunrise',
  'As cores do céu e a luz do rio mudam conforme o seu horário.':
    'The sky and river lighting follow your local time.',
  Perfil: 'Profile',
  'Perfil e margem do lago': 'Profile by the lake',
  'Apresentação pessoal, com uma animação de gota que se adapta à tela.':
    'The falling drop adjusts to the viewport.',
  Tecnologias: 'Technologies',
  'Formação, Vih e tecnologias': 'Education, Vih and technologies',
  'Formação e tecnologias, em lista completa para quem prefere menos movimento.':
    'Education and technologies, with a static list for reduced motion.',
  'A rolagem controla a linha do tempo e transforma o cenário.':
    'Scrolling controls the timeline and transforms the landscape.',
  Branchory: 'Branchory',
  Desktop: 'Desktop',
  'Aplicativo desktop para projetos Git.': 'A desktop app for Git projects.',
  'Acompanhar os repositórios locais.': 'Keep track of local repositories.',
  'Combinar a interface Angular com o ambiente desktop do Tauri.':
    'Bring Angular to the desktop with Tauri.',
  Capa: 'Overview',
  'Capa do Branchory com símbolo de ramificação': 'Branchory dashboard',
  Projetos: 'Projects',
  'Projetos em branchory': 'Projects in Branchory',
  GitHub: 'GitHub',
  'Esboço de uma ramificação Git com commits locais.': 'Git branch and local commits.',
  Tempo: 'Time',
  Cena: 'Scene',
  'Git local': 'Local Git',
};
const key = 'inkvale.language';
@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  readonly language = signal<Language>('pt');
  readonly text = computed(() => copy[this.language()]);
  constructor() {
    try {
      if (localStorage.getItem(key) === 'en') this.language.set('en');
    } catch {}
    this.metadata();
  }
  set(value: Language) {
    this.language.set(value);
    this.metadata();
    try {
      localStorage.setItem(key, value);
    } catch {
      /* A preferência continua em memória. */
    }
  }
  project(value: string) {
    return this.language() === 'en' ? (projectEnglish[value] ?? value) : value;
  }
  private metadata() {
    this.document.documentElement.lang = this.language() === 'pt' ? 'pt-BR' : 'en';
    this.title.setTitle(this.text().title);
    this.meta.updateTag({ name: 'description', content: this.text().meta });
  }
}
