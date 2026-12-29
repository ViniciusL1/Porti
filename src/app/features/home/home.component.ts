import { LanguageService } from '../../core/language';
import { WorldState } from '../../core/environment/world-state';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  NgZone,
  signal,
  viewChild,
} from '@angular/core';
import { atmosphereAt, localHour } from '../../core/environment/atmosphere';
import { profile } from '../../profile';
import { VihComponent } from '../../shared/vih/vih.component';
import { LandscapeComponent } from './landscape/landscape.component';
import { startWind } from './landscape/wind';
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  imports: [VihComponent, LandscapeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly i18n = inject(LanguageService);
  protected readonly text = this.i18n.text;
  protected readonly name = profile.name;
  private readonly world = inject(WorldState);
  protected readonly portrait = signal(matchMedia('(max-width:720px)').matches);
  private readonly grass = viewChild.required<ElementRef<SVGGElement>>('grass');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroy = inject(DestroyRef);
  private get stage() {
    return this.host.nativeElement.closest<HTMLElement>('#stage')!;
  }

  constructor() {
    const zone = inject(NgZone);
    afterNextRender(() =>
      zone.runOutsideAngular(() => {
        const controller = new AbortController();
        const signal = controller.signal;
        const refresh = () => {
          this.portrait.set(this.stage.clientWidth <= 720);
          this.updateLight();
        };
        startWind(this.grass().nativeElement, this.stage, signal);
        let width = this.stage.clientWidth;
        let height = this.stage.clientHeight;
        refresh();
        const observer = new ResizeObserver(() => {
          const stage = this.stage;
          if (width === stage.clientWidth && height === stage.clientHeight) return;
          width = stage.clientWidth;
          height = stage.clientHeight;
          refresh();
        });
        observer.observe(this.stage);
        const clock = window.setInterval(() => {
          if (!document.hidden) this.updateLight();
        }, 15000);
        document.addEventListener(
          'visibilitychange',
          () => {
            this.stage.classList.toggle('hidden-tab', document.hidden);
            if (!document.hidden) refresh();
          },
          { signal },
        );
        this.destroy.onDestroy(() => {
          controller.abort();
          observer.disconnect();
          clearInterval(clock);
        });
      }),
    );
  }

  private updateLight() {
    const stage = this.stage;
    const ratio = stage.clientWidth / stage.clientHeight;
    const light = atmosphereAt(localHour());
    this.world.light.set(light);
    const { palette, night, x, y } = light;
    for (const [key, color] of palette)
      stage.style.setProperty('--' + key, color);
    stage.style.setProperty('--night', String(night));
    stage.style.setProperty('--title', night > 0.48 ? '#fff0cc' : '#201c30');
    if (!ratio) return;
    const compact = this.portrait();
    const size = compact ? Math.min(0.73, ratio * 1.48) : 1;
    const cx = compact ? 1100 + (x - 940) * 0.09 : x;
    const cy = compact ? 131 + (y - 135) * 0.1 : y;
    stage
      .querySelector('#orb')!
      .setAttribute(
        'transform',
        `translate(${cx} ${cy}) scale(${(1.6 * size) / ratio} ${size})`,
      );
  }
}
