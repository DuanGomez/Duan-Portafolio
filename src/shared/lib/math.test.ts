import { clamp, damp, progressBetween, smoothstep } from './math';

describe('math', () => {
  it('clamp recorta a los límites', () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-2, 0, 1)).toBe(0);
    expect(clamp(0.4, 0, 1)).toBe(0.4);
  });
  it('smoothstep es 0 y 1 en los extremos y 0.5 en la mitad', () => {
    expect(smoothstep(0)).toBe(0);
    expect(smoothstep(1)).toBe(1);
    expect(smoothstep(0.5)).toBe(0.5);
    expect(smoothstep(2)).toBe(1);
  });
  it('progressBetween normaliza y recorta', () => {
    expect(progressBetween(0.5, 0, 1)).toBe(0.5);
    expect(progressBetween(2, 0, 1)).toBe(1);
    expect(progressBetween(1, 1, 1)).toBe(0);
  });
  it('damp se acerca al objetivo sin pasarse', () => {
    const v = damp(0, 10, 0.01, 0.5);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(10);
    expect(damp(0, 10, 0.01, 100)).toBeCloseTo(10);
  });
});
