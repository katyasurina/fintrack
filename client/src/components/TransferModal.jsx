import { useState } from 'react';
import { api } from '../api';
import Modal, { Field, FormError, ModalActions } from '../ui/Modal';

export default function TransferModal({ accounts, onClose, onSuccess }) {
  const [form, setForm] = useState({ from: accounts[0]?.account_id || '', to: accounts[1]?.account_id || '', amount: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/transfer', { method: 'POST', body: JSON.stringify({ from: Number(form.from), to: Number(form.to), amount: Number(form.amount) }) });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const options = accounts.map((a) => <option key={a.account_id} value={a.account_id}>{a.account_name}</option>);

  return (
    <Modal title="Переказ між рахунками" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="З рахунку">
          <select className="input" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })}>{options}</select>
        </Field>
        <Field label="На рахунок">
          <select className="input" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })}>{options}</select>
        </Field>
        <Field label="Сума">
          <input required type="number" step="0.01" placeholder="0.00" className="input !text-xl !font-extrabold tabular" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        </Field>
        <FormError message={error} />
        <ModalActions onClose={onClose} submitLabel="Переказати" busy={busy} />
      </form>
    </Modal>
  );
}
