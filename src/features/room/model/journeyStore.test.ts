import { useJourneyStore } from './journeyStore';

const st = () => useJourneyStore.getState();

describe('journeyStore', () => {
  it('ignora cambios diminutos para no re-renderizar en cada cuadro', () => {
    st().setProgress(0.5);
    st().setProgress(0.5005);
    expect(st().progress).toBe(0.5);
  });
  it('llega exacto a 0 y a 1', () => {
    st().setProgress(0.9995);
    expect(st().progress).toBe(1);
    st().setProgress(0.0004);
    expect(st().progress).toBe(0);
  });
  it('las etapas de carga solo avanzan', () => {
    st().setStage('build');
    st().setStage('download');
    expect(st().stage).toBe('build');
    st().setStage('ready');
    expect(st().stage).toBe('ready');
  });
});
