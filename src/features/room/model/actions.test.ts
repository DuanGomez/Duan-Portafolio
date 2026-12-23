import { useWindowStore } from '@/features/os';
import { projects } from '@/content';
import { openProject, OPEN_DELAY_MS } from './actions';
import { useViewStore } from './viewStore';

describe('openProject', () => {
  it('entra al escritorio y abre la ventana del proyecto', () => {
    vi.useFakeTimers();
    useWindowStore.getState().closeAll();
    useViewStore.setState({ mode: 'look', phase: 'room' });
    openProject(projects[1]);
    expect(useViewStore.getState().phase).toBe('entering');
    vi.advanceTimersByTime(OPEN_DELAY_MS);
    expect(useWindowStore.getState().windows.map((w) => w.appId)).toContain(`project:${projects[1].id}`);
    vi.useRealTimers();
  });
});
