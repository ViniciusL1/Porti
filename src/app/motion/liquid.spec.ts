import { journeyProgress, cameraTravel, fallStart, dropPose, impactProgress, wavePath, wavePoints } from './liquid';
describe('Liquid Journey', () => {
  for (const [width, height, landing] of [
    [1440, 900, 0.82],
    [390, 844, 0.65],
    [360, 640, 0.65],
  ]) {
    const targetX = width / 2,
      targetY = landing * height;
    const stage = { width, height, targetX, targetY };
    it(`alcança a bifurcação em ${width} × ${height} sem recuar durante a queda`, () => {
      let last = 0;
      const snapshot = dropPose(0.6, stage);
      for (let step = 37; step <= 72; step++) {
        const drop = dropPose(step / 100, stage);
        expect(drop.x).toBe(width / 2);
        const bottom = drop.y + 30 * drop.scale * drop.stretch;
        expect(bottom).toBeGreaterThan(last);
        last = bottom;
      }
      expect(dropPose(impactProgress, stage).x).toBeCloseTo(targetX);
      expect(last).toBeCloseTo(targetY);
      expect(dropPose(0.6, stage)).toEqual(snapshot);
    });
    it('fecha a onda e reproduz o contorno na volta', () => {
      const path = wavePath(0.54, stage);
      expect(path).toMatch(/^M.+Q.+Z$/);
      expect(path).not.toContain('NaN');
      wavePath(0.95, stage);
      expect(wavePath(0.54, stage)).toBe(path);
    });
    it('acompanha a gota sem deslocar a Home durante a convergência', () => {
      const start = dropPose(fallStart, stage);
      const midway = dropPose((fallStart + impactProgress) / 2, stage);
      const end = dropPose(impactProgress, stage);
      expect(start.cameraY).toBe(0);
      expect(midway.cameraY).toBeCloseTo(cameraTravel(height) / 2);
      expect(midway.y).toBeGreaterThan(start.y);
      expect(midway.y).toBeLessThan(end.y);
      expect(end.cameraY).toBeCloseTo(cameraTravel(height));
      expect(dropPose(1, stage).cameraY).toBe(end.cameraY);
      expect(end.y + end.scale * end.stretch * 30 + end.cameraY).toBeCloseTo(
        targetY + cameraTravel(height),
      );
    });
    it(`cobre a tela de ${width}px antes de liberar a leitura`, () => {
      const radius = Math.hypot(Math.max(targetX, width - targetX), targetY);
      expect(
        wavePoints(1, stage).every(([x, y]) => Math.hypot(x - targetX, y - targetY) > radius),
      ).toBeTrue();
    });
  }
});

describe('Expansão com rolagem nativa', () => {
  it('mantém o impacto e o fim da onda nos mesmos pontos nos dois sentidos', () => {
    const at = (offset: number) => journeyProgress(offset, 1440, 1620);
    expect(at(0)).toBe(0);
    expect(at(1440)).toBe(impactProgress);
    expect(at(1530)).toBeCloseTo((1 + impactProgress) / 2);
    expect(at(1620)).toBe(1);
    expect(at(1900)).toBe(1);
    expect(at(1440)).toBe(impactProgress);
    expect(at(0)).toBe(0);
  });
});
