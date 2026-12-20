import { averageFps, initialTier, lowerTier } from './quality';

describe('quality', () => {
  it('elige calidad por equipo', () => {
    expect(initialTier({ mobile: false, cores: 8, memoryGb: 8 })).toBe('high');
    expect(initialTier({ mobile: true, cores: 8, memoryGb: 8 })).toBe('medium');
    expect(initialTier({ mobile: true, cores: 2 })).toBe('low');
    expect(initialTier({ mobile: false, saveData: true })).toBe('low');
    expect(initialTier({ mobile: false })).toBe('medium');
  });
  it('baja de calidad hasta low', () => {
    expect(lowerTier('high')).toBe('medium');
    expect(lowerTier('medium')).toBe('low');
    expect(lowerTier('low')).toBe('low');
  });
  it('promedia fps e ignora pausas', () => {
    expect(averageFps([1 / 30, 1 / 30, 2])).toBeCloseTo(30);
    expect(averageFps([])).toBe(60);
  });
});
