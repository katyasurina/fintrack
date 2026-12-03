import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { api } from '../api';
import Modal, { Field, FormError, ModalActions } from '../ui/Modal';

const KINDS = [
  { id: 'EXPENSE', label: 'Витрата' },
  { id: 'INCOME', label: 'Дохід' },
];

export default function AddTransactionModal({ onClose, onSuccess }) {
  const [meta, setMeta] = useState({ categories: [] });
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({
    kind: 'EXPENSE', amount: '', category_id: '', account_id: '',
    date: new Date().toISOString().slice(0, 10), description: '', tags: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  useEffect(() => {
    Promise.all([api('/meta'), api('/accounts')])
      .then(([m, a]) => {
        setMeta(m);
        setAccounts(a);
        setForm((f) => {
          const firstCat = m.categories.find((c) => c.type === f.kind);
          return {
            ...f,
            account_id: a.length > 0 ? a[0].account_id : f.account_id,
            category_id: f.category_id || (firstCat ? firstCat.category_id : ''),
          };
        });
      })
      .catch((err) => setError(err.message));
  }, []);

  const handleKindChange = (kind) => {
    const firstCat = meta.categories.find((c) => c.type === kind);
    setForm({ ...form, kind, category_id: firstCat ? firstCat.category_id : '' });
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return;
    try {
      const newCat = await api('/categories', { method: 'POST', body: JSON.stringify({ name: newCategoryName, type: form.kind }) });
      setMeta(await api('/meta'));
      setForm({ ...form, category_id: newCat.category_id });
      setIsAddingCategory(false);
      setNewCategoryName('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.account_id) return setError('Спочатку створіть хоча б один рахунок у розділі «Рахунки»');
    setBusy(true);
    try {
      const tagsArray = form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];
      await api('/transactions', {
        method: 'POST',
        body: JSON.stringify({
          account_id: Number(form.account_id), category_id: Number(form.category_id),
          amount: Number(form.amount), date: form.date, description: form.description, tags: tagsArray,
        }),
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const filteredCats = meta.categories.filter((c) => c.type === form.kind);

  return (
    <Modal title="Нова операція" onClose={onClose} width="sm:max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative flex rounded-full bg-canvas p-1">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => handleKindChange(k.id)}
              className={`relative z-10 flex-1 rounded-full py-2 text-sm font-semibold transition-colors ${
                form.kind === k.id ? (k.id === 'INCOME' ? 'text-gainink' : 'text-brandink') : 'text-mute'
              }`}
            >
              {form.kind === k.id && (
                <motion.span
                  layoutId="tx-kind-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-card shadow-card"
                  transition={{ type: 'spring', damping: 30, stiffness: 400 }}
                />
              )}
              {k.label}
            </button>
          ))}
        </div>

        <Field label="Сума">
          <input type="number" step="0.01" required autoFocus placeholder="0.00" className="input !text-2xl !font-extrabold tabular"
            value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="field-label !mb-0">Категорія</span>
              <button type="button" onClick={() => setIsAddingCategory(!isAddingCategory)} className="flex items-center gap-1 text-xs font-semibold text-brandink hover:underline">
                <Plus size={12} /> Додати
              </button>
            </div>
            {isAddingCategory ? (
              <div className="flex gap-2">
                <input type="text" placeholder="Нова категорія" className="input" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} />
                <button type="button" onClick={handleCreateCategory} className="btn-dark !px-4">OK</button>
              </div>
            ) : (
              <select className="input" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                {filteredCats.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
              </select>
            )}
          </div>

          <Field label="Рахунок">
            <select className="input" value={form.account_id} onChange={(e) => setForm({ ...form, account_id: e.target.value })}>
              {accounts.length === 0 && <option value="">Немає рахунків</option>}
              {accounts.map((a) => <option key={a.account_id} value={a.account_id}>{a.account_name}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Дата">
            <input type="date" required className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="Теги (через кому)">
            <input type="text" placeholder="відпустка, подарунок" className="input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          </Field>
        </div>

        <Field label="Коментар">
          <input type="text" placeholder="Необов’язково" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>

        <FormError message={error} />
        <ModalActions onClose={onClose} submitLabel="Додати операцію" busy={busy} />
      </form>
    </Modal>
  );
}
