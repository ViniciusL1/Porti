import { seededRandom } from '../../../shared/seeded-random';
export function startWind(group: SVGGElement, stage: HTMLElement, signal: AbortSignal) {
  const random = seededRandom(713);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ridges = stage.querySelector<SVGGElement>('#ridges')!;
  const coarse = matchMedia('(pointer: coarse)');
  const count = coarse.matches ? 24 : 44;
  const tufts = Array.from({ length: count }, (_, i) => {
    const depth = i / count;
    const x = i % 2 ? random() * 459 : 1440 - random() * 259;
    const edge = Math.min(x, 1440 - x);
    const y = 859 + depth * 61 + edge * 0.03;
    const height = (86 + random() * 122) * (1 - edge / 640);
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('fill', ['#222a44', '#303953', '#293954', '#14182a', '#20263f'][i % 5]);
    path.setAttribute('transform', 'translate(' + x + ' ' + Math.round(y) + ')');
    group.append(path);
    const stems = Array.from({ length: 11 }, () => ({
      root: Math.round(random() * 84 - 42),
      length: Math.round(height * (0.4 + 0.68 * random())),
      lean: random() * 62 - 31,
      phase: random() * 1.5,
    }));

    return { x, depth, stems, path };
  });
  let lastGust = -1;
  function bend(t: number, batch = -1) {
    const gust = Math.pow(Math.max(0, Math.sin(t * 0.35) * 0.73 + Math.sin(t * 0.17) * 0.27), 4);
    // Só propague mudanças perceptíveis para a floresta inteira.
    const gustStep = Math.round(gust * 20);
    // No toque, evita recalcular o estilo de todas as árvores.
    if (!coarse.matches && gustStep !== lastGust) {
      ridges.style.setProperty('--gust', String(gustStep / 20));
      lastGust = gustStep;
    }
    for (let i = 0; i < tufts.length; i++) {
      // Alterne pares de touceiras para manter os dois lados da cena em movimento.
      if (batch >= 0 && (i >> 1) % 2 !== batch) continue;
      const tuft = tufts[i];
      const phase = t * 1.4 - tuft.x * 0.006 + tuft.depth * 1.5;
      const push = (2 + tuft.depth * 5) * (Math.sin(phase) + gust * 2.4);
      let d = '';
      tuft.stems.forEach(({ root, length, lean, phase: delay }, index) => {
        const tip = Math.round(lean + ((push + Math.sin(phase + delay) * 3) * length) / 80);
        const mid = Math.round(tip * 0.22);
        d += `M${root} 0 q${mid} ${Math.round(-length * 0.64)} ${tip} -${length} Q${root + mid + 5} ${Math.round(-length * 0.52)} ${root + 3} 0l1 70h-4Z`;
        if (index % 6 === 0) {
          const joint = Math.round(root + tip * 0.38);
          const lift = Math.round(10 + Math.sin(phase + delay) * 3);
          d += `M${joint} ${Math.round(-length * 0.53)}q-14 -1 -19 -${lift}q13 0 19 ${lift}Z`;
        }
      });
      tuft.path.setAttribute('d', d);
    }
  }
  bend(0);
  let elapsed = 0;
  let batch = 0;

  let frame = 0,
    last = 0;
  function update(now: number) {
    if (now - last >= 50) {
      elapsed += Math.min(now - last, 100) / 1000;
      bend(elapsed, coarse.matches ? batch : -1);
      batch = 1 - batch;
      last = now;
    }
    frame = requestAnimationFrame(update);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (!document.hidden && !reduced.matches && !stage.matches('.away, .travelling'))
      frame = requestAnimationFrame(update);
  }
  const observer = new MutationObserver(sync);
  observer.observe(stage, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync, { signal });
  reduced.addEventListener('change', sync, { signal });
  signal.addEventListener(
    'abort',
    () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
    { once: true },
  );
  sync();
}
