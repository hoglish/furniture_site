import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { QUICK, reply } from '../utils/chatBot.js';

/** Особенная функция №9: чат-помощник (быстрые команды, свободный ввод, поиск по товарам). */
export default function ChatWidget() {
  const { products } = useStore();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [msgs, setMsgs] = useState([{ id: 0, who: 'bot', text: 'Здравствуйте! Я помощник «Дубравы». Спросите про доставку, рассрочку или назовите, что ищете.', links: [] }]);
  const logRef = useRef(null);
  const nextId = useRef(1);

  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [msgs, open]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const ask = (q) => {
    const s = q.trim();
    if (!s) return;
    const r = reply(s, products);
    const id = nextId.current;
    nextId.current += 2;
    setMsgs((m) => [...m, { id, who: 'me', text: s, links: [] }, { id: id + 1, who: 'bot', text: r.text, links: r.links }]);
    setText('');
  };

  return (
    <div className="chat">
      {open && (
        <section className="chat__panel" id="chat-panel" aria-label="Чат-помощник">
          <header className="chat__head"><strong>Помощник</strong><button type="button" className="icon-btn icon-btn--sm" onClick={() => setOpen(false)} aria-label="Закрыть чат"><Icon name="close" /></button></header>
          <div className="chat__log" ref={logRef} role="log" aria-live="polite" tabIndex={0} aria-label="История переписки">
            {msgs.map((m) => (
              <div key={m.id} className={`chat__msg chat__msg--${m.who}`}>
                <p>{m.text}</p>
                {m.links.length > 0 && <p className="chat__links">{m.links.map((l) => <Link key={l.to} to={l.to} onClick={() => setOpen(false)}>{l.label}</Link>)}</p>}
              </div>
            ))}
          </div>
          <div className="chat__quick">{QUICK.map((c) => <button key={c} type="button" className="chip" onClick={() => ask(c)}>{c}</button>)}</div>
          <form className="chat__form" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
            <label className="visually-hidden" htmlFor="chat-input">Ваш вопрос</label>
            <input id="chat-input" className="form-field__input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ваш вопрос…" autoComplete="off" />
            <button className="button" type="submit">Отправить</button>
          </form>
        </section>
      )}
      <button type="button" className="chat__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="chat-panel" aria-label={open ? 'Закрыть чат' : 'Открыть чат-помощник'}>
        <Icon name="chat" />
      </button>
    </div>
  );
}
