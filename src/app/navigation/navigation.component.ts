import {
  Component,
  ChangeDetectionStrategy,
  inject,
  Injector,
  afterNextRender,
  signal,
  computed,
  NgZone,
  ElementRef,
  effect,
  viewChild,
  viewChildren,
  DestroyRef,
} from '@angular/core';
import { Sections, Section, sections } from './sections';
import { WorldState } from '../core/environment/world-state';
import { LanguageService } from '../core/language';
import { CatWipe } from './cat-wipe';
import { Tail } from './tail';
@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrl: './navigation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavigationComponent {
  readonly sectionsState = inject(Sections);
  readonly i18n = inject(LanguageService);
  readonly text = this.i18n.text;
  private readonly state = inject(WorldState);
  private readonly zone = inject(NgZone);
  private readonly injector = inject(Injector);
  readonly items = sections;
  readonly anchors = {
    home: 'track',
    about: 'about',
    projects: 'workspace',
    contact: 'conversation',
  };
  private readonly targets = {
    home: '#stage',
    about: '#about',
    projects: '#workspace .display button',
    contact: '.invite a',
  };
  readonly wipe = new CatWipe();
  private readonly layer =
    viewChild.required<ElementRef<HTMLDivElement>>('wipeLayer');
  private readonly paths =
    viewChildren<ElementRef<SVGPathElement>>('indicator');
  protected readonly pending = signal<Section | null>(null);
  readonly active = computed(
    () => this.pending() ?? this.sectionsState.current(),
  );
  readonly light = computed(
    () =>
      this.sectionsState.current() === 'home' &&
      this.state.light().night <= 0.48,
  );
  private readonly media = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly reduced = signal(this.media.matches);
  private destroyed = false;
  constructor() {
    const update = () => this.reduced.set(this.media.matches);
    this.media.addEventListener('change', update);
    const tails = sections.map(() => new Tail());
    let previous: Section | undefined;
    effect(() => {
      const active = this.active(),
        instant = this.reduced(),
        paths = this.paths();
      if (!paths.length) return;
      this.zone.runOutsideAngular(() => {
        paths.forEach((path, i) => {
          const id = sections[i];
          if (!previous || instant || id === active || id === previous)
            tails[i].update(
              path.nativeElement,
              id === active,
              !previous || instant,
            );
        });
        previous = active;
      });
    });
    effect(() => {
      if (this.reduced() && this.wipe.busy) {
        const target = this.pending();
        if (target) this.sectionsState.move(target);
        this.wipe.cancel();
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.wipe.cancel();
      tails.forEach((tail) => tail.stop());
      this.media.removeEventListener('change', update);
    });
  }
  visit(event: Event, id: Section) {
    event.preventDefault();
    if (
      this.wipe.busy ||
      (id === this.sectionsState.current() && !this.sectionsState.inTransit())
    )
      return;
    const instant = this.reduced();
    this.pending.set(id);
    const move = () => this.sectionsState.move(id);
    const finish = () => {
      if (this.destroyed) return;
      this.pending.set(null);
      document
        .querySelector<HTMLElement>(this.targets[id])
        ?.focus({ preventScroll: true });
    };
    if (instant) {
      move();
      finish();
      return;
    }
    this.zone.runOutsideAngular(() =>
      this.wipe.run(this.layer().nativeElement, move, finish, id === 'home'),
    );
  }
  change(language: 'pt' | 'en') {
    if (this.wipe.busy || language === this.i18n.language()) return;
    const world = document.getElementById('expansion')!;
    const offset = world.getBoundingClientRect().top;
    const y = window.scrollY;
    this.i18n.set(language);
    afterNextRender(
      () => {
        const top =
          offset <= 0
            ? window.scrollY + world.getBoundingClientRect().top - offset
            : y;
        window.scrollTo({ top, behavior: 'instant' });
        this.sectionsState.sync();
      },
      { injector: this.injector },
    );
  }
}
