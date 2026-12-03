import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Download, Trash2, Plus, List, Upload } from 'lucide-react';
import { api, apiBlob } from '../api';
import AddTransactionModal from '../components/AddTransactionModal';
import ImportModal from '../components/ImportModal';
import { EmptyState, PageHeader, Skeleton } from '../ui/Common';
import { formatMoney, shortDate } from '../lib/format';

export default function Transactions() {
  const [data, setData] = useState(null);
  const [filters, setFilters] = useState({ q: '', type: '', category: '', account: '' });
  const [search, setSearch] = useState('');
  const [meta, setMeta] = useState({ categories: [] });
  const [accounts, setAccounts] = useState([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const buildParams = (extra = {}) => {
    const params = new URLSearchParams(extra);
    if (filters.q) params.set('q', filters.q);
    if (filters.type) params.set('type', filters.type);
    if (filters.category) params.set('category', filters.category);
    if (filters.account) params.set('account', filters.account);
    return params;
  };

  const loadData = () => {
    api(`/transactions?${buildParams({ limit: '200' }).toString()}`).then(setData).catch(console.error);
  };

  useEffect(() => {
    Promise.all([api('/meta'), api('/accounts')])
      .then(([m, a]) => { setMeta(m); setAccounts(a); })
      .catch(console.error);
  }, []);

  // пошук із затримкою, щоб не слати запит на кожну літеру
  useEffect(() => {
    const t = setTimeout(() => setFilters((f) => (f.q === search ? f : { ...f, q: search })), 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleDelete = async (id) => {
    if (!confirm('Видалити цю операцію? Баланс буде скориговано.')) return;
    try {
      await api(`/transactions/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err) { alert(err.message); }
  };

  const handleExport = async () => {
    try {
      const blob = await apiBlob(`/transactions/export.csv?${buildParams().toString()}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'fintrack-transactions.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) { alert(err.message); }
  };

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="Операції" subtitle={data ? `Знайдено ${data.total}` : 'Завантаження…'}>
        <button onClick={() => setIsImportOpen(true)} disabled={accounts.length === 0} className="btn-ghost"><Upload size={16} /> Імпорт CSV</button>
        <button onClick={handleExport} className="btn-ghost"><Download size={16} /> Експорт CSV</button>
        <button onClick={() => setIsAddOpen(true)} className="btn-primary"><Plus size={16} /> Нова операція</button>
      </PageHeader>

      <div className="card grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" size={18} />
          <input type="text" placeholder="Пошук за описом або категорією" className="input !pl-11" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="">Усі типи</option>
          <option value="INCOME">Доходи</option>
          <option value="EXPENSE">Витрати</option>
        </select>
        <select className="input" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
          <option value="">Усі категорії</option>
          {meta.categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
        </select>
        <select className="input" value={filters.account} onChange={(e) => setFilters({ ...filters, account: e.target.value })}>
          <option value="">Усі рахунки</option>
          {accounts.map((a) => <option key={a.account_id} value={a.account_id}>{a.account_name}</option>)}
        </select>
      </div>

      {!data ? (
        <Skeleton className="h-96" />
      ) : items.length === 0 ? (
        <EmptyState icon={List} title="Операцій не знайдено" text="Змініть фільтри або додайте першу операцію."
          action={<button onClick={() => setIsAddOpen(true)} className="btn-primary"><Plus size={16} /> Нова операція</button>} />
      ) : (
        <div className="card p-2 sm:p-3">
          {items.map((tx, i) => {
            const income = tx.type === 'INCOME';
            return (
              <motion.div key={tx.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i, 12) * 0.025, duration: 0.3 }}
                className="row-slide group flex items-center gap-3 rounded-2xl p-3 hover:bg-canvas sm:gap-4">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-extrabold ${income ? 'bg-soft-green text-gainink' : 'bg-soft text-brandink'}`}>
                  {tx.category?.[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{tx.description || tx.category}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-mute">
                    <span className="font-mono">{shortDate(tx.date)}</span>
                    <span className="hidden sm:inline">·</span>
                    <span className="hidden sm:inline">{tx.account}</span>
                    {tx.tags?.map((t) => <span key={t} className="text-brandink/80">#{t}</span>)}
                  </div>
                </div>
                <span className="chip hidden bg-canvas text-mute md:inline-flex">{tx.category}</span>
                <div className={`text-right text-sm font-extrabold tabular sm:text-base ${income ? 'text-gain' : 'text-ink'}`}>
                  {income ? '+' : '−'}{formatMoney(tx.amount, tx.currency)}
                </div>
                <button onClick={() => handleDelete(tx.id)} title="Видалити" aria-label="Видалити операцію"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-faint transition-all hover:bg-soft-red hover:text-red-500 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100">
                  <Trash2 size={16} />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {isAddOpen && <AddTransactionModal onClose={() => setIsAddOpen(false)} onSuccess={loadData} />}
        {isImportOpen && <ImportModal accounts={accounts} onClose={() => setIsImportOpen(false)} onSuccess={loadData} />}
      </AnimatePresence>
    </div>
  );
}
