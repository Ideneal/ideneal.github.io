import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { COMPLETIONS, runCommand, type Line, type LineKind } from '../terminal/commands';

const PROMPT = 'ideneal@web:~$';

const BOOT: Line[] = [
  { kind: 'muted', text: 'ideneal — full stack web developer & security enthusiast' },
  { kind: 'muted', text: 'type "help" to see what you can do here.' },
];

interface Entry {
  id: number;
  kind: LineKind | 'prompt';
  text: string;
}

// Module-level counter: ids only need to be unique within this terminal.
let seq = 0;
const toEntry = (line: { kind: LineKind | 'prompt'; text: string }): Entry => ({ ...line, id: ++seq });

/** Render text with http(s) URLs turned into links. */
function Linkified({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/\S+)/g);
  return (
    <>
      {parts.map((part, i) =>
        /^https?:\/\//.test(part) ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer">
            {part}
          </a>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export default function Terminal() {
  const [entries, setEntries] = useState<Entry[]>(() => BOOT.map(toEntry));
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  // Index into `history` while browsing with the arrow keys; null = the live line.
  const [cursor, setCursor] = useState<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep the newest output in view.
  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [entries]);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const raw = input;
    const result = runCommand(raw);

    setEntries((prev) =>
      result.clear
        ? []
        : [...prev, toEntry({ kind: 'prompt', text: `${PROMPT} ${raw}` }), ...result.lines.map(toEntry)],
    );
    if (raw.trim() !== '') setHistory((h) => [...h, raw]);
    setCursor(null);
    setInput('');

    if (result.open) window.open(result.open, '_blank', 'noopener,noreferrer');
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowUp') {
      if (history.length === 0) return;
      e.preventDefault();
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      if (cursor === null) return;
      e.preventDefault();
      if (cursor >= history.length - 1) {
        setCursor(null);
        setInput('');
      } else {
        setCursor(cursor + 1);
        setInput(history[cursor + 1]);
      }
    } else if (e.key === 'Tab') {
      // Complete only the command name, not its arguments.
      if (input.includes(' ')) return;
      e.preventDefault();
      const matches = COMPLETIONS.filter((c) => c.startsWith(input));
      if (matches.length === 1) {
        setInput(`${matches[0]} `);
      } else if (matches.length > 1) {
        setEntries((prev) => [
          ...prev,
          toEntry({ kind: 'prompt', text: `${PROMPT} ${input}` }),
          toEntry({ kind: 'muted', text: matches.join('  ') }),
        ]);
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setEntries([]);
    }
  }

  return (
    <section className="term" aria-label="Terminal" onClick={() => inputRef.current?.focus()}>
      <header className="term__bar">
        <span className="term__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="term__title">ideneal@web: ~</span>
      </header>

      <div className="term__body" ref={bodyRef} role="log" aria-live="polite">
        {entries.map((entry) => (
          <div key={entry.id} className={`line line--${entry.kind}`}>
            {entry.text === '' ? '\u00a0' : <Linkified text={entry.text} />}
          </div>
        ))}

        <form className="prompt" onSubmit={submit}>
          <label className="prompt__label" htmlFor="term-input">
            {PROMPT}
          </label>
          <input
            id="term-input"
            ref={inputRef}
            className="prompt__input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoFocus
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-label="command"
          />
        </form>
      </div>
    </section>
  );
}
