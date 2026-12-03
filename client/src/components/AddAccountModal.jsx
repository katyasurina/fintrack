import { useState } from 'react';
import { api } from '../api';
import Modal, { Field, FormError, ModalActions } from '../ui/Modal';

export default function AddAccountModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ account_name: '', account_type: 'STANDARD', currency: 'UAH', balance: '0', bank: 'Monobank' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      // Бекенд не зберігає «банк» окремим полем, тому додаємо його в назву
      const name = `${form.account_name} (${form.bank})`;
      await api('/accounts', { method: 'POST', body: JSON.stringify({ ...form, account_name: name, balance: Number(form.balance) }) });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Новий рахунок" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Банк / система">
          <select className="input" value={form.bank} onChange={(e) => setForm({ ...form, bank: e.target.value })}>
            <option value="Monobank">Monobank</option>
            <option value="ПриватБанк">ПриватБанк</option>
            <option value="Ощадбанк">Ощадбанк</option>
            <option value="Готівка">Готівка</option>
            <option value="Visa">Visa (інший банк)</option>
            <option value="Mastercard">Mastercard (інший банк)</option>
          </select>
        </Field>
        <Field label="Назва рахунку">
          <input required type="text" className="input" placeholder="Наприклад, Зарплатна" value={form.account_name} onChange={(e) => setForm({ ...form, account_name: e.target.value })} />
        </Field>
        <Field label="Тип">
          <select className="input" value={form.account_type} onChange={(e) => setForm({ ...form, account_type: e.target.value })}>
            <option value="STANDARD">Звичайний</option>
            <option value="SAVINGS">Ощадний</option>
            <option value="CREDIT">Кредитний</option>
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Валюта">
            <input required type="text" maxLength="3" className="input uppercase" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })} />
          </Field>
          <Field label="Початковий баланс">
            <input required type="number" className="input" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} />
          </Field>
        </div>
        <FormError message={error} />
        <ModalActions onClose={onClose} submitLabel="Створити рахунок" busy={busy} />
      </form>
    </Modal>
  );
}
