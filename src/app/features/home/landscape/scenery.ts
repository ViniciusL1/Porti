import { seededRandom } from '../../../shared/seeded-random';
const ridges = [
  {
    curve: 'M0 489 C220 429 290 663 574 646 S720 592 932 595 S1274 375 1440 473',
    shade: 'var(--mid)',
    size: 32,
    clusters: [
      [0.02, 0.185],
      [0.235, 0.32],
      [0.67, 0.76],
      [0.81, 0.98],
    ],
  },
  {
    curve: 'M0 552 C182 463 355 729 702 631 Q787 609 979 609 T1440 570',
    shade: 'var(--light)',
    size: 49,
    clusters: [
      [0.015, 0.08],
      [0.11, 0.22],
      [0.3, 0.36],
      [0.735, 0.79],
      [0.83, 0.97],
    ],
  },
];

export function buildScenery(portrait: boolean) {
  const random = seededRandom(91);
  const stars = Array.from({ length: 137 }, () => {
    const x = random() * 1440,
      y = random() * 510;
    if (portrait ? y > 165 && y < 385 : x > 138 && x < 848 && y > 122 && y < 478) return null;
    return {
      transform: `translate(${x} ${y}) scale(${random() * 0.74 + 0.17})`,
      delay: -random() * 9,
      duration: 3 + random() * 6,
    };
  }).filter((star) => star !== null);
  const flows = Array.from({ length: 6 }, (_, i) => ({
    duration: 4 + i * 1.55,
    delay: -random() * 6,
    lines: Array.from({ length: 34 }, () => {
      const y = random() * 216;
      return {
        d: `M${536 + random() * 329} ${623 + y}q${3 + y * 0.05} -1 ${4 + random() * y * 0.34} 0`,
        color: random() > 0.31 ? '#fff1c4' : 'var(--mid)',
        opacity: 0.09 + random() * 0.37,
        width: 0.6 + y * 0.008,
      };
    }),
  }));
  // Distribuição por distância real ao longo de cada curva de nível.
  const layers = ridges.map(({ curve, shade, size, clusters }) => {
    const contour = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    contour.setAttribute('d', curve);
    const length = contour.getTotalLength();

    const trees = [];
    for (const [start, end] of clusters) {
      for (let t = start; t < end; t += 0.004 + random() * 0.007) {
        const point = contour.getPointAtLength(length * t);
        const height =
          size *
          (0.32 + random() * 0.74) *
          (0.52 + 0.48 * Math.sin((Math.PI * (t - start)) / (end - start)));
        const width = height * (0.27 + random() * 0.24) * (portrait ? 1.7 : 1);
        const color =
          'color-mix(in srgb,var(--mid) ' +
          Math.round(42 + random() * 38) +
          '%, ' +
          (size > 30 ? 'var(--ink)' : 'var(--far)') +
          ')';
        const crown =
          random() > 0.42
            ? 'M0 -1 Q-.12 -.61 -.42 -.49 L-.23 -.52 L-.56 -.23 L-.41 -.28 L-.68 -.02 Q0 .09 .68 -.04 L.34 -.31 L.53 -.29 L.2 -.55 L.34 -.49Z'
            : 'M0 -1 C-.53 -1 -.41 -.62 -.65 -.44 S-.47 -.1 0 -.1 C.74 -.09 .8 -.48 .49 -.67 Q.47 -.98 0 -1';

        trees.push({
          transform: `translate(${point.x} ${point.y + 3}) scale(${width} ${height})`,
          color,
          d: crown + ' M-.06 0V-.4H.06V0Z',
        });
      }
    }
    return { trees, shade, ground: curve + ' V900H0Z' };
  });
  return { stars, flows, layers };
}
