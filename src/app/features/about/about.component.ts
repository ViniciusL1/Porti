import { LanguageService } from '../../core/language';
import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { VihComponent } from '../../shared/vih/vih.component';
import { profile } from '../../profile';
import { seededRandom } from '../../shared/seeded-random';

function createParticles() {
  const random = seededRandom(41);
  return Array.from({ length: 24 }, () => ({
    x: random() * 100,
    y: random() * 99,
    duration: 6 + random() * 13,
    delay: -random() * 15,
  }));
}

@Component({
  selector: 'app-about',
  imports: [VihComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './about.component.html',
  styleUrls: [
    './about.component.scss',
    './layout.scss',
    './life.scss',
    './diver.scss',
    './technologies.scss',
  ],
})
export class AboutComponent {
  protected readonly i18n = inject(LanguageService);
  protected readonly text = this.i18n.text;
  protected readonly profile = profile;
  protected readonly particles = createParticles();
}
