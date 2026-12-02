// Валидация форм. Каждая функция возвращает объект ошибок { поле: 'текст' } (пустой — ошибок нет).
export const PHONE_RE = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Маска телефона +7 (900) 000-00-00. */
export function maskPhone(value) {
  let d = String(value || '').replace(/\D/g, '');
  if (d.startsWith('8')) d = `7${d.slice(1)}`;
  if (!d.startsWith('7')) d = `7${d}`;
  d = d.slice(0, 11);
  const p = d.slice(1);
  let out = '+7';
  if (p.length) out += ` (${p.slice(0, 3)}`;
  if (p.length >= 3) out += ')';
  if (p.length > 3) out += ` ${p.slice(3, 6)}`;
  if (p.length > 6) out += `-${p.slice(6, 8)}`;
  if (p.length > 8) out += `-${p.slice(8, 10)}`;
  return out;
}

export function validateName(v) {
  const s = String(v || '').trim();
  if (!s) return 'Введите имя';
  if (s.length < 2) return 'Имя должно быть не короче 2 символов';
  if (/\d/.test(s)) return 'В имени не должно быть цифр';
  return '';
}
export function validateEmail(v) {
  const s = String(v || '').trim();
  if (!s) return 'Введите e-mail';
  return EMAIL_RE.test(s) ? '' : 'Некорректный e-mail, пример: name@mail.ru';
}
export function validatePhone(v) {
  const s = String(v || '').trim();
  if (!s) return 'Введите телефон';
  return PHONE_RE.test(s) ? '' : 'Телефон в формате +7 (900) 000-00-00';
}

export function validateDate(v, today = new Date()) {
  if (!v) return '';
  const d = new Date(`${v}T00:00:00`);
  if (Number.isNaN(d.getTime())) return 'Некорректная дата';
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return d < t ? 'Дата не может быть в прошлом' : '';
}

export function validateOrder(values, today = new Date()) {
  const e = {};
  const set = (k, msg) => { if (msg) e[k] = msg; };
  set('name', validateName(values.name));
  set('email', validateEmail(values.email));
  set('phone', validatePhone(values.phone));
  set('date', validateDate(values.date, today));
  if (!values.topic) e.topic = 'Выберите тему заявки';
  if (values.comment && values.comment.length > 500) e.comment = 'Не более 500 символов';
  if (!values.agreement) e.agreement = 'Необходимо согласие на обработку данных';
  return e;
}

export function validateFeedback(values) {
  const e = {};
  const n = validateName(values.name); if (n) e.name = n;
  const m = validateEmail(values.email); if (m) e.email = m;
  if (!String(values.message || '').trim()) e.message = 'Напишите сообщение';
  else if (values.message.trim().length < 10) e.message = 'Сообщение не короче 10 символов';
  return e;
}

export function validateReview(values) {
  const e = {};
  const n = validateName(values.name); if (n) e.name = n;
  if (!values.rating || values.rating < 1) e.rating = 'Поставьте оценку';
  if (!String(values.text || '').trim()) e.text = 'Напишите отзыв';
  else if (values.text.trim().length < 20) e.text = 'Отзыв не короче 20 символов';
  return e;
}

export function validateSubscribe(email) {
  const m = validateEmail(email);
  return m ? { email: m } : {};
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
