// A mesma semente mantém a vegetação no lugar ao redimensionar.
export function seededRandom(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
