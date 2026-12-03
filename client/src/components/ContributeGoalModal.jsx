import { useState, useEffect } from 'react';
import { api } from '../api';
import { formatMoney } from '../lib/format';
import Modal, { Field, FormError, ModalActions } from '../ui/Modal';

export default function ContributeGoalModal({ goal, onClose, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/accounts')
      .then((data) => {
        setAccounts(data);
        if (data.length > 0) setAccountId(data[0].account_id);
      })
      .catch((err) => setError(err.message));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!accountId) return setError('Оберіть рахунок');
    setBusy(true);
    try {
      await api(`/goals/${goal.goal_id}/contribute`, { method: 'POST', body: JSON.stringify({ amount: Number(amount), account_id: Number(accountId) }) });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title="Поповнити ціль" onClose={onClose}>
      <p className="-mt-3 mb-5 text-sm text-mute">Ціль: <span className="font-bold text-ink">{goal.title}</span></p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="З рахунку">
          <select className="input" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            {accounts.length === 0 && <option value="">Немає рахунків</option>}
            {accounts.map((a) => (
              <option key={a.account_id} value={a.account_id}>{a.account_name} · {formatMoney(a.balance, a.currency, 0)}</option>
            ))}
          </select>
        </Field>
        <Field label="Сума">
          <input required type="number" autoFocus placeholder="0" className="input !text-xl !font-extrabold tabular" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <FormError message={error} />
        <ModalActions onClose={onClose} submitLabel="Поповнити" busy={busy} />
      </form>
    </Modal>
  );
}
