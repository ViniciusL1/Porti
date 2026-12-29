import { dress } from './scenery';
import { Sections } from '../../navigation/sections';
import { clamp, smooth as segment } from '../../motion/liquid';
import { WorldState } from '../../core/environment/world-state';
export function destination(root: HTMLElement, section: HTMLElement) {
  const camera = root.querySelector<HTMLElement>('.camera')!;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches)
    return section.getBoundingClientRect().top + scrollY;
  const range = root.offsetHeight - camera.offsetHeight;
  return (
    root.getBoundingClientRect().top +
    scrollY +
    Math.max(0, camera.offsetHeight - innerHeight) +
    range * (section.matches('.approach') ? 0.35 : 1)
  );
}

export function connect(
  root: HTMLElement,
  state: WorldState,
  signal: AbortSignal,
  sections: Sections,
) {
  const q = (s: string) => root.querySelector<HTMLElement>(s)!;
  const room = q('.room'),
    gate = q('.passage'),
    veil = q('.water-veil'),
    stone = q('.stone'),
    lake = q('.lake'),
    exit = q('.exit'),
    invite = q('.invite');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  function sync() {
    const aspect = (1.6 * lake.offsetHeight) / lake.offsetWidth;
    const { palette, night, x, y } = state.light();
    for (const [key, value] of palette) root.style.setProperty('--' + key, value);
    root.style.setProperty('--night', String(night));
    const compact = matchMedia('(max-width:760px) and (orientation:portrait)').matches;
    function place(selector: string, x: number, y: number, scale: number, rotation = 0) {
      q(selector).setAttribute(
        'transform',
        `translate(${x} ${y}) scale(${aspect * scale} ${scale}) rotate(${rotation})`,
      );
    }
    place(
      '#satellite',
      compact ? 1190 : 966 + (x - 1050) * 0.41,
      compact ? 75 + y * 0.08 : 96 + y * 0.55,
      compact ? 0.63 : 1,
    );
    place('#nap', compact ? 1190 : 1206, 744, compact ? 0.6 : 1, -5);
    place('#camp', compact ? 927 : 996, 753, compact ? 0.78 : 1);
  }
  sync();
  const approach = q('.approach'),
    ascent = q('.ascent');
  const camera = q('.camera');
  const jamb = q('.jamb');
  let frame = 0;
  let lastProgress = -1;
  let prepared = false;
  let wakeAt = -Infinity;
  function paint() {
    frame = 0;
    if (window.scrollY < wakeAt) return;
    const box = root.getBoundingClientRect();
    const width = camera.clientWidth;
    const height = camera.offsetHeight;
    const p =
      reduce.matches || box.height <= height
        ? 1
        : clamp((Math.min(0, innerHeight - height) - box.top) / (box.height - height));

    const a = reduce.matches ? 1 : segment(p, 0, 0.29);
    const turn = reduce.matches ? 0 : segment(p, 0.4, 0.66);
    const b = reduce.matches ? 1 : segment(p, 0.69, 0.97);
    const roomReady = a >= 0.85 && turn <= 0.05;
    const contactReady = b >= 0.9;
    const visibleSection = reduce.matches
      ? ascent.getBoundingClientRect().top < innerHeight * 0.5
        ? 'contact'
        : box.top < innerHeight * 0.5
          ? 'projects'
          : null
      : contactReady
        ? 'contact'
        : a >= 0.85
          ? 'projects'
          : null;
    sections.farSide.set(visibleSection);
    sections.inTransit.set(!reduce.matches && !roomReady && !contactReady && box.top <= 0);
    // A mesma medição cobre a aproximação por scroll e os saltos pelo menu.
    if (!prepared && box.top <= innerHeight * 2) {
      dress(root);
      prepared = true;
    }

    approach.classList.toggle(
      'quiet',
      box.top > innerHeight || turn === 1 || (reduce.matches && box.top < -height),
    );
    ascent.classList.toggle('quiet', reduce.matches ? box.top + height > innerHeight : turn === 0);
    // Fora da área de aproximação, a Home não precisa medir o escritório a cada quadro.
    wakeAt = box.top > innerHeight * 2 ? window.scrollY + box.top - innerHeight * 2 : -Infinity;
    if (p === lastProgress) return;
    lastProgress = p;
    // Two walls meet at a shared edge. Their angle follows the camera's field of view.
    const depth = width * 1.15;
    const angle = 2 * Math.atan(1 / 2.3);
    const zoom = 1 + 0.095 * Math.sin(Math.PI * turn) ** 2;

    function face(element: HTMLElement, rotation: number) {
      element.style.transform =
        rotation === 0
          ? 'none'
          : `perspective(${depth}px) translateZ(${depth}px) rotateY(${rotation}rad) translateZ(-${depth}px) scaleY(${zoom})`;
    }
    face(approach, turn * angle);
    face(ascent, reduce.matches ? 0 : (turn - 1) * angle);
    approach.style.visibility = turn === 1 ? 'hidden' : '';
    ascent.style.visibility = !reduce.matches && turn === 0 ? 'hidden' : '';
    jamb.style.opacity = String(Math.min(segment(turn, 0, 0.1), 1 - segment(turn, 0.9, 1)));
    veil.style.opacity = String(1 - segment(a, 0, 0.55));
    if (gate.hidden !== (a === 1)) gate.hidden = a === 1;
    stone.style.transform = 'scale(' + (1 + 2 * a * a) + ')';
    gate.style.opacity = String(1 - segment(a, 0.7, 1));
    if (room.inert === roomReady) room.inert = !roomReady;
    if (exit.hidden !== (b === 1)) exit.hidden = b === 1;
    exit.style.transform = 'translateY(' + (-7 + b * 127) + '%) scaleY(1.15)';
    lake.style.transform = 'translateY(' + -18 * (1 - b) + '%) scale(' + (1.32 - 0.32 * b) + ')';
    invite.style.opacity = String(clamp((b - 0.56) / 0.38));
    if (invite.inert === contactReady) invite.inert = !contactReady;
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  window.addEventListener('scroll', queue, { passive: true, signal });
  function refresh() {
    wakeAt = -Infinity;
    lastProgress = -1;
    sync();
    queue();
  }
  window.addEventListener('resize', refresh, { signal });
  reduce.addEventListener('change', refresh, { signal });
  const observer = new ResizeObserver(refresh);
  observer.observe(document.body);

  signal.addEventListener(
    'abort',
    () => {
      sections.world = undefined;
      observer.disconnect();

      cancelAnimationFrame(frame);
    },
    { once: true },
  );
  sections.world = {
    y: (section) => destination(root, section === 'projects' ? approach : ascent),
    sync: () => {
      cancelAnimationFrame(frame);
      wakeAt = -Infinity;
      lastProgress = -1;
      paint();
    },
  };
  paint();
  return sync;
}
