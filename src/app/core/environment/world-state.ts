import { Injectable, signal } from '@angular/core';
import { atmosphereAt, localHour } from './atmosphere';
@Injectable({ providedIn: 'root' })
export class WorldState {
  readonly light = signal(atmosphereAt(localHour()));
}
