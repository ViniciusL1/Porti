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
export function wavePoints(expansion: number, { width, targetX, targetY }: StageGeometry) {
  const radius = expansion * Math.hypot(Math.max(targetX, width - targetX), targetY) * 1.13;
  const points = Array.from({ length: 96 }, (_, i) => {
    const angle = (i * Math.PI) / 48;
    const r =
      radius * (1 + 0.038 * Math.sin(5 * angle + expansion * 4) + 0.017 * Math.sin(9 * angle));
    return [targetX + r * Math.cos(angle), targetY + r * Math.sin(angle)];
  });

  return points;
}
