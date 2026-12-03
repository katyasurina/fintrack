import { useEffect, useState } from 'react';
import { api } from '../api';
import Modal, { Field, FormError, ModalActions } from '../ui/Modal';

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const FREQUENCIES = [
  { value: 'WEEKLY', label: 'Щотижня' },
  { value: 'MONTHLY', label: 'Щомісяця' },
  { value: 'YEARLY', label: 'Щороку' },
];

export default function AddRecurringModal({ onClose, onSuccess }) {
  const [meta, setMeta] = useState({ categories: [] });
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ title: '', amount: '', frequency: 'MONTHLY', next_date: todayISO(), end_date: '', account_id: '', category_id: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api('/meta'), api('/accounts')]).then(([m, a]) => {
      setMeta(m);
      setAccounts(a);
      setForm((f) => ({ ...f, account_id: a[0]?.account_id ?? '', category_id: m.categories.find((c) => c.type === 'EXPENSE')?.category_id ?? '' }));
    }).catch((e) => setError(e.message));
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const expenses = meta.categories.filter((c) => c.type === 'EXPENSE');
  const incomes = meta.categories.filter((c) => c.type === 'INCOME');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/recurring', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title, amount: Number(form.amount), frequency: form.frequency, next_date: form.next_date,
          end_date: form.end_date || null, account_id: Number(form.account_id), category_id: Number(form.category_id),
        }),
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Новий регулярний платіж" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Назва">
          <input required className="input" placeholder="Наприклад, Netflix або Оренда" value={form.title} onChange={set('title')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Сума">
            <input required type="number" min="0.01" step="0.01" className="input" placeholder="0.00" value={form.amount} onChange={set('amount')} />
          </Field>
          <Field label="Як часто">
            <select className="input" value={form.frequency} onChange={set('frequency')}>
              {FREQUENCIES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Категорія">
            <select required className="input" value={form.category_id} onChange={set('category_id')}>
              <optgroup label="Витрати">{expenses.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}</optgroup>
              <optgroup label="Доходи">{incomes.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}</optgroup>
            </select>
          </Field>
          <Field label="Рахунок">
            <select required className="input" value={form.account_id} onChange={set('account_id')}>
              {accounts.map((a) => <option key={a.account_id} value={a.account_id}>{a.account_name}</option>)}
            </select>
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Перше списання">
            <input required type="date" className="input" value={form.next_date} onChange={set('next_date')} />
          </Field>
          <Field label="Завершити (необов’язково)">
            <input type="date" className="input" min={form.next_date} value={form.end_date} onChange={set('end_date')} />
          </Field>
        </div>
        <p className="text-xs text-mute">Платіж створюватиме операції сам, коли настане дата. Якщо перша дата вже минула, відсутні операції буде додано одразу.</p>
        <FormError message={error} />
        <ModalActions onClose={onClose} submitLabel="Додати платіж" busy={busy} />
      </form>
    </Modal>
  );
}
