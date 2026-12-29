import { animate } from 'animejs';
type Phase = 'idle' | 'entering' | 'covered' | 'navigating' | 'exiting';
export class CatWipe {
  phase: Phase = 'idle';
  private tween?: ReturnType<typeof animate>;
  private frame = 0;
  private lock?: AbortController;
  private finish?: () => void;
  private generation = 0;
  get busy() {
    return this.phase !== 'idle';
  }
  cancel() {
    this.generation++;
    this.tween?.cancel();
    cancelAnimationFrame(this.frame);
    this.lock?.abort();
    this.finish?.();
    this.finish = undefined;
    this.phase = 'idle';
  }
  run(layer: HTMLDivElement, move: () => void, done: () => void, returningHome = false) {
    if (this.busy) return;
    const generation = ++this.generation;
    const quickReturn = returningHome && matchMedia('(pointer: coarse)').matches;
    const enter = quickReturn ? 340 : 610;
    const exit = quickReturn ? 300 : 540;
    const cat = layer.querySelector<SVGSVGElement>('.portrait')!;
    const main = document.querySelector('main')!;
    const lock = (this.lock = new AbortController());
    this.phase = 'entering';
    this.finish = () => {
      layer.style.display = 'none';
      main.inert = false;
      done();
    };
    const prevent = (event: Event) => event.preventDefault();
    window.addEventListener('wheel', prevent, { passive: false, signal: lock.signal });
    window.addEventListener('touchmove', prevent, { passive: false, signal: lock.signal });
    window.addEventListener(
      'keydown',
      (e) => {
        if (
          ['Tab', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowDown', 'ArrowUp', ' '].includes(e.key)
        )
          e.preventDefault();
      },
      { signal: lock.signal },
    );
    main.inert = true;
    layer.style.display = 'block';
    // Keep the backdrop opaque through the blink and the camera update.
    function pose(t: number) {
      const fade = (start: number, end: number) => {
        const p = Math.max(0, Math.min(1, (t - start) / (end - start)));
        return p * p * (3 - 2 * p);
      };
      layer.style.opacity = String(fade(0, 0.48) - fade(1.48, 2));
      cat.style.opacity = String(fade(0.43, 0.78) - fade(1.26, 1.5));
      const blink = fade(0.83, 0.98) - fade(1.03, 1.21);
      cat.style.setProperty('--vih-eyes', String(1 - 0.94 * blink));
    }
    pose(0);
    const leg = (from: number, to: number, complete: () => void) => {
      const cursor = { t: from };
      this.tween = animate(cursor, {
        t: to,
        duration: from ? exit : enter,
        ease: 'linear',
        onUpdate: () => pose(cursor.t),
        onComplete: () => {
          if (generation !== this.generation) return;
          pose(to);
          try {
            complete();
          } catch (error) {
            this.cancel();
            throw error;
          }
        },
      });
    };
    leg(0, 1, () => {
      this.phase = 'covered';
      this.frame = requestAnimationFrame(() => {
        try {
          this.phase = 'navigating';
          move();
          this.frame = requestAnimationFrame(() => {
            this.phase = 'exiting';
            leg(1, 2, () => this.cancel());
          });
        } catch (error) {
          this.cancel();
          throw error;
        }
      });
    });
  }
}
