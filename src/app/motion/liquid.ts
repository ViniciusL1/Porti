export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export function smooth(p: number, start: number, end: number) {
  const t = clamp((p - start) / (end - start));
  return t * t * (3 - 2 * t);
}
export interface StageGeometry {
  width: number;
  height: number;
  targetX: number;
  targetY: number;
}
export const fallStart = 0.37;
export const cameraTravel = (height: number) => height * 0.72;
export const impactProgress = 0.72;

// Depois do impacto, a onda e o perfil avançam com a rolagem nativa.
export function journeyProgress(offset: number, impact: number, end: number) {
  if (impact <= 0 || end <= impact) return 0;
  if (offset <= impact) return impactProgress * clamp(offset / impact);
  return impactProgress + (1 - impactProgress) * clamp((offset - impact) / (end - impact));
}

// Ao voltar de um salto grande, percorra a queda ao contrário sem interpolar o About.
export function returnProgress(previous: number, target: number, elapsed: number) {
  if (target >= impactProgress || target >= previous) return target;
  // Mesmo após um quadro lento, não atravesse a queda inteira de uma vez.
  const step = Math.min(0.075, Math.max(0.035, elapsed / 205));
  return Math.max(target, Math.min(previous, impactProgress) - step);
}

export function dropPose(p: number, { width, height, targetX, targetY }: StageGeometry) {
  const sourceY = height * 0.46;
  // A câmera acompanha o miolo da queda e freia antes do contato.
  const u = clamp((p - fallStart) / (impactProgress - fallStart));
  const cameraY = cameraTravel(height) * smooth(u, 0, 1);
  const distance = u * (0.18 + 0.82 * u * u);
  const hit = smooth(p, impactProgress, 0.79);
  const size = Math.min(width * 0.072, height * 0.048, 42);
  const stretch =
    1 + 0.43 * distance - 0.18 * Math.sin(smooth(p, 0.29, 0.42) * Math.PI) - 1.15 * hit;
  const x = targetX;
  const y = sourceY + (targetY - sourceY) * distance - size * stretch * distance;
  const scale = (size / 30) * smooth(p, 0.18, 0.33) * (1 - smooth(p, 0.79, 0.86));

  return { x, y, cameraY, scale, stretch, distance };
}
// A parte angular da onda é constante. Só a fase da ondulação muda por quadro.
function directions(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i * 2 * Math.PI) / count;
    return {
      x: Math.cos(angle),
      y: Math.sin(angle),
      phase: 5 * angle,
      bias: 1 + 0.017 * Math.sin(9 * angle),
    };
  });
}
const compactWave = directions(48);
const wideWave = directions(72);

export function waveRadius(expansion: number, { width, height, targetX, targetY }: StageGeometry) {
  const vertical = Math.max(targetY, height - targetY);
  return expansion * Math.hypot(Math.max(targetX, width - targetX), vertical) * 1.13;
}

export function wavePoints(expansion: number, geometry: StageGeometry) {
  const { width, targetX, targetY } = geometry;
  const radius = waveRadius(expansion, geometry);
  const samples = width <= 600 ? compactWave : wideWave;
  return samples.map(({ x, y, phase, bias }) => {
    const r = radius * (bias + 0.038 * Math.sin(phase + expansion * 4));
    return [targetX + r * x, targetY + r * y];
  });
}

// Curvas quadráticas unem os pontos médios sem quinas, inclusive no fechamento.
export function wavePath(expansion: number, geometry: StageGeometry) {
  const points = wavePoints(expansion, geometry);
  const round = (n: number) => Math.round(n * 10) / 10;
  const midpoint = (a: number[], b: number[]) =>
    round((a[0] + b[0]) / 2) + ' ' + round((a[1] + b[1]) / 2);
  let path = 'M' + midpoint(points[points.length - 1], points[0]) + ' Q';
  for (let i = 0; i < points.length; i++) {
    const point = points[i];
    path +=
      round(point[0]) +
      ' ' +
      round(point[1]) +
      ' ' +
      midpoint(point, points[(i + 1) % points.length]) +
      ' ';
  }
  return path + 'Z';
}
