import { Component, ChangeDetectionStrategy, computed, input } from '@angular/core';
@Component({
  selector: 'app-vih',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './vih.component.html',
  styleUrl: './vih.component.scss',
})
export class VihComponent {
  readonly definitionsOnly = input(false);
  readonly peeking = input(false);
  protected readonly faceId = computed(() => (this.peeking() ? 'vih-profile' : 'vih-home'));
}
