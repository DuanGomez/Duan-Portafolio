import { Vector3 } from 'three';
import { SCREEN } from './sceneLayout';
import { buildCurves, fitDistance, layoutFor, PATHS, sampleCamera } from './cameraPath';

describe('cameraPath', () => {
  it('elige vertical en pantallas angostas', () => {
    expect(layoutFor(390, 844)).toBe('portrait');
    expect(layoutFor(1280, 720)).toBe('landscape');
    expect(layoutFor(100, 0)).toBe('landscape');
  });

  it('en pantallas angostas la cámara queda más cerca para que la pantalla llene el ancho', () => {
    expect(fitDistance(0.46, 62)).toBeLessThan(fitDistance(16 / 9, 40));
  });

  it.each([
    ['landscape', 16 / 9],
    ['portrait', 390 / 844],
  ] as const)('%s: empieza en el primer punto y termina frente a la pantalla', (layout, aspect) => {
    const c = buildCurves(layout, aspect);
    const p = new Vector3();
    const t = new Vector3();
    sampleCamera(c, 0, p, t);
    expect(p.toArray()).toEqual([...PATHS[layout].positions[0]!]);
    sampleCamera(c, 1, p, t);
    expect(p.x).toBeCloseTo(SCREEN.center[0]);
    expect(p.z).toBeCloseTo(SCREEN.center[2] + fitDistance(aspect, PATHS[layout].fov));
  });

  it('la cámara se acerca al monitor a medida que se baja', () => {
    const c = buildCurves('landscape', 16 / 9);
    const a = new Vector3();
    const b = new Vector3();
    const t = new Vector3();
    sampleCamera(c, 0.2, a, t);
    sampleCamera(c, 0.7, b, t);
    expect(b.z).toBeLessThan(a.z);
  });
});
