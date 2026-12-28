import { createTimeline, stagger } from 'animejs';
export class DeskMotion {
  private timeline?: ReturnType<typeof createTimeline>;
  private writing?: HTMLElement;
  cancel() {
    const previous = this.timeline;
    this.timeline = undefined;
    previous?.revert();
    this.writing?.classList.remove('writing');
    this.writing = undefined;
  }
  play(host: HTMLElement, instant: boolean, commit: () => void) {
    this.cancel();
    if (instant) {
      commit();
      return;
    }
    const room = host.closest('.room')!;
    const keys = room.querySelectorAll('#keys rect');
    const watch = room.querySelector('.watch');
    const board = host.querySelector<HTMLElement>('.chalk')!;
    const eraser = host.querySelector<HTMLElement>('.eraser')!;
    const display = host.querySelector('.display')!;
    const sweep = createTimeline({
      autoplay: false,
      onComplete: () => {
        if (this.timeline !== sweep) return;
        this.cancel();
        // O anime.js só aplica o primeiro valor de cada trecho quando seu atraso termina.
        this.writing = board;
        board.classList.add('writing');
        commit();
        this.write(board);
      },
    });
    this.timeline = sweep;
    sweep
      .add(display, { opacity: [0.35, 1], scaleY: [0.84, 1], duration: 270 }, 0)
      .add(
        board,
        {
          clipPath: ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 100%)'],
          duration: 400,
          ease: 'inOutSine',
        },
        0,
      )
      .add(
        eraser,
        {
          x: [0, board.clientWidth - eraser.offsetWidth],
          opacity: [
            { to: 1, duration: 50 },
            { to: 1, duration: 300 },
            { to: 0, duration: 50 },
          ],
          duration: 400,
          ease: 'inOutSine',
        },
        0,
      );
    if (watch)
      sweep.add(
        watch,
        { translateX: [{ to: -6 }, { to: 0 }], translateY: [{ to: 3 }, { to: 0 }], duration: 400 },
        0,
      );
    [5, 22, 12, 31, 41].forEach((key, i) => {
      if (keys[key])
        sweep.add(
          keys[key],
          { translateY: [{ to: 4 }, { to: 0 }], opacity: [{ to: 0.3 }, { to: 1 }], duration: 125 },
          i * 55,
        );
    });
    sweep.play();
  }
  private write(board: HTMLElement) {
    const reveal = createTimeline({
      autoplay: false,
      onComplete: () => {
        if (this.timeline === reveal) this.cancel();
      },
    });
    this.timeline = reveal;
    const draw = (selector: string, at: number, duration: number) => {
      const node = board.querySelector(selector);
      if (node)
        reveal.add(
          node,
          { clipPath: ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)'], duration, ease: 'outQuad' },
          at,
        );
    };
    draw('header', 0, 420);
    draw('.goal', 165, 330);
    const strokes = board.querySelectorAll('path');
    if (strokes.length)
      reveal.add(
        strokes,
        { strokeDasharray: '1', strokeDashoffset: [1, 0], duration: 320, delay: stagger(35) },
        285,
      );
    draw('figcaption', 450, 275);
    draw('footer', 550, 340);
    reveal.play();
  }
}
