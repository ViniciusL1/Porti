import { computed, Injectable, signal } from '@angular/core';
export const sections = ['home', 'about', 'projects', 'contact'] as const;
export type Section = (typeof sections)[number];
export interface SceneController {
  y: (section: Section) => number;
  sync: (remeasure?: boolean) => void;
}
@Injectable({ providedIn: 'root' })
export class Sections {
  journey?: SceneController;
  world?: SceneController;
  readonly inTransit = signal(false);
  readonly insideLake = signal(false);
  readonly farSide = signal<'projects' | 'contact' | null>(null);
  readonly current = computed(() => this.farSide() ?? (this.insideLake() ? 'about' : 'home'));
  // Direct jumps bypass the wheel damping and synchronously paint both tracks.
  move(section: Section) {
    const controller = section === 'home' || section === 'about' ? this.journey : this.world;
    if (!controller) return;
    window.scrollTo({ top: controller.y(section), behavior: 'instant' });
    this.sync(false);
  }
  sync(remeasure = true) {
    this.journey?.sync(remeasure);
    this.world?.sync();
  }
}
