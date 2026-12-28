import { Sections } from '../../navigation/sections';
import { LanguageService } from '../../core/language';
import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  DestroyRef,
  ElementRef,
  NgZone,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { projects, Project } from './projects';
import { DeskMotion } from './desk-motion';
@Component({
  selector: 'app-workspace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './workspace.component.html',
})
export class WorkspaceComponent {
  protected readonly i18n = inject(LanguageService);
  protected readonly text = this.i18n.text;
  readonly catalog = input<readonly Project[]>(projects);
  readonly returnHome = output<Event>();
  protected readonly active = signal<Project | null>(null);
  protected readonly notes = signal<Project | null>(null);
  protected readonly index = signal(0);
  protected readonly screen = computed(
    () => this.active()?.screens[this.index()],
  );
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly cd = inject(ChangeDetectorRef);
  private readonly zone = inject(NgZone);
  private readonly reduced = matchMedia('(prefers-reduced-motion:reduce)');
  private readonly sections = inject(Sections);
  private readonly motion = new DeskMotion();
  private readonly library = viewChild<ElementRef<HTMLElement>>('library');
  private libraryTop = 0;
  constructor() {
    effect((cleanup) => {
      const el = this.library()?.nativeElement;
      if (!el) return;
      const observer = new ResizeObserver(() =>
        el.classList.toggle(
          'scrollable',
          el.scrollHeight > el.clientHeight + 1,
        ),
      );
      observer.observe(el);
      cleanup(() => observer.disconnect());
    });
    const settle = () => {
      this.motion.cancel();
      this.notes.set(this.active());
    };
    const preference = () => {
      if (this.reduced.matches) settle();
    };
    this.reduced.addEventListener('change', preference);
    inject(DestroyRef).onDestroy(() => {
      this.motion.cancel();
      this.reduced.removeEventListener('change', preference);
    });
  }
  protected open(project: Project | null) {
    const previous = this.active();
    if (project === previous) return;
    const list = this.host.querySelector<HTMLElement>('.project-library');
    if (list) this.libraryTop = list.scrollTop;
    this.index.set(0);
    this.active.set(project);
    this.cd.detectChanges();
    const library = this.host.querySelector<HTMLElement>('.project-library');
    if (library) library.scrollTop = this.libraryTop;
    const target = project
      ? this.host.querySelector<HTMLButtonElement>('.folders')
      : this.host.querySelectorAll<HTMLButtonElement>('.folder')[
          this.catalog().indexOf(previous!)
        ];
    target?.focus({ preventScroll: true });
    this.zone.runOutsideAngular(() =>
      this.motion.play(this.host, this.reduced.matches, () => {
        this.notes.set(project);
        this.cd.detectChanges();
      }),
    );
  }
  protected demo(event: Event, href: string) {
    if (!href.startsWith('#')) return;
    event.preventDefault();
    if (href === '#track') return this.returnHome.emit(event);
    if (href === '#about') return this.sections.move('about');
    if (href === '#technologies') {
      const skills = document.querySelector<HTMLElement>('#about .skills')!;
      skills.scrollIntoView({ block: 'center' });
      skills.tabIndex = -1;
      skills.focus({ preventScroll: true });
    }
  }
}
