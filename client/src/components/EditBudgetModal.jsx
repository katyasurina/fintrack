import { useState } from 'react';
import { api } from '../api';
import Modal, { Field, FormError, ModalActions } from '../ui/Modal';

export default function EditBudgetModal({ budget, onClose, onSuccess }) {
  const [amount, setAmount] = useState(budget.limit_amount);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api(`/budgets/${budget.budget_id}`, { method: 'PUT', body: JSON.stringify({ limit_amount: Number(amount) }) });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Редагувати бюджет" onClose={onClose}>
      <p className="-mt-3 mb-5 text-sm text-mute">Категорія: <span className="font-bold text-ink">{budget.category}</span></p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Новий ліміт (грн)">
          <input required type="number" autoFocus className="input !text-xl !font-extrabold tabular" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <FormError message={error} />
        <ModalActions onClose={onClose} submitLabel="Зберегти" busy={busy} />
      </form>
    </Modal>
  );
}
