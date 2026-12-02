import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from './Modal.jsx';
import ProductCard from './ProductCard.jsx';
import { useStore } from '../context/StoreContext.jsx';
import { QUIZ, recommend } from '../utils/recommend.js';

/** Особенная функция №3: подбор мебели за три вопроса. */
export default function QuizModal() {
  const { quizOpen, setQuizOpen, products } = useStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  useEffect(() => { if (quizOpen) { setStep(0); setAnswers({}); } }, [quizOpen]);

  const done = step >= QUIZ.length;
  const result = useMemo(() => (done ? recommend(products, answers) : []), [done, products, answers]);
  const q = QUIZ[step];
  const pick = (value) => { setAnswers((a) => ({ ...a, [q.id]: value })); setStep((s) => s + 1); };
  const close = () => setQuizOpen(false);

  return (
    <Modal open={quizOpen} onClose={close} title="Подбор за минуту" titleId="quiz-title" className="modal--wide">
      {!done ? (
        <div>
          <p className="muted" aria-live="polite">Вопрос {step + 1} из {QUIZ.length}</p>
          <div className="quiz__bar" aria-hidden="true"><i style={{ width: `${(step / QUIZ.length) * 100}%` }} /></div>
          <fieldset className="quiz__fieldset">
            <legend className="quiz__q">{q.title}</legend>
            <div className="quiz__options">
              {q.options.map((o) => <button key={o.label} type="button" className="quiz__option" onClick={() => pick(o.value)}>{o.label}</button>)}
            </div>
          </fieldset>
          {step > 0 && <button type="button" className="button button--ghost" onClick={() => setStep((s) => s - 1)}>Назад</button>}
        </div>
      ) : (
        <div>
          <p className="quiz__q">Вам подойдёт:</p>
          <div className="grid grid--3">{result.map((p) => <ProductCard key={p.id} product={p} compact />)}</div>
          <div className="drawer__actions">
            <Link className="button" to="/catalog" onClick={close}>Весь каталог</Link>
            <button type="button" className="button button--secondary" onClick={() => { setStep(0); setAnswers({}); }}>Пройти заново</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
