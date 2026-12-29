import { cameraTravel, fallStart, impactProgress, smooth } from './liquid';

export interface Letter {
  el: HTMLElement;
  dx: number;
  dy: number;
}

export function letterTransform({ dx, dy }: Letter, i: number, height: number, p: number) {
  const t = smooth(p, (i % 4) * 0.012, 0.315 + (i % 4) * 0.012);
  const y = dy * t - Math.sin(t * Math.PI) * height * 0.045;
  const rotation = i < 8 ? ((i % 3) - 1) * 2 * (1 - t) : 0;
  return `translate(${dx * t}px, ${y}px) rotate(${rotation}deg) scale(${1 - t})`;
}

// Uma única linha do tempo para a cena. Os quadros são reutilizados nas duas
// direções e descartados quando a geometria ou a preferência de movimento muda.
export function bindScrollMotion(
  letters: Letter[],
  world: HTMLElement,
  height: number,
  top: number,
  impact: number,
): Animation[] {
  const Timeline = (window as Window & {
    ScrollTimeline?: new (options: { source: Element }) => AnimationTimeline;
  }).ScrollTimeline;
  const animations: Animation[] = [];
  if (!Timeline || !CSS.supports('animation-range', '0px 1px') || impact <= 0) return animations;

  try {
    const timeline = new Timeline({ source: document.documentElement });
    const position = (p: number) => `${top + (impact * p) / impactProgress}px`;
    function bind(el: HTMLElement, from: number, to: number, transform: (p: number) => string) {
      const frames = Array.from({ length: 25 }, (_, index) => ({
        transform: transform(from + ((to - from) * index) / 24),
      }));
      const options = {
        timeline,
        fill: 'both' as const,
        rangeStart: position(from),
        rangeEnd: position(to),
      };
      animations.push(el.animate(frames, options));
    }
    letters.forEach((letter, i) =>
      bind(letter.el, 0, 0.36, (p) => letterTransform(letter, i, height, p)),
    );
    bind(world, fallStart, impactProgress, (p) =>
      `translate3d(0, ${-cameraTravel(height) * smooth(p, fallStart, impactProgress)}px, 0)`,
    );
    return animations;
  } catch {
    // Implementações parciais continuam usando o renderizador por quadro.
    animations.forEach((animation) => animation.cancel());
    return [];
  }
}
