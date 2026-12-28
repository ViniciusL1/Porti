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
export function dress(root: HTMLElement) {
  const q = (s: string) => root.querySelector(s)!;
  const rand = seededRandom(138);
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
  for (const [id, n] of [
    ['#specks', 103],
    ['#motes', 32],
    ['#sparks', 12],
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
  // Amostre as curvas fora do DOM para evitar recalcular o SVG a cada árvore.
  const near = document.createDocumentFragment();
  const far = document.createDocumentFragment();
  for (const [group, source, size] of [
    [far, q('#farcrest'), 0.16],
    [near, q('#headland'), 0.3],
  ] as const) {
    const d = source.cloneNode(false) as SVGPathElement;
    const len = d.getTotalLength();
    for (let i = 0; i < 310 && i * 5 <= len; i++) {
      if (Math.sin(i * 0.1) < -0.67) continue;
      const p = d.getPointAtLength(i * 5);
      if (p.y > 523 || (p.x < 830 && p.x > 730)) continue;
      const scale = size * (0.32 + rand());
      add(group, 'use', {
        href: '#fir',
        transform:
          'translate(' + p.x + ' ' + (p.y + 6) + ') scale(' + scale + ')',
      });
    }
  }
  for (const [x, y, s] of [
    [1122, 446, 1.11],
    [1150, 431, 0.78],
    [1175, 420, 0.59],
  ])
    add(near, 'use', {
      href: '#fir',
      transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')',
    });
  q('#farwood').append(far);
  q('#nearwood').append(near);
  scatter('#reflections', 120, (g, i) => {
    const t = rand(),
      x = i < 44 ? 975 + (rand() - 0.5) * (55 + 240 * t) : rand() * 1440;
    add(g, 'path', {
      d: 'M' + x + ' ' + (538 + 145 * t) + 'h' + (rand() * 66 + 3),
      stroke: i < 44 ? '#ffe6a2' : 'var(--cloud)',
      'stroke-width': rand() * 3 + 0.4,
      opacity: rand() * 0.68,
      class: 'glint',
      style: 'animation-delay:-' + rand() * 7 + 's',
    });
  });
  scatter('#sedges', 85, (g, i) => {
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
