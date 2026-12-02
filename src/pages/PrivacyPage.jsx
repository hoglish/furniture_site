import { useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs.jsx';
import Modal from '../components/Modal.jsx';
import { CONTACTS } from '../data/site.js';
import { LS_PREFIX } from '../hooks/useLocalStorage.js';
import { usePageMeta } from '../hooks/usePageMeta.js';

export default function PrivacyPage() {
  usePageMeta('Конфиденциальность', 'Какие данные хранит сайт и как их удалить.');
  const [confirm, setConfirm] = useState(false);

  const wipe = () => {
    try {
      Object.keys(localStorage).filter((k) => k.startsWith(LS_PREFIX)).forEach((k) => localStorage.removeItem(k));
    } catch { /* ignore */ }
    window.location.assign(import.meta.env.BASE_URL);
  };

  return (
    <div className="container section prose">
      <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Конфиденциальность' }]} />
      <h1>Политика конфиденциальности</h1>
      <p>Это учебный проект: сайт не имеет серверной части и не передаёт ваши данные третьим лицам. Всё, что вы вводите, хранится только в вашем браузере (localStorage).</p>
      <h2>Что хранится</h2>
      <ul>
        <li>корзина, промокод, избранное, список сравнения и просмотренные товары;</li>
        <li>тема оформления, вид каталога, последняя сборка в конфигураторе и план комнаты;</li>
        <li>черновик заявки, отправленные заявки, отзывы и подписка (адрес e-mail).</li>
      </ul>
      <h2>Как удалить данные</h2>
      <p>Нажмите кнопку ниже — все данные этого сайта будут стёрты, страница перезагрузится.</p>
      <button type="button" className="button" onClick={() => setConfirm(true)}>Удалить мои данные</button>
      <h2>Контакты</h2>
      <p>Вопросы о данных: <a href={`mailto:${CONTACTS.email}`}>{CONTACTS.email}</a>.</p>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Удалить все данные?" titleId="wipe-title">
        <p>Корзина, избранное, черновики и настройки будут удалены без возможности восстановления.</p>
        <div className="drawer__actions">
          <button type="button" className="button" onClick={wipe}>Да, удалить</button>
          <button type="button" className="button button--secondary" onClick={() => setConfirm(false)}>Отмена</button>
        </div>
      </Modal>
    </div>
  );
}
