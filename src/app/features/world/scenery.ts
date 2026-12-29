import { seededRandom } from '../../shared/seeded-random';
const ns = 'http://www.w3.org/2000/svg';

function add(
  parent: ParentNode,
  tag: string,
  attrs: Record<string, string | number>,
) {
  const node = document.createElementNS(ns, tag);
  for (const [key, value] of Object.entries(attrs))
    node.setAttribute(key, String(value));
  parent.append(node);
  return node;
}
// O cenário é construído uma única vez e permanece no DOM nas visitas seguintes.
export function* dress(root: HTMLElement): Generator<void> {
  const q = (s: string) => root.querySelector(s)!;
  const rand = seededRandom(138);
  const compact = matchMedia('(pointer: coarse)').matches;
  function scatter(
    selector: string,
    count: number,
    draw: (g: ParentNode, i: number) => void,
  ) {
    const group = document.createDocumentFragment();
    for (let i = 0; i < count; i++) draw(group, i);
    q(selector).append(group);
  }
  scatter('#keys', 42, (g, i) =>
    add(g, 'rect', {
      x: 259 + (i % 14) * 27 - Math.floor(i / 14) * 11,
      y: 756 + Math.floor(i / 14) * 12,
      width: 22,
      height: 7,
      rx: 2,
      fill: i === 41 ? '#ffbd72' : '#756070',
    }),
  );
  yield;
  for (const [id, n] of [
    ['#specks', compact ? 48 : 103],
    ['#motes', 32],
    ['#sparks', compact ? 4 : 12],
  ] as const)
    scatter(id, n, (g, i) => {
      const fire = id === '#sparks';
      add(g, 'circle', {
        cx: fire ? rand() * 90 - 45 : rand() * 1440,
        cy: fire ? -60 - rand() * 92 : rand() * 760,
        r: 1 + rand() * 1.9,
        fill: '#ffe5a5',
        class: fire ? 'ash' : 'dust',
        style:
          'animation-delay:-' +
          rand() * 7 +
          's;animation-duration:' +
          (fire ? 1.6 + rand() * 2 : 4 + rand() * 7) +
          's',
      });
    });
  yield;
  // Uma silhueta por encosta, sem uma árvore de instâncias SVG para cada pinheiro.
  const fir = Array.from((q('#fir') as SVGPolygonElement).points);
  for (const [group, source, size] of [
    ['#farwood', q('#farcrest'), 0.16],
    ['#nearwood', q('#headland'), 0.3],
  ] as const) {
    const d = source.cloneNode(false) as SVGPathElement;
    const len = d.getTotalLength();
    let forest = '';
    let start = d.getPointAtLength(0);
    // Interpole seis árvores por trecho em vez de percorrer a curva para cada uma.
    for (let distance = 0; distance < Math.min(1550, len); distance += 30) {
      const span = Math.min(30, len - distance);
      const end = d.getPointAtLength(distance + span);
      for (let step = 0; step < span && distance + step < 1550; step += 5) {
        if (Math.sin((distance + step) / 50) < -0.67) continue;
        const x = start.x + (end.x - start.x) * (step / span);
        const y = start.y + (end.y - start.y) * (step / span);
        if (y > 523 || (x < 830 && x > 730)) continue;
        const scale = size * (0.32 + rand());
        forest += 'M';
        for (const point of fir) {
          forest += (x + point.x * scale).toFixed(1) + ' ' + (y + 6 + point.y * scale).toFixed(1) + ' ';
        }
        forest += 'Z';
      }
      start = end;
      if (distance % 240 === 210) yield;
    }
    add(q(group), 'path', { d: forest });
    yield;
  }
  const near = document.createDocumentFragment();
  for (const [x, y, s] of [
    [1122, 446, 1.11],
    [1150, 431, 0.78],
    [1175, 420, 0.59],
  ])
    add(near, 'use', {
      href: '#fir',
      transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')',
    });
  q('#nearwood').append(near);
  // Cada faixa compartilha uma animação, mantendo fases distintas na água.
  const bands = new Map<number, SVGElement>();
  scatter('#reflections', compact ? 54 : 120, (g, i) => {
    const t = rand();
    const lit = i < (compact ? 20 : 44);
    const x = lit ? 975 + (rand() - 0.5) * (55 + 240 * t) : rand() * 1440;
    const width = rand() * 66 + 3;
    const thickness = rand() * 3 + 0.4;
    const opacity = rand() * 0.68;
    const phase = Math.floor(rand() * (compact ? 3 : 8));
    let band = bands.get(phase);
    if (!band) {
      band = add(g, 'g', { class: 'glint', style: 'animation-delay:-' + phase + 's' });
      bands.set(phase, band);
    }
    add(band, 'path', {
      d: 'M' + x + ' ' + (538 + 145 * t) + 'h' + width,
      stroke: lit ? '#ffe6a2' : 'var(--cloud)',
      'stroke-width': thickness,
      opacity,
    });
  });
  yield;
  scatter('#sedges', compact ? 44 : 85, (g, i) => {
    const x = rand() * 1440;
    if (x > 744 && x < 1280) return;
    add(g, 'use', {
      href: '#rush',
      class: 'swaying',
      transform:
        'translate(' +
        x +
        ' ' +
        (915 - Math.pow(Math.abs(x - 720) / 720, 3) * 153) +
        ') scale(' +
        (0.25 + rand() * 0.96) +
        ')',
      style: 'animation-delay:-' + rand() * 7 + 's',
    });
  });
}
