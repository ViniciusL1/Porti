import { Sections } from '../../navigation/sections';
import { LanguageService } from '../../core/language';
import { WorkspaceComponent } from './workspace.component';
import {
  Component,
  ChangeDetectionStrategy,
  inject,
  ElementRef,
  NgZone,
  DestroyRef,
  afterNextRender,
  effect,
} from '@angular/core';
import { WorldState } from '../../core/environment/world-state';
import { profile } from '../../profile';
import { StudioArt, LakeArt, FissureArt, ExitArt } from './art';
import { connect } from './camera';

@Component({
  selector: 'app-world',
  templateUrl: './world.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkspaceComponent, StudioArt, LakeArt, FissureArt, ExitArt],
  styles: [':host{display:block}'],
})
export class WorldComponent {
  protected readonly i18n = inject(LanguageService);
  protected readonly text = this.i18n.text;
  protected readonly state = inject(WorldState);
  protected readonly cv = profile.cv;
  protected readonly social = [...profile.links].reverse();
  private readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly sections = inject(Sections);
  private readonly controller = new AbortController();
  private sync?: () => void;
  constructor() {
    const zone = inject(NgZone);
    inject(DestroyRef).onDestroy(() => {
      this.controller.abort();
    });
    effect(() => {
      this.state.light();
      this.sync?.();
    });
    afterNextRender(() =>
      zone.runOutsideAngular(() => {
        const root = this.host.querySelector<HTMLElement>('#expansion')!;

        this.sync = connect(
          root,
          this.state,
          this.controller.signal,
          this.sections,
        );
      }),
    );
  }
  protected home(event: Event) {
    event.preventDefault();
    this.sections.move('home');
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>('#stage')
        ?.focus({ preventScroll: true }),
    );
  }
}
