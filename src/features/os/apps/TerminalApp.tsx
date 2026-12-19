import { useEffect, useRef, useState, type FormEvent } from 'react';
import { profile, projects } from '@/content';
import { runCommand, type Line } from '../model/terminal';
import { useWindowStore } from '../model/windowStore';
import s from './apps.module.css';

const PROMPT = 'duan@medellin:~$';
const GREETING: Line = [
  { text: 'DuanOS 1.0', tone: 'accent' },
  { text: ' — escribe ' },
  { text: 'ayuda', tone: 'warn' },
  { text: ' para ver los comandos.' },
];

export const TerminalApp = () => {
  const [lines, setLines] = useState<readonly Line[]>([GREETING]);
  const [value, setValue] = useState('');
  const [history, setHistory] = useState<readonly string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const open = useWindowStore((st) => st.open);
  const input = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [lines]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const cmd = value;
    setValue('');
    setCursor(-1);
    if (!cmd.trim()) return;
    setHistory((h) => [cmd, ...h].slice(0, 50));
    const result = runCommand(cmd, { profile, projects });
    const echo: Line = [{ text: `${PROMPT} `, tone: 'accent' }, { text: cmd }];
    if (result.effects.some((fx) => fx.type === 'clear')) {
      setLines([]);
    } else {
      setLines((prev) => [...prev, echo, ...result.lines]);
    }
    for (const fx of result.effects) if (fx.type === 'open') open(fx.appId);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const next = Math.max(-1, Math.min(history.length - 1, cursor + (e.key === 'ArrowUp' ? 1 : -1)));
    setCursor(next);
    setValue(next === -1 ? '' : (history[next] ?? ''));
  };

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- clic en el área enfoca el input, como una terminal real
    <div className={s.term} onClick={() => input.current?.focus()}>
      <pre aria-live="polite">
        {lines.map((line, i) => (
          <div key={i}>
            {line.map((seg, j) => (
              <span key={j} className={seg.tone === 'accent' ? s.accent : seg.tone === 'warn' ? s.warn : undefined}>
                {seg.text}
              </span>
            ))}
          </div>
        ))}
      </pre>
      <form className={s.termForm} onSubmit={submit}>
        <span className={s.prompt}>{PROMPT}</span>
        <input
          ref={input}
          className={s.termInput}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
          }}
          onKeyDown={onKey}
          aria-label="Comando"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="send"
        />
      </form>
      <div ref={end} />
    </div>
  );
};
