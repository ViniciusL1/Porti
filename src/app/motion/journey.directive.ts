import { bindScrollMotion, Letter, letterTransform } from './scroll-motion';
import { Sections } from '../navigation/sections';
import { afterNextRender, DestroyRef, Directive, ElementRef, inject, NgZone } from '@angular/core';
import { createStory } from '../features/about/trails';
import {
  cameraTravel,
  journeyProgress,
  dropPose,
  fallStart,
  impactProgress,
  smooth,
  wavePath,
  waveRadius,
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
      zone.runOutsideAngular(() => destroy.onDestroy(connectJourney(root, sections))),
    );
  }
}
function connectJourney(root: HTMLElement, sections: Sections) {
  const controller = new AbortController();
  const signal = controller.signal;
  // Celulares e tablets usam um recorte circular, mais barato que path().
  const touch = matchMedia('(pointer: coarse)');
  let resizeTimer = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = root.querySelector<HTMLElement>('#stage')!;
  const world = root.querySelector<HTMLElement>('#world')!;
  const shore = root.querySelector<HTMLElement>('#shore')!;
  const landing = root.querySelector<HTMLElement>('#landing')!;
  const track = root.querySelector<HTMLElement>('#track')!;
  const about = root.querySelector<HTMLElement>('#about')!;
  const cue = root.querySelector<HTMLElement>('#cue')!;
  const drop = root.querySelector<SVGGElement>('#drop')!;
  const wave = root.querySelector<SVGPathElement>('#wave')!;
  const blob = root.querySelector<SVGPathElement>('#blob')!;
  const pieces = root.querySelectorAll<HTMLElement>('#hero span,#hero b,#hero p');
  const story = createStory(about);
  let impactOffset = 0;
  let range = 0;
  let aboutEnd = 0;
  let trackTop = 0;
  let geometry: StageGeometry;
  let letters: Letter[] = [];
  let motion: Animation[] = [];
  function measure() {
    window.clearTimeout(resizeTimer);
    resizeTimer = 0;
    motion.forEach((animation) => animation.cancel());
    motion = [];
    world.style.transform = '';
    pieces.forEach((el) => (el.style.transform = ''));
    const width = stage.clientWidth,
      height = stage.clientHeight;
    trackTop = track.getBoundingClientRect().top + window.scrollY;
    impactOffset = track.offsetHeight - height;
    const reveal = height * (width <= 820 ? 0.18 : 0.1);
    range = Math.floor(impactOffset + reveal);
    aboutEnd = about.offsetHeight + (reduced.matches ? track.offsetHeight : impactOffset);
    const sourceY = height * 0.46;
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
    geometry = { width, height, ...story.measure(width, height) };
    landing.style.left = geometry.targetX + 'px';
    landing.style.top = geometry.targetY + cameraTravel(height) + 'px';
    if (touch.matches && !reduced.matches) {
      motion = bindScrollMotion(letters, world, height, trackTop, impactOffset);
    }
    render(true);
  }

  let previous = -1;
  let lastTime = 0;
  let frame = 0;
  let settleTimer = 0;
  let shoreOpacity = -1;
  let shapeDistance = -1;
  function settle() {
    settleTimer = 0;
    const offset = window.scrollY - trackTop;
    if (previous === 1 && about.inert) about.inert = false;
    stage.classList.toggle('away', previous === 1);
    stage.classList.remove('travelling');
    about.classList.toggle('onscreen', previous > impactProgress && offset < aboutEnd);
  }

  function render(force = false) {
    const { height } = geometry;
    const offset = window.scrollY - trackTop;
    const target = reduced.matches ? 0 : journeyProgress(offset, impactOffset, range);
    const staticView = reduced.matches;
    // Amortece os passos da roda sem interceptar a rolagem nativa.
    // Uma nova posição de scroll substitui imediatamente o destino anterior.
    const now = performance.now();
    const elapsed = lastTime ? now - lastTime : 16;
    const pending = previous - target;
    const easing =
      !force && !staticView && !touch.matches && offset >= 0 &&
      target < impactProgress && previous < impactProgress && Math.abs(pending) * range > 0.25;
    const p = easing ? target + pending * Math.exp(-elapsed / 48) : target;
    lastTime = easing ? now : 0;
    if (easing) schedule();
    // Não reative dezenas de animações a cada inversão nos limites da queda.
    // A posição da gota continua acompanhando o scroll sem esperar pelo timer.
    if (force || staticView || p !== previous) {
      window.clearTimeout(settleTimer);
      settleTimer = 0;
      const moving = !force && !staticView;
      if (!moving) stage.classList.toggle('away', staticView ? offset >= height : p === 1);
      stage.classList.toggle('travelling', moving);
      if (moving && !easing) {
        // Passos lentos de toque não devem reiniciar o cenário entre dois eventos.
        // Nas extremidades, mantenha a resposta imediata da Home e dos links.
        const delay = touch.matches && p > 0 && p < 1 ? 480 : 160;
        settleTimer = window.setTimeout(settle, delay);
      }
    }
    sections.insideLake.set(staticView ? offset >= height * 0.55 : p >= 0.86);
    const inAbout = offset < aboutEnd && (staticView ? offset > 0 : p > impactProgress);
    about.classList.toggle('onscreen', inAbout && !stage.classList.contains('travelling'));
    if (!force && !inAbout && previous === p) return;
    if (force || staticView || p >= impactProgress || previous >= impactProgress)
      story.render(p, offset - range, staticView);
    if (!force && previous === p) return;
    const before = previous;
    previous = p;
    if (force || p > impactProgress || before > impactProgress) {
      // No toque, feche o recorte sem invalidar a visibilidade herdada por todo o About.
      const visible = staticView || touch.matches || p > impactProgress;
      about.style.visibility = visible ? 'visible' : 'hidden';
      // No toque, libere o perfil ao estabilizar a onda. O menu sempre sincroniza de imediato.
      const locked = !staticView && (p < 1 || (touch.matches && !force && about.inert));
      if (about.inert !== locked) about.inert = locked;
    }
    if (force || p < 0.1 || before < 0.1) cue.style.opacity = String(1 - smooth(p, 0, 0.1));
    if (!motion.length && (force || p < 0.36 || before < 0.36)) {
      letters.forEach((letter, i) => {
        letter.el.style.transform = letterTransform(letter, i, height, p);
      });
    }

    const { x, y, cameraY, scale, stretch, distance } = dropPose(p, geometry);
    if (!motion.length) world.style.transform = cameraY ? `translate3d(0, ${-cameraY}px, 0)` : '';
    const nextOpacity = smooth(p, fallStart, 0.46);
    if (nextOpacity !== shoreOpacity) {
      shoreOpacity = nextOpacity;
      shore.style.opacity = String(shoreOpacity);
    }
    landing.style.opacity = String(1 - smooth(p, impactProgress, 0.76));
    drop.setAttribute(
      'transform',
      `translate(${x} ${y}) scale(${scale / stretch} ${scale * stretch})`,
    );

    if (distance !== shapeDistance) {
      shapeDistance = distance;
      const tip = 30 + distance * 14;
      const shoulder = 17 - distance * 13;
      blob.setAttribute(
        'd',
        `M0 -${tip} C${shoulder} -30 30 -17 30 0 C30 16.57 16.57 30 0 30 C-16.57 30 -30 16.57 -30 0 C-30 -17 -${shoulder} -30 0 -${tip}Z`,
      );
    }
    if (!force && p <= impactProgress && before <= impactProgress) return;
    const expansion = smooth(p, impactProgress, 1);
    // O recorte precisa cobrir também a faixa que entra pela base da tela.
    const waveGeometry = { ...geometry, height: height + range - impactOffset };
    wave.style.visibility = expansion > 0 && expansion < 1 ? 'visible' : 'hidden';
    if (expansion === 0 || expansion === 1) {
      about.style.clipPath = !staticView && touch.matches && expansion === 0 ? 'circle(0px)' : 'none';
      return;
    }

    if (touch.matches) {
      const r = Math.round(waveRadius(expansion, waveGeometry));
      const { targetX: cx, targetY: cy } = geometry;
      wave.setAttribute('d', `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`);
      about.style.clipPath = `circle(${r}px at ${cx}px ${cy}px)`;
      return;
    }

    const path = wavePath(expansion, waveGeometry);
    wave.setAttribute('d', path);
    about.style.clipPath = 'path("' + path + '")';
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
  touch.addEventListener('change', measure, { signal });
  // Uma fonte já disponível foi considerada na medição inicial.
  if (!document.fonts.check('900 1em Fraunces') || !document.fonts.check('400 1em "DM Sans"')) {
    document.fonts.ready.then(() => {
      if (!signal.aborted) measure();
    });
  }
  // A barra do navegador móvel redimensiona durante o scroll: meça só quando estabilizar.
  const sizes = new Map<Element, string>();
  const observer = new ResizeObserver((entries) => {
    let changed = false;
    for (const { target, contentRect } of entries) {
      const size = contentRect.width + 'x' + contentRect.height;
      if (sizes.has(target) && sizes.get(target) !== size) changed = true;
      sizes.set(target, size);
    }
    if (!changed) return;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(measure, 160);
  });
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
    sync: (remeasure = true) => {
      if (remeasure || resizeTimer) measure();
      else render(true);
    },
  };
  return () => {
    motion.forEach((animation) => animation.cancel());
    sections.journey = undefined;
    window.clearTimeout(settleTimer);
    window.clearTimeout(resizeTimer);
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
