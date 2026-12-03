import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import AuthLayout from '../ui/AuthLayout';
import CodeStep from '../ui/CodeStep';
import { Field, FormError } from '../ui/Modal';

export default function LoginPage() {
  const { login, confirmCode, resendVerify } = useAuth();
  const [pending, setPending] = useState(null); // { step: 'verify' | 'code', email, delivered }
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await login(form.email, form.password);
      // без коду перехід робить <GuestOnly>, щойно з’являється користувач
      if (res.step) { setPending(res); setBusy(false); }
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const resend = async () => {
    // код для входу запитуємо повторним введенням пароля, який уже в формі
    const res = pending.step === 'verify' ? await resendVerify(pending.email) : await login(form.email, form.password);
    if (res.step) setPending({ ...pending, delivered: res.delivered, devCode: res.devCode });
  };

  if (pending) {
    const verify = pending.step === 'verify';
    return (
      <AuthLayout title={verify ? 'Підтвердіть пошту' : 'Код для входу'}
        subtitle={verify ? 'Акаунт ще не активовано: введіть код з листа' : 'Пароль вірний. Лишилось ввести код з листа'}
        footer={<>Це не ви?{' '}<button type="button" onClick={() => setPending(null)} className="font-bold text-brandink hover:underline">Повернутися до входу</button></>}>
        <CodeStep email={pending.email} delivered={pending.delivered} devCode={pending.devCode}
          onSubmit={(code) => confirmCode(pending.step, pending.email, code)}
          onResend={resend} onBack={() => setPending(null)} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="З поверненням!" subtitle="Увійдіть, щоб побачити свої фінанси"
      footer={<>Ще немає акаунта?{' '}<Link to="/register" className="font-bold text-brandink hover:underline">Зареєструватися</Link></>}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Email">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" size={18} />
            <input required type="email" autoComplete="email" placeholder="you@example.com" className="input !pl-11"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
        </Field>
        <Field label="Пароль">
          <div className="relative">
            <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" size={18} />
            <input required type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Ваш пароль" className="input !px-11"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Сховати пароль' : 'Показати пароль'}
              className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-faint hover:text-brandink">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </Field>
        <FormError message={error} />
        <button type="submit" disabled={busy} className="btn-primary w-full !py-3.5 !text-base">{busy ? 'Входимо…' : 'Увійти'}</button>
      </form>

    </AuthLayout>
  );
}
