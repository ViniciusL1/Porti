import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { buildScenery } from './scenery';
@Component({
  selector: 'app-landscape',
  templateUrl: './landscape.component.html',
  styleUrl: './landscape.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandscapeComponent {
  readonly portrait = input.required<boolean>();
  protected readonly scenery = computed(() => buildScenery(this.portrait()));
}
