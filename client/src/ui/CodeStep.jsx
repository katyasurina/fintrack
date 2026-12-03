import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { FormError } from './Modal';

const LEN = 6;
const COOLDOWN = 45;

/**
 * Крок «введіть код з пошти»: 6 окремих полів, вставка з буфера, автовідправка,
 * повторна відправка з таймером. onSubmit(code) кидає помилку, якщо код невірний.
 */
export default function CodeStep({ email, devCode, onSubmit, onResend, onBack }) {
  const [digits, setDigits] = useState(Array(LEN).fill(''));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(COOLDOWN);
  const [info, setInfo] = useState('');
  const refs = useRef([]);

  // після помилки поля знову активні — повертаємо курсор у перше
  useEffect(() => { if (!busy) refs.current[0]?.focus(); }, [busy]);
  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const submit = async (list) => {
    const code = list.join('');
    if (code.length !== LEN) return;
    setBusy(true);
    setError('');
    try {
      await onSubmit(code);
    } catch (err) {
      setError(err.message);
      setBusy(false);
      setDigits(Array(LEN).fill(''));
    }
  };

  const setAt = (i, value) => {
    const next = [...digits];
    next[i] = value;
    setDigits(next);
    if (value && i < LEN - 1) refs.current[i + 1]?.focus();
    if (next.every(Boolean)) submit(next);
  };

  const onChange = (i, e) => {
    const v = e.target.value.replace(/\D/g, '');
    if (!v) return setAt(i, '');
    if (v.length > 1) return fill(v);
    return setAt(i, v);
  };

  const fill = (text) => {
    const list = text.replace(/\D/g, '').slice(0, LEN).split('');
    if (!list.length) return;
    const next = Array.from({ length: LEN }, (_, k) => list[k] || '');
    setDigits(next);
    refs.current[Math.min(list.length, LEN - 1)]?.focus();
    if (next.every(Boolean)) submit(next);
  };

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'ArrowRight' && i < LEN - 1) refs.current[i + 1]?.focus();
  };

  const resend = async () => {
    setError('');
    setInfo('');
    try {
      await onResend();
      setWait(COOLDOWN);
      setInfo('Новий код надіслано');
      setDigits(Array(LEN).fill(''));
      refs.current[0]?.focus();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="mb-5 flex items-center gap-3 rounded-2xl bg-soft p-4">
        <MailCheck className="shrink-0 text-brandink" size={22} />
        <p className="text-sm text-ink">Ми надіслали 6-значний код на <b className="break-all">{email}</b></p>
      </div>

      <div className="flex justify-between gap-2" onPaste={(e) => { e.preventDefault(); fill(e.clipboardData.getData('text')); }}>
        {digits.map((d, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }} value={d} inputMode="numeric" autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={LEN} aria-label={`Цифра ${i + 1} з ${LEN}`} disabled={busy}
            onChange={(e) => onChange(i, e)} onKeyDown={(e) => onKeyDown(i, e)} onFocus={(e) => e.target.select()}
            className="h-14 w-full min-w-0 rounded-2xl border border-line bg-canvas text-center text-2xl font-extrabold text-ink transition-colors focus:border-orange-400 focus:bg-card focus:outline-none focus:ring-4 focus:ring-orange-500/20 disabled:opacity-60" />
        ))}
      </div>

      {devCode && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-soft-amber p-3 text-sm text-amberink">
          <span>Демо-режим, пошту не налаштовано. Ваш код: <b className="tabular tracking-widest">{devCode}</b></span>
          <button type="button" onClick={() => fill(devCode)} className="shrink-0 font-bold text-brandink hover:underline">Вставити</button>
        </div>
      )}
      <div className="mt-4"><FormError message={error} /></div>
      {info && <p className="mt-3 text-sm font-semibold text-gainink">{info}</p>}

      <button type="button" disabled={busy || digits.some((x) => !x)} onClick={() => submit(digits)}
        className="btn-primary mt-5 w-full !py-3.5 !text-base">{busy ? 'Перевіряємо…' : 'Підтвердити'}</button>

      <div className="mt-5 flex items-center justify-between text-sm">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 font-semibold text-mute hover:text-brandink">
          <ArrowLeft size={16} /> Назад
        </button>
        <button type="button" onClick={resend} disabled={wait > 0}
          className="font-semibold text-brandink hover:underline disabled:cursor-not-allowed disabled:text-faint disabled:no-underline">
          {wait > 0 ? `Надіслати ще раз через ${wait} с` : 'Надіслати код ще раз'}
        </button>
      </div>
    </div>
  );
}
