export const lightStudies = [
  {
    hour: 2,
    name: 'Madrugada',
    colors: '10132f 474876 38365a 35375f 252b4d 445874',
    night: 0.85,
    x: 940,
    y: 135,
  },
  {
    hour: 5.5,
    name: 'Amanhecer',
    colors: 'c998ab ffd7a1 fce2c7 c69294 786985 97a48a',
    night: 0.1,
    x: 115,
    y: 338,
  },
  {
    hour: 8,
    name: 'Manhã',
    colors: '86cdc9 ffebba fff3cf 87b6ab 46897d b5ca70',
    night: 0,
    x: 200,
    y: 106,
  },
  {
    hour: 13,
    name: 'Dia',
    colors: '71c3d2 ffe9b5 fff5ce 78aaa7 327b70 b6ce6c',
    night: 0,
    x: 1020,
    y: 145,
  },
  {
    hour: 17.5,
    name: 'Entardecer',
    colors: 'ef796d ffd596 ffb98a c96d62 75445e eb995f',
    night: 0,
    x: 1280,
    y: 394,
  },
  {
    hour: 21,
    name: 'Noite',
    colors: '22244c 655681 484572 514775 30345a 607996',
    night: 1,
    x: 1160,
    y: 168,
  },
];
const frames = [...lightStudies, { ...lightStudies[0], hour: 26 }].map((study) => ({
  ...study,
  colors: study.colors.split(' '),
}));
export function localHour(date = new Date()) {
  return date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600;
}
export function atmosphereAt(hour: number) {
  const time = hour < 2 ? hour + 24 : hour;
  const next = frames.findIndex((frame) => frame.hour > time);
  const a = frames[next - 1],
    b = frames[next];
  const t = (time - a.hour) / (b.hour - a.hour);
  const mix = (x: number, y: number) => x + (y - x) * t * t * (3 - 2 * t);
  const night = mix(a.night, b.night);
  const palette = ['sky', 'haze', 'cloud', 'far', 'mid', 'light'].map((key, index) => {
    const channel = (color: string, offset: number) =>
      parseInt(color.slice(offset, offset + 2), 16);
    const rgb = [0, 2, 4].map((i) =>
      Math.round(mix(channel(a.colors[index], i), channel(b.colors[index], i))),
    );
    return [key, `rgb(${rgb.join(',')})`] as const;
  });
  const lift = a.hour === 2 ? 208 : a.hour === 8 ? 27 : 0;
  return { palette, night, x: mix(a.x, b.x), y: mix(a.y, b.y) - lift * Math.sin(t * Math.PI) };
}
