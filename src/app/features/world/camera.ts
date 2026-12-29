import { dress } from './scenery';
import { Sections } from '../../navigation/sections';
import { clamp, smooth as segment } from '../../motion/liquid';
import { WorldState } from '../../core/environment/world-state';
// O menu e a rolagem compartilham a mesma parada no escritório.
const deskStop = 0.43;

export function destination(root: HTMLElement, section: HTMLElement) {
  const camera = root.querySelector<HTMLElement>('.camera')!;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches)
    return section.getBoundingClientRect().top + scrollY;
  const range = root.offsetHeight - camera.offsetHeight;
  return (
    root.getBoundingClientRect().top +
    scrollY +
    Math.max(0, camera.offsetHeight - innerHeight) +
    range * (section.matches('.approach') ? deskStop : 1)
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
  let lastTurn = -1;
  let lastEntry = -1;
  let lastClimb = -1;
  const scenery = dress(root);
  let prepared = false;
  let idle = 0;
  function prepare(deadline?: IdleDeadline) {
    if (prepared || signal.aborted) return;
    // Sem prazo, finalize o cenário para um salto direto pelo menu.
    const startTime = performance.now();
    do {
      if (scenery.next().done) {
        prepared = true;
        return;
      }
    } while (!deadline || (deadline.timeRemaining() > 4 && performance.now() - startTime < 3));
    idle = requestIdleCallback(prepare);
  }

  // Só prepare as ilustrações distantes depois da primeira descida.
  const canPrepare = 'requestIdleCallback' in window;
  if (canPrepare) {
    signal.addEventListener('abort', () => cancelIdleCallback(idle), { once: true });
  }
  let near = false;
  let wakeAt = -Infinity;
  let scrollPosition = window.scrollY;
  let start = 0;
  let span = 0;
  let height = 0;
  function paint() {
    frame = 0;
    if (scrollPosition < wakeAt) return;
    // O cenário tem dimensões fixas entre redimensionamentos.
    if (lastProgress < 0) {
      const box = root.getBoundingClientRect();
      start = box.top + scrollPosition;
      span = box.height;
      height = camera.offsetHeight;
    }
    const top = start - scrollPosition;
    const p =
      reduce.matches || span <= height
        ? 1
        : clamp((Math.min(0, innerHeight - height) - top) / (span - height));

    const a = reduce.matches ? 1 : segment(p, 0, 0.36);
    const turn = reduce.matches ? 0 : segment(p, 0.46, 0.71);
    const b = reduce.matches ? 1 : segment(p, 0.71, 0.98);
    const roomReady = a >= 0.85 && turn <= 0.05;
    const contactReady = b >= 0.9;
    const visibleSection = reduce.matches
      ? ascent.getBoundingClientRect().top < innerHeight * 0.5
        ? 'contact'
        : top < innerHeight * 0.5
          ? 'projects'
          : null
      : contactReady
        ? 'contact'
        : a >= 0.85
          ? 'projects'
          : null;
    sections.farSide.set(visibleSection);
    sections.inTransit.set(!reduce.matches && !roomReady && !contactReady && top <= 0);
    // A mesma medição cobre a aproximação por scroll e os saltos pelo menu.
    if (!near && top <= innerHeight * 2) {
      near = true;
      camera.classList.add('prepared');
    }
    if (!prepared && top <= innerHeight * 1.15) {
      if (idle) cancelIdleCallback(idle);
      prepare();
    }

    camera.classList.toggle('moving', !reduce.matches && p > deskStop && p < 0.99);
    approach.classList.toggle(
      'quiet',
      top > innerHeight || turn > 0 || (reduce.matches && top < -height),
    );
    ascent.classList.toggle('quiet', reduce.matches ? top + height > innerHeight : b < 0.55);
    wakeAt = top > innerHeight * 2 ? start - innerHeight * 2 : -Infinity;
    if (p === lastProgress) return;
    const force = lastProgress < 0;
    lastProgress = p;

    // As duas paredes deslizam juntas. O batente cobre a junção durante a virada.
    if (force || turn !== lastTurn) {
      lastTurn = turn;
      const shift = -100 * turn;
      approach.style.transform = turn === 0 ? '' : `translate3d(${shift}%, 0, 0)`;
      ascent.style.transform = reduce.matches || turn === 1
        ? ''
        : `translate3d(${100 + shift}%, 0, 0)`;
      approach.style.visibility = turn === 1 ? 'hidden' : '';
      ascent.style.visibility = !reduce.matches && turn === 0 ? 'hidden' : '';
      jamb.style.opacity = String(Math.min(segment(turn, 0, 0.1), 1 - segment(turn, 0.9, 1)));
    }
    if (force || a !== lastEntry) {
      lastEntry = a;
      veil.style.opacity = String(1 - segment(a, 0, 0.55));
      if (gate.hidden !== (a === 1)) gate.hidden = a === 1;
      stone.style.transform = 'scale(' + (1 + 2 * a * a) + ')';
      gate.style.opacity = String(1 - segment(a, 0.7, 1));
    }
    if (force || b !== lastClimb) {
      lastClimb = b;
      if (exit.hidden !== (b === 1)) exit.hidden = b === 1;
      exit.style.transform = `translate3d(0, ${-7 + b * 127}%, 0) scaleY(1.15)`;
      lake.style.transform = `translate3d(0, ${10 * (1 - b)}%, 0)`;
      invite.style.opacity = String(clamp((b - 0.56) / 0.38));
    }
    if (room.inert === roomReady) room.inert = !roomReady;
    if (invite.inert === contactReady) invite.inert = !contactReady;
  }
  function queue() {
    // Ler antes de o quadro da gota alterar estilos e invalidar o layout.
    scrollPosition = window.scrollY;
    if (canPrepare && !prepared && !idle && scrollPosition > innerHeight * 2) {
      idle = requestIdleCallback(prepare);
    }
    if (scrollPosition < wakeAt) return;
    if (!frame) frame = requestAnimationFrame(paint);
  }
  // A câmera só acompanha o scroll depois que a Home deixa a tela.
  // Observar a origem também cobre saltos diretos para o fim da página.
  const track = root.closest('main')?.querySelector('#track');
  const proximity = new IntersectionObserver((entries) => {
    const atHome = entries[entries.length - 1].isIntersecting;
    if (atHome) window.removeEventListener('scroll', queue);
    else window.addEventListener('scroll', queue, { passive: true, signal });
    queue();
  });
  if (track) proximity.observe(track);
  else window.addEventListener('scroll', queue, { passive: true, signal });
  function refresh() {
    wakeAt = -Infinity;
    lastProgress = -1;
    sync();
    queue();
  }
  // A barra do navegador altera innerHeight durante o gesto, mesmo com a cena em svh.
  // O observador abaixo mede apenas mudanças reais da cena e do documento.
  window.addEventListener('resize', queue, { signal });
  reduce.addEventListener('change', refresh, { signal });
  const observer = new ResizeObserver(refresh);
  observer.observe(document.body);
  observer.observe(camera);

  signal.addEventListener(
    'abort',
    () => {
      sections.world = undefined;
      window.removeEventListener('scroll', queue);
      observer.disconnect();
      proximity.disconnect();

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
      scrollPosition = window.scrollY;
      paint();
    },
  };
  paint();
  return sync;
}
