import { smooth } from '../../motion/liquid';
type Point = [number, number];
interface Stop {
  x: number;
  y: number;
  color: string;
  el?: HTMLElement;
  pin?: SVGGElement;
  arrival?: number;
}
const svg = 'http://www.w3.org/2000/svg';
export function createStory(about: HTMLElement) {
  const touch = matchMedia('(pointer: coarse)').matches;
  const find = (id: string) => about.querySelector<HTMLElement>('#' + id)!;
  const intro = about.querySelector<HTMLElement>('.intro')!;
  const anchor = find('impact');
  const outline = find('portraitInk');
  const ink = find('ink');
  const bed = find('bed');
  const original = about.querySelector<SVGPathElement>('#rock')!;
  const perimeter = original.getTotalLength();
  const diver = about.querySelector<HTMLElement>('.diver')!;
  outline.style.strokeDasharray = String(perimeter);
  const stops = [...about.querySelectorAll<HTMLElement>('.work li'), find('degree')];
  let strokes: { path: SVGPathElement; from: number; to: number }[] = [];
  let entries: Stop[] = [];
  let screenHeight = 0;
  let lastScroll = NaN;
  function relative(el: Element) {
    const rect = el.getBoundingClientRect();
    const origin = about.getBoundingClientRect();
    return {
      x: rect.left - origin.left,
      y: rect.top - origin.top,
      w: rect.width,
      h: rect.height,
    };
  }
  function drawBranch(d: string, color: string, from: number, to: number, wide = false) {
    const path = document.createElementNS(svg, 'path');
    path.setAttribute('d', d);
    path.setAttribute('stroke', color);
    path.setAttribute('pathLength', '1');
    bed.append(path.cloneNode());
    if (wide && !touch) {
      const wash = path.cloneNode() as SVGPathElement;
      wash.setAttribute('stroke', 'var(--jade)');
      wash.setAttribute('stroke-width', '22');
      wash.setAttribute('opacity', '.08');
      wash.style.strokeDasharray = '1';
      ink.append(wash);
      strokes.push({ path: wash, from, to });
    }
    path.style.strokeDasharray = '1';
    ink.append(path);
    strokes.push({ path, from, to });
  }
  function measure(width: number, height: number) {
    lastScroll = NaN;
    screenHeight = height;
    const mobile =
      getComputedStyle(intro).flexDirection === 'column' &&
      getComputedStyle(intro).display === 'flex';
    const header = relative(intro);
    const photo = relative(find('portrait'));
    const targetX = width / 2;
    // No layout empilhado, o contato fica no espaço livre entre a foto e o título.
    const targetY = mobile
      ? (photo.y + photo.h + relative(about.querySelector('.summary')!).y) / 2
      : height * 0.82;
    anchor.classList.toggle('edge', !mobile && header.h > targetY - 20);
    const honey = 'var(--honey)',
      jade = 'var(--jade)';
    anchor.style.left = targetX + 'px';
    anchor.style.top = targetY + 'px';
    const forkY = Math.max(header.h + 55, targetY + 46);
    about.querySelector<HTMLElement>('.shore')!.style.top = forkY - 46 + 'px';
    ink.replaceChildren();
    bed.replaceChildren();
    strokes = [];
    const x = targetX,
      y = targetY,
      c = targetX;
    const endX = photo.x + photo.w * 0.38,
      endY = photo.y + photo.h * 0.91;
    const margin = width * 0.043;
    const feed = mobile
      ? `M${x} ${y} Q${x} ${endY + 14} ${endX} ${endY}`
      : `M${x} ${y} C${x - 24} ${y - 107} ${endX + 106} ${endY + 85} ${endX} ${endY}`;
    drawBranch(feed, honey, -height * 0.28, -height * 0.11);
    const stem = mobile
      ? `M${x} ${y} Q${margin} ${y} ${margin} ${y + 36} L${margin} ${forkY - 93} C${margin} ${forkY - 33} ${c - 12} ${forkY - 66} ${c} ${forkY}`
      : `M${x} ${y} C${x + 11} ${forkY - 18} ${c - 16} ${forkY - 51} ${c} ${forkY}`;
    drawBranch(stem, honey, -height * 0.1, 25);
    entries = stops.map((el) => {
      const point = relative(el);
      const study = el.id === 'degree';
      const px = mobile
        ? study
          ? width * 0.936
          : width * 0.065
        : study
          ? point.x - 35
          : header.x + header.w * 0.43 + 35;
      const py = point.y + 11;
      return { el, x: px, y: py, color: study ? jade : honey };
    });
    const first = entries[0],
      last = entries[entries.length - 2],
      school = entries[entries.length - 1];
    const junction: Point = [c, forkY];
    const convergence = relative(about.querySelector<HTMLElement>('.skills')!).y - 115;
    function segment(
      [ax, ay]: Point,
      [bx, by]: Point,
      bend: number,
      color: string,
      from: number,
      to: number,
    ) {
      const span = by - ay;
      const dx = bx - ax;
      const midX = ax + dx * 0.5 + bend;
      const d = `M${ax} ${ay} C${ax} ${ay + span * 0.18} ${midX} ${ay + span * 0.2} ${midX} ${ay + span * 0.49} S${bx} ${by - span * 0.23} ${bx} ${by}`;
      drawBranch(d, color, from, to, true);
    }
    const point = (entry: Stop): Point => [entry.x, entry.y];
    const reach = (y: number) => Math.max(55, y - height * 0.74);
    const join: Point = [c, convergence];
    if (mobile) {
      const l = width * 0.065,
        r = width * 0.936;
      drawBranch(
        `M${c} ${forkY} Q${l} ${forkY} ${l} ${forkY + 78} Q${l - 10} ${first.y - 49} ${l} ${first.y}`,
        honey,
        15,
        reach(first.y),
      );
      drawBranch(
        `M${c} ${forkY} Q${r} ${forkY} ${r} ${forkY + 78} C${r + 24} ${first.y} ${r - 18} ${last.y} ${r} ${school.y}`,
        jade,
        15,
        reach(school.y),
      );
      for (const [stop, side] of [
        [last, l],
        [school, r],
      ] as const) {
        drawBranch(
          `M${side} ${stop.y} C${side + 16} ${stop.y + 112} ${side - 16} ${convergence - 205} ${side} ${convergence - 80} Q${side} ${convergence} ${c} ${convergence}`,
          stop.color,
          reach(stop.y),
          reach(convergence),
        );
      }
    } else {
      segment(junction, point(first), -31, honey, 15, reach(first.y));
      segment(junction, point(school), 47, jade, 15, reach(school.y));
      segment(point(last), join, 14, honey, reach(last.y), reach(convergence));
      segment(point(school), join, 38, jade, reach(school.y), reach(convergence));
    }
    for (let i = 1; i < entries.length - 1; i++) {
      const a = entries[i - 1],
        b = entries[i];
      segment(point(a), point(b), mobile ? -9 : 47, honey, reach(a.y), reach(b.y));
    }
    entries.push({ x: c, y: convergence, color: honey });
    for (const entry of entries) {
      const pin = document.createElementNS(svg, 'g');
      pin.setAttribute('transform', `translate(${entry.x} ${entry.y})`);
      pin.setAttribute('stroke', entry.color);
      pin.innerHTML =
        '<circle r="7" fill="#183143"/><circle r="3" fill="currentColor" stroke="none"/>';
      pin.style.color = entry.color;
      ink.append(pin);
      entry.pin = pin;
    }
    entries.push({
      x: c,
      color: honey,
      el: about.querySelector<HTMLElement>('.skills')!,
      y: convergence + 81,
    });
    return { targetX, targetY };
  }
  function render(progress: number, offset: number, staticView: boolean) {
    const height = screenHeight;
    const scroll = progress < 1 ? (progress - 1) * height * 1.6 : offset;
    if (lastScroll === scroll) return;
    lastScroll = scroll;
    const amount = (a: number, b: number) => (staticView ? 1 : smooth(scroll, a, b));

    outline.style.strokeDashoffset = String(perimeter * (1 - amount(-height * 0.14, 50)));
    for (const { path, from, to } of strokes) {
      path.style.strokeDashoffset = String(1 - amount(from, Math.max(from + 25, to)));
    }
    for (const entry of entries) {
      const { el, y, pin } = entry;
      const value = amount(y - height * 0.96, y - height * 0.76);
      if (entry.arrival === value) continue;
      entry.arrival = value;
      if (el?.id === 'degree') diver.style.setProperty('--arrival', String(value));
      if (el) el.style.setProperty('--arrival', String(value));
      if (pin) pin.style.opacity = String(value);
    }
  }
  return { measure, render };
}