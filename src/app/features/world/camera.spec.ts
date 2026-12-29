import { destination } from './camera';
describe('Câmera do lago', () => {
  it('reserva os últimos 57% do percurso para a virada e a subida', () => {
    const root = document.createElement('div');
    root.innerHTML =
      '<div class="camera"><section class="approach"></section><section class="ascent"></section></div>';
    Object.defineProperty(root, 'offsetHeight', { value: 5000 });
    Object.defineProperty(root.firstElementChild, 'offsetHeight', { value: 800 });
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      expect(
        destination(root, root.querySelector('.ascent')!) -
          destination(root, root.querySelector('.approach')!),
      ).toBeCloseTo((5000 - 800) * 0.57);
    }
  });
});
