import { useEffect, useRef, useState } from 'react';
import { CircleCheck, FileSpreadsheet, Upload } from 'lucide-react';
import { api } from '../api';
import Modal, { Field, FormError } from '../ui/Modal';
import { formatMoney, shortDate } from '../lib/format';

const ops = (n) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'операцію' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'операції' : 'операцій'; };

/** Імпорт виписки CSV у три кроки: файл → перевірка та категорії → готово (з можливістю скасувати). */
export default function ImportModal({ accounts, onClose, onSuccess }) {
  const fileRef = useRef(null);
  const [step, setStep] = useState('pick');
  const [accountId, setAccountId] = useState(accounts[0]?.account_id ?? '');
  const [fileName, setFileName] = useState('');
  const [text, setText] = useState('');
  const [meta, setMeta] = useState({ categories: [] });
  const [preview, setPreview] = useState(null);
  const [rows, setRows] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api('/meta').then(setMeta).catch(() => {}); }, []);

  const currency = accounts.find((a) => String(a.account_id) === String(accountId))?.currency ?? 'UAH';

  const readFile = (file) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => setText(String(reader.result || ''));
    reader.readAsText(file, 'utf-8');
  };

  const recognise = async () => {
    setError('');
    setBusy(true);
    try {
      const p = await api('/import/preview', { method: 'POST', body: JSON.stringify({ account_id: Number(accountId), text }) });
      setPreview(p);
      setRows(p.rows.map((r) => ({ ...r, include: !r.duplicate })));
      setStep('review');
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const setRow = (idx, patch) => setRows((rs) => rs.map((r) => (r.idx === idx ? { ...r, ...patch } : r)));
  const chosen = rows.filter((r) => r.include);
  const missing = chosen.filter((r) => !r.category_id).length;
  const allOn = rows.length > 0 && rows.every((r) => r.include);

  const commit = async () => {
    setError('');
    setBusy(true);
    try {
      const body = {
        account_id: Number(accountId), file_name: fileName || 'вставлений текст',
        rows: chosen.map((r) => ({ date: r.date, description: r.description, amount: r.amount, type: r.type, category_id: Number(r.category_id) })),
      };
      const res = await api('/import/commit', { method: 'POST', body: JSON.stringify(body) });
      setResult(res);
      setStep('done');
      onSuccess();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };

  const undo = async () => {
    setBusy(true);
    try {
      await api(`/import/batches/${result.batch_id}`, { method: 'DELETE' });
      onSuccess();
      onClose();
    } catch (e) { setError(e.message); setBusy(false); }
  };

  return (
    <Modal title="Імпорт виписки CSV" onClose={onClose} width="sm:max-w-3xl">
      {step === 'pick' && (
        <div className="space-y-4">
          <Field label="Рахунок, до якого додати операції">
            <select className="input" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              {accounts.map((a) => <option key={a.account_id} value={a.account_id}>{a.account_name}</option>)}
            </select>
          </Field>

          <button type="button" onClick={() => fileRef.current?.click()}
            className="flex w-full flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-line bg-canvas px-6 py-9 text-center transition-colors hover:border-orange-400 hover:bg-soft">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-soft text-brandink">{fileName ? <FileSpreadsheet size={24} /> : <Upload size={24} />}</span>
            <span className="font-bold">{fileName || 'Оберіть файл виписки'}</span>
            <span className="text-xs text-mute">CSV з Monobank, ПриватБанку чи будь-який файл із колонками «Дата», «Опис», «Сума»</span>
          </button>
          <input ref={fileRef} type="file" accept=".csv,.txt,text/csv" className="hidden" onChange={(e) => readFile(e.target.files?.[0])} />

          <Field label="Або вставте вміст файлу">
            <textarea rows={4} className="input font-mono text-xs" placeholder={'Дата;Опис;Сума\n21.11.2026;Сільпо;-245,50'} value={text} onChange={(e) => { setText(e.target.value); setFileName(''); }} />
          </Field>

          <FormError message={error} />
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn-ghost">Скасувати</button>
            <button type="button" onClick={recognise} disabled={busy || !text.trim() || !accountId} className="btn-primary">{busy ? 'Розпізнаємо…' : 'Розпізнати операції'}</button>
          </div>
        </div>
      )}

      {step === 'review' && preview && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            <span className="chip bg-soft text-brandink">Знайдено {preview.totals.count}</span>
            <span className="chip bg-soft-green text-gainink">Нових {preview.totals.new_count}</span>
            {preview.totals.duplicates > 0 && <span className="chip bg-soft-amber text-amberink">Дублікатів {preview.totals.duplicates}</span>}
            {preview.skipped.length > 0 && <span className="chip bg-soft-gray text-mute" title={preview.skipped.map((s) => `рядок ${s.line}: ${s.reason}`).join('\n')}>Пропущено {preview.skipped.length}</span>}
          </div>

          <div className="scroll-thin max-h-[48vh] overflow-auto rounded-2xl border border-line">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="sticky top-0 z-10 bg-card text-xs text-mute">
                <tr>
                  <th className="w-10 px-3 py-2.5"><input type="checkbox" aria-label="Обрати всі" checked={allOn} onChange={(e) => setRows((rs) => rs.map((r) => ({ ...r, include: e.target.checked })))} /></th>
                  <th className="px-2 py-2.5 font-semibold">Дата</th>
                  <th className="px-2 py-2.5 font-semibold">Опис</th>
                  <th className="px-2 py-2.5 text-right font-semibold">Сума</th>
                  <th className="px-2 py-2.5 font-semibold">Категорія</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => {
                  const options = meta.categories.filter((c) => c.type === r.type);
                  const bad = r.include && !r.category_id;
                  return (
                    <tr key={r.idx} className={r.include ? '' : 'opacity-50'}>
                      <td className="px-3 py-2"><input type="checkbox" aria-label="Імпортувати рядок" checked={r.include} onChange={(e) => setRow(r.idx, { include: e.target.checked })} /></td>
                      <td className="whitespace-nowrap px-2 py-2 font-mono text-xs text-mute">{shortDate(r.date)}</td>
                      <td className="max-w-[14rem] px-2 py-2">
                        <div className="truncate font-semibold" title={r.description}>{r.description || '—'}</div>
                        {r.duplicate && <span className="text-[11px] font-semibold text-amberink">схоже на вже додану операцію</span>}
                      </td>
                      <td className={`whitespace-nowrap px-2 py-2 text-right font-extrabold tabular ${r.type === 'INCOME' ? 'text-gain' : ''}`}>
                        {r.type === 'INCOME' ? '+' : '−'}{formatMoney(r.amount, currency, 2)}
                      </td>
                      <td className="px-2 py-2">
                        <select className={`input !rounded-xl !py-1.5 text-xs ${bad ? '!border-red-400' : ''}`} value={r.category_id ?? ''} onChange={(e) => setRow(r.idx, { category_id: e.target.value ? Number(e.target.value) : null })}>
                          <option value="">Оберіть…</option>
                          {options.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {missing > 0 && <p className="text-xs font-semibold text-red-500">Оберіть категорію для {missing} {missing === 1 ? 'операції' : 'операцій'} або зніміть галочку.</p>}
          <FormError message={error} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button type="button" onClick={() => setStep('pick')} className="btn-ghost">Назад</button>
            <button type="button" onClick={commit} disabled={busy || chosen.length === 0 || missing > 0} className="btn-primary">
              {busy ? 'Імпортуємо…' : `Імпортувати ${chosen.length} ${ops(chosen.length)}`}
            </button>
          </div>
        </div>
      )}

      {step === 'done' && result && (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-soft-green text-gainink"><CircleCheck size={34} /></span>
          <h3 className="text-xl font-extrabold">Додано {result.imported} {ops(result.imported)}</h3>
          <p className="text-sm text-mute">
            Доходи +{formatMoney(result.income, currency, 0)}, витрати −{formatMoney(result.expense, currency, 0)}. Баланс рахунку вже оновлено.
          </p>
          <FormError message={error} />
          <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row">
            <button type="button" onClick={undo} disabled={busy} className="btn-ghost">Скасувати імпорт</button>
            <button type="button" onClick={onClose} className="btn-primary">Готово</button>
          </div>
        </div>
      )}
    </Modal>
  );
}
