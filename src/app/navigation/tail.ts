import { animate } from 'animejs';
export class Tail {
  private running?: ReturnType<typeof animate>;
  private length = 0;
  private bend = 0;
  stop() {
    this.running?.cancel();
    this.running = undefined;
  }
  update(path: SVGPathElement, active: boolean, instant: boolean) {
    this.stop();
    const start = this.length,
      initialBend = this.bend;
    const draw = (t: number) => {
      this.length = start + ((active ? 1 : 0) - start) * (1 - (1 - t) ** 3);
      this.bend = initialBend * (1 - t) + (active ? 1 : -0.5) * Math.sin(t * Math.PI * 3) * (1 - t);
      const b = this.bend;
      path.setAttribute(
        'd',
        `M3 10C24 ${1 + 4 * b} 47 ${16 - 6 * b} 74 10 Q94 ${5 - 9 * b} 96 ${9 + 4 * b} Q97 ${12 + 5 * b} 91 ${12 + 6 * b}`,
      );
      path.style.strokeDashoffset = String(1 - this.length);
    };
    if (instant) {
      draw(1);
      return;
    }
    const cursor = { progress: 0 };
    this.running = animate(cursor, {
      progress: 1,
      duration: active ? 610 : 260,
      ease: 'linear',
      onUpdate: () => draw(cursor.progress),
      onComplete: () => draw(1),
    });
  }
}
