import { useState } from 'react';
import { api } from '../api';
import Modal, { Field, FormError, ModalActions } from '../ui/Modal';

export default function AddGoalModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ title: '', target_amount: '', deadline: '', priority: 2 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/goals', { method: 'POST', body: JSON.stringify({ ...form, target_amount: Number(form.target_amount), priority: Number(form.priority) }) });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Нова ціль" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Назва">
          <input required type="text" className="input" placeholder="Наприклад, Відпустка" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        </Field>
        <Field label="Потрібна сума">
          <input required type="number" className="input" value={form.target_amount} onChange={(e) => setForm({ ...form, target_amount: e.target.value })} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Дедлайн (необов’язково)">
            <input type="date" className="input" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          </Field>
          <Field label="Пріоритет">
            <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <option value={1}>Високий</option>
              <option value={2}>Середній</option>
              <option value={3}>Низький</option>
            </select>
          </Field>
        </div>
        <FormError message={error} />
        <ModalActions onClose={onClose} submitLabel="Створити ціль" busy={busy} />
      </form>
    </Modal>
  );
}
