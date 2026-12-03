import { useState, useEffect } from 'react';
import { api } from '../api';
import Modal, { Field, FormError, ModalActions } from '../ui/Modal';

export default function AddBudgetModal({ onClose, onSuccess }) {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ category_id: '', limit_amount: '', period_start: '', period_end: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/meta')
      .then((m) => {
        const expenseCats = m.categories.filter((c) => c.type === 'EXPENSE');
        setCategories(expenseCats);
        if (expenseCats.length > 0) setForm((f) => ({ ...f, category_id: expenseCats[0].category_id }));
      })
      .catch((err) => setError(err.message));

    // Поточний місяць за замовчуванням (без зсуву через часові пояси)
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const y = now.getFullYear();
    const m = now.getMonth();
    const last = new Date(y, m + 1, 0).getDate();
    setForm((f) => ({ ...f, period_start: `${y}-${pad(m + 1)}-01`, period_end: `${y}-${pad(m + 1)}-${pad(last)}` }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/budgets', { method: 'POST', body: JSON.stringify({ ...form, category_id: Number(form.category_id), limit_amount: Number(form.limit_amount) }) });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Новий бюджет" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Категорія">
          <select className="input" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
            {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Ліміт (грн)">
          <input required type="number" className="input !text-xl !font-extrabold tabular" value={form.limit_amount} onChange={(e) => setForm({ ...form, limit_amount: e.target.value })} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Від">
            <input required type="date" className="input" value={form.period_start} onChange={(e) => setForm({ ...form, period_start: e.target.value })} />
          </Field>
          <Field label="До">
            <input required type="date" className="input" value={form.period_end} onChange={(e) => setForm({ ...form, period_end: e.target.value })} />
          </Field>
        </div>
        <FormError message={error} />
        <ModalActions onClose={onClose} submitLabel="Створити бюджет" busy={busy} />
      </form>
    </Modal>
  );
}
