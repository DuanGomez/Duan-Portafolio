import { anglesToFace, barrel, clampPitch, orientationToAngles, radiansPerPixel, shortestAngle } from './lookMath';

describe('lookMath', () => {
  it('anglesToFace mira hacia -Z con yaw 0 y sube el pitch hacia arriba', () => {
    expect(anglesToFace([0, 0, 0], [0, 0, -1]).yaw).toBeCloseTo(0);
    expect(anglesToFace([0, 0, 0], [-1, 0, 0]).yaw).toBeCloseTo(Math.PI / 2);
    expect(anglesToFace([0, 0, 0], [0, 1, -1]).pitch).toBeCloseTo(Math.PI / 4);
  });

  it('el pitch se limita para no dar la vuelta', () => {
    expect(clampPitch(3)).toBeLessThan(Math.PI / 2);
    expect(anglesToFace([0, 0, 0], [0, 10, -0.01]).pitch).toBeLessThan(Math.PI / 2);
  });

  it('shortestAngle toma el camino corto', () => {
    expect(shortestAngle(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(-0.2);
    expect(shortestAngle(-3, 3)).toBeCloseTo(6 - Math.PI * 2);
    expect(shortestAngle(0, Math.PI)).toBeCloseTo(Math.PI);
  });

  it('la lente agranda el centro y deja las esquinas en su sitio', () => {
    const [cx] = barrel(0.1, 0, 0.5, 0.4);
    expect(Math.abs(cx)).toBeLessThan(0.1);
    const [ex, ey] = barrel(1, 1, 0.5, 0.4);
    expect(ex).toBeCloseTo(1);
    expect(ey).toBeCloseTo(1);
    expect(barrel(0.3, 0.2, 1, 0)).toEqual([0.3, 0.2]);
  });

  it('arrastrar más píxeles con lente más abierta gira más', () => {
    expect(radiansPerPixel(90, 800)).toBeGreaterThan(radiansPerPixel(60, 800));
    expect(radiansPerPixel(90, 0)).toBeGreaterThan(0);
  });

  it('el giroscopio con el celular vertical mira al horizonte', () => {
    expect(orientationToAngles(0, 90)).toEqual({ yaw: 0, pitch: 0 });
    expect(orientationToAngles(90, 120).pitch).toBeGreaterThan(0);
  });
});
