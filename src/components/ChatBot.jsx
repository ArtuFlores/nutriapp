import { useEffect, useRef, useState } from 'react';
import { validateField } from '../domain/validation.js';
import { QUESTIONS } from './questions.js';

function answerLabel(question, value) {
  if (question.multi) {
    return value.length ? question.multi.filter((o) => value.includes(o.value)).map((o) => o.label).join(', ') : 'Ninguna';
  }
  return question.options?.find((o) => o.value === value)?.label ?? String(value);
}

export default function ChatBot({ onComplete }) {
  const [answers, setAnswers] = useState({});
  const [step, setStep] = useState(0);
  const [text, setText] = useState('');
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState('');
  const listRef = useRef(null);
  const question = QUESTIONS[step];

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [step]);

  function answer(value) {
    const message = validateField(question.field, value);
    if (message) return setError(message);

    const clean = question.numeric ? Number(value) : typeof value === 'string' ? value.trim() : value;
    const next = { ...answers, [question.field]: clean };
    setAnswers(next);
    setText('');
    setError('');
    if (step === QUESTIONS.length - 1) return onComplete(next);
    setStep(step + 1);
  }

  function back() {
    const previous = QUESTIONS[step - 1];
    setStep(step - 1);
    setError('');
    setText(previous.options || previous.multi ? '' : String(answers[previous.field] ?? ''));
  }

  const toggle = (value) =>
    setSelected((list) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]));

  return (
    <section className="card chat">
      <p className="hint">Pregunta {step + 1} de {QUESTIONS.length}</p>
      <div className="messages" aria-live="polite" ref={listRef}>
        {QUESTIONS.slice(0, step).map((q) => (
          <div key={q.field}>
            <p className="bubble bot">{q.text}</p>
            <p className="bubble user">{answerLabel(q, answers[q.field])}</p>
          </div>
        ))}
        <p className="bubble bot">{question.text}</p>
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {question.options && (
        <div className="options">
          {question.options.map((o) => (
            <button key={String(o.value)} type="button" onClick={() => answer(o.value)}>{o.label}</button>
          ))}
        </div>
      )}

      {question.multi && (
        <div className="options">
          {question.multi.map((o) => (
            <button key={o.value} type="button" aria-pressed={selected.includes(o.value)} className="chip" onClick={() => toggle(o.value)}>
              {o.label}
            </button>
          ))}
          <button type="button" onClick={() => answer(selected)}>
            {selected.length ? 'Continuar' : 'No tengo alergias'}
          </button>
        </div>
      )}

      {!question.options && !question.multi && (
        <form className="row" onSubmit={(e) => { e.preventDefault(); answer(text); }}>
          <input
            aria-label="Tu respuesta"
            inputMode={question.numeric ? 'decimal' : 'text'}
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
          />
          <button type="submit">Enviar</button>
        </form>
      )}

      {step > 0 && <button type="button" className="link" onClick={back}>Corregir respuesta anterior</button>}
    </section>
  );
}
