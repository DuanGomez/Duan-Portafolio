import { seeded } from './textures';

describe('seeded', () => {
  it('es determinista y queda entre 0 y 1', () => {
    const a = seeded(7);
    const b = seeded(7);
    const xs = Array.from({ length: 20 }, () => a());
    expect(xs).toEqual(Array.from({ length: 20 }, () => b()));
    expect(xs.every((v) => v >= 0 && v < 1)).toBe(true);
  });
});
