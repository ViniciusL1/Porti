import { Sections } from '../navigation/sections';
import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  NgZone,
} from '@angular/core';
import { createStory } from '../features/about/trails';
import {
  cameraTravel,
  clamp,
  dropPose,
  impactProgress,
  smooth,
  wavePoints,
  StageGeometry,
} from './liquid';

@Directive({ selector: '[appJourney]' })
export class JourneyDirective {
  constructor() {
    const root = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    const zone = inject(NgZone);
    const sections = inject(Sections);
    afterNextRender(() =>
      zone.runOutsideAngular(() =>
        destroy.onDestroy(connectJourney(root, sections)),
      ),
    );
  }
}
function connectJourney(root: HTMLElement, sections: Sections) {
  const controller = new AbortController();
  const signal = controller.signal;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = root.querySelector<HTMLElement>('#stage')!;
  const world = root.querySelector<HTMLElement>('#world')!;
  const landing = root.querySelector<HTMLElement>('#landing')!;
  const track = root.querySelector<HTMLElement>('#track')!;
  const about = root.querySelector<HTMLElement>('#about')!;
  const cue = root.querySelector<HTMLElement>('#cue')!;
  const drop = root.querySelector<SVGGElement>('#drop')!;
  const wave = root.querySelector<SVGPathElement>('#wave')!;
  const blob = root.querySelector<SVGPathElement>('#blob')!;
  const pieces = root.querySelectorAll<HTMLElement>(
    '#hero span,#hero b,#hero p',
  );
  const story = createStory(about);
  let range = 0;
  let aboutEnd = 0;
  let geometry: StageGeometry;
  let letters: { el: HTMLElement; dx: number; dy: number }[] = [];
  function measure() {
    const width = stage.clientWidth,
      height = stage.clientHeight;
    range = track.offsetHeight - height;
    aboutEnd =
      about.offsetHeight + (reduced.matches ? track.offsetHeight : range);
    const sourceY = height * 0.46;
    geometry = { width, height, ...story.measure(width, height) };
    landing.style.left = geometry.targetX + 'px';
    landing.style.top = geometry.targetY + cameraTravel(height) + 'px';
    pieces.forEach((el) => (el.style.transform = ''));
    // As letras estão no cenário, que pode já ter subido durante um resize.
    const box = world.getBoundingClientRect();
    letters = Array.from(pieces, (el) => {
      const r = el.getBoundingClientRect();
      return {
        el,
        dx: width / 2 - (r.left - box.left + r.width / 2),
        dy: sourceY - (r.top - box.top + r.height / 2),
      };
    });
    render(true);
  }

  let previous = -1;
  let lastTime = 0;
  let frame = 0;
  function render(force = false) {
    const { height } = geometry;
    const offset = -track.getBoundingClientRect().top;
    const target =
      !reduced.matches && range
        ? offset >= range - 0.5
          ? 1
          : clamp(offset / range)
        : 0;
    const staticView = reduced.matches;
    // Amortece os passos da roda sem interceptar a rolagem nativa.
    // Uma nova posição de scroll substitui imediatamente o destino anterior.
    const now = performance.now();
    const elapsed = lastTime ? now - lastTime : 16;
    const pending = previous - target;
    const easing =
      !force &&
      !staticView &&
      offset >= 0 &&
      offset <= range &&
      Math.abs(pending) * range > 0.25;
    const p = easing ? target + pending * Math.exp(-elapsed / 48) : target;
    lastTime = easing ? now : 0;
    if (easing) schedule();
    const away = staticView ? offset >= height : p === 1;
    stage.classList.toggle('away', away);
    sections.insideLake.set(staticView ? offset >= height * 0.55 : p >= 0.86);
    const inAbout =
      offset < aboutEnd && (staticView ? offset > 0 : p > impactProgress);
    about.classList.toggle('onscreen', inAbout);
    if (!force && !inAbout && previous === p) return;
    if (
      force ||
      staticView ||
      p >= impactProgress ||
      previous >= impactProgress
    )
      story.render(p, offset - range, staticView);
    if (!force && previous === p) return;
    const previousLettersVisible = previous < 0.36;
    previous = p;
    about.style.visibility =
      staticView || p > impactProgress ? 'visible' : 'hidden';
    about.inert = !staticView && p < 1;
    about.style.transform =
      staticView || p === 1 ? '' : 'translateY(' + (offset - range) + 'px)';
    cue.style.opacity = String(1 - smooth(p, 0, 0.1));
    if (force || p < 0.36 || previousLettersVisible)
      letters.forEach(({ el, dx, dy }, i) => {
        const t = smooth(p, (i % 4) * 0.012, 0.315 + (i % 4) * 0.012);
        el.style.transform =
          'translate(' +
          dx * t +
          'px,' +
          (dy * t - Math.sin(t * Math.PI) * height * 0.045) +
          'px) rotate(' +
          (i < 8 ? ((i % 3) - 1) * 2 * (1 - t) : 0) +
          'deg) scale(' +
          (1 - t) +
          ')';
      });

    const { x, y, cameraY, scale, stretch, distance } = dropPose(p, geometry);
    world.style.transform = cameraY ? `translate3d(0, ${-cameraY}px, 0)` : '';
    world.style.setProperty('--shore', String(smooth(p, 0.37, 0.46)));
    landing.style.opacity = String(1 - smooth(p, impactProgress, 0.76));
    drop.setAttribute(
      'transform',
      `translate(${x} ${y}) scale(${scale / stretch} ${scale * stretch})`,
    );
    drop.setAttribute('fill', 'var(--title)');
    const tip = 30 + distance * 14;
    const shoulder = 17 - distance * 13;
    blob.setAttribute(
      'd',
      `M0 -${tip} C${shoulder} -30 30 -17 30 0 C30 16.57 16.57 30 0 30 C-16.57 30 -30 16.57 -30 0 C-30 -17 -${shoulder} -30 0 -${tip}Z`,
    );
    const expansion = smooth(p, impactProgress, 1);
    wave.style.visibility =
      expansion > 0 && expansion < 1 ? 'visible' : 'hidden';
    if (expansion === 0 || expansion === 1) {
      about.style.clipPath = 'none';
      return;
    }

    const points = wavePoints(expansion, geometry);
    wave.setAttribute('d', 'M' + points.join(' L') + 'Z');
    about.style.clipPath =
      'polygon(' + points.map(([x, y]) => x + 'px ' + y + 'px').join(',') + ')';
  }

  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        render();
      });
  }
  window.addEventListener('scroll', schedule, { passive: true, signal });
  reduced.addEventListener('change', measure, { signal });
  document.fonts.addEventListener('loadingdone', measure, { signal });
  const observer = new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(about);
  measure();
  sections.journey = {
    y: (section) =>
      section === 'home'
        ? 0
        : track.getBoundingClientRect().top +
          scrollY +
          (reduced.matches ? track.offsetHeight : range),
    sync: measure,
  };
  return () => {
    sections.journey = undefined;
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
