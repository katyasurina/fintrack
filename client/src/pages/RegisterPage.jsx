import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import AuthLayout from '../ui/AuthLayout';
import CodeStep from '../ui/CodeStep';
import { Field, FormError } from '../ui/Modal';

/** Проста оцінка надійності пароля: 0–4. */
function strength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-zа-яіїєґ]/i.test(pw) && /[A-ZА-ЯІЇЄҐ]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^\w\s]/.test(pw) || pw.length >= 12) score++;
  return score;
}
const LEVELS = [
  { label: 'Занадто короткий', color: 'bg-faint/50' },
  { label: 'Слабкий', color: 'bg-red-500' },
  { label: 'Непоганий', color: 'bg-orange-500' },
  { label: 'Добрий', color: 'bg-amber-400' },
  { label: 'Надійний', color: 'bg-emerald-500' },
];

export default function RegisterPage() {
  const { register, confirmCode, resendVerify } = useAuth();
  const [pending, setPending] = useState(null); // { email, delivered }
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const level = form.password ? strength(form.password) : 0;
  const mismatch = form.confirm && form.confirm !== form.password;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) return setError('Пароль має містити щонайменше 8 символів');
    if (form.password !== form.confirm) return setError('Паролі не збігаються');
    setBusy(true);
    try {
      const res = await register(form.name.trim(), form.email, form.password);
      setPending(res);
      setBusy(false);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (pending) {
    return (
      <AuthLayout title="Підтвердіть пошту" subtitle="Лишився один крок до акаунта"
        footer={<>Помилилися в адресі?{' '}<button type="button" onClick={() => setPending(null)} className="font-bold text-brandink hover:underline">Змінити email</button></>}>
        <CodeStep email={pending.email} delivered={pending.delivered} devCode={pending.devCode}
          onSubmit={(code) => confirmCode('verify', pending.email, code)}
          onResend={async () => { const res = await resendVerify(pending.email); setPending({ ...pending, delivered: res.delivered, devCode: res.devCode }); }}
          onBack={() => setPending(null)} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Створіть акаунт" subtitle="Кілька секунд — і ваші гроші під контролем"
      footer={<>Вже зареєстровані?{' '}<Link to="/login" className="font-bold text-brandink hover:underline">Увійти</Link></>}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Ім’я та прізвище">
          <div className="relative">
            <User className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" size={18} />
            <input required type="text" autoComplete="name" placeholder="Наприклад, Надія Сурина" className="input !pl-11"
              value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
        </Field>
        <Field label="Email">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" size={18} />
            <input required type="email" autoComplete="email" placeholder="you@example.com" className="input !pl-11"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
        </Field>

        <div>
          <Field label="Пароль">
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" size={18} />
              <input required minLength={8} type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="Щонайменше 8 символів" className="input !px-11"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Сховати пароль' : 'Показати пароль'}
                className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-faint hover:text-brandink">
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>
          {form.password && (
            <div className="mt-2.5 flex items-center gap-3" aria-live="polite">
              <div className="flex flex-1 gap-1.5">
                {[1, 2, 3, 4].map((n) => (
                  <motion.span key={n} className={`h-1.5 flex-1 rounded-full ${n <= level ? LEVELS[level].color : 'bg-soft-gray'}`}
                    initial={false} animate={{ scaleY: n <= level ? 1 : 0.6 }} />
                ))}
              </div>
              <span className="w-32 text-right text-xs font-semibold text-mute">{LEVELS[level].label}</span>
            </div>
          )}
        </div>

        <Field label="Підтвердження пароля">
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" size={18} />
            <input required type={show ? 'text' : 'password'} autoComplete="new-password" placeholder="Повторіть пароль"
              className={`input !pl-11 ${mismatch ? '!border-red-300 !ring-red-100' : ''}`}
              value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
          </div>
          {mismatch && <span className="mt-1.5 block text-xs font-semibold text-loss">Паролі не збігаються</span>}
        </Field>

        <FormError message={error} />
        <button type="submit" disabled={busy} className="btn-primary w-full !py-3.5 !text-base">{busy ? 'Створюємо акаунт…' : 'Створити акаунт'}</button>
      </form>
    </AuthLayout>
  );
}
