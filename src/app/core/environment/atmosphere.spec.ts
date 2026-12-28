import { atmosphereAt, lightStudies, localHour } from './atmosphere';
describe('Mirante • hora local', () => {
  it('considera os minutos e segundos do dispositivo', () =>
    expect(localHour(new Date(2026, 0, 1, 5, 30, 36))).toBeCloseTo(5.51));
  it('preserva as seis paletas e posições de referência', () => {
    for (const frame of lightStudies) {
      const sky = atmosphereAt(frame.hour);
      expect(sky.night).toBeCloseTo(frame.night);
      expect(sky.x).toBeCloseTo(frame.x);
      expect(sky.y).toBeCloseTo(frame.y);
      expect(sky.palette.length).toBe(6);
    }
    expect(Object.fromEntries(atmosphereAt(2).palette)['sky']).toBe('rgb(16,19,47)');
  });
  it('atravessa a meia-noite sem reiniciar a paleta', () => {
    const before = atmosphereAt(23.999999);
    const after = atmosphereAt(0);
    expect(before.palette).toEqual(after.palette);
    expect(before.x).toBeCloseTo(after.x, 2);
    expect(before.y).toBeCloseTo(after.y, 2);
  });
});
