import { NavigationComponent } from './navigation/navigation.component';
import { LanguageService } from './core/language';

import { WorldComponent } from './features/world/world.component';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { HomeComponent } from './features/home/home.component';
import { AboutComponent } from './features/about/about.component';
import { JourneyDirective } from './motion/journey.directive';
@Component({
  selector: 'app-root',
  imports: [
    NavigationComponent,
    WorldComponent,
    HomeComponent,
    AboutComponent,
    JourneyDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  protected readonly text = inject(LanguageService).text;
}
