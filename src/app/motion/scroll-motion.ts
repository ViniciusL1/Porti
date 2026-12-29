import { smooth } from './liquid';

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
