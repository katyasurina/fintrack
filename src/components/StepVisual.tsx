/** Прості ілюстрації для кроків процесу, намальовані CSS (без картинок). */
export default function StepVisual({ kind }: { kind: number }) {
  if (kind === 0)
    return (
      <div className="sv chat">
        <div className="bubble r">Потрібен сайт для мого продукту, з чого почнемо?</div>
        <div className="bubble l">Розкажіть про аудиторію й терміни, і я запропоную структуру.</div>
        <div className="bubble r short" />
      </div>
    );
  if (kind === 1)
    return (
      <div className="sv wire">
        <div className="w-top" />
        <div className="w-hero" />
        <div className="w-row"><i /><i /><i /></div>
      </div>
    );
  if (kind === 2)
    return (
      <div className="sv design">
        <div className="sw"><i style={{ background: '#121214' }} /><i style={{ background: '#6b6b66' }} /><i style={{ background: '#dcdad4' }} /><i style={{ background: '#f5f4f1' }} /></div>
        <div className="type">Aa</div>
        <div className="ln" /><div className="ln s" />
      </div>
    );
  if (kind === 3)
    return (
      <div className="sv code">
        <div className="ln" style={{ width: '48%' }} />
        <div className="ln ind" style={{ width: '62%' }} />
        <div className="ln ind" style={{ width: '40%' }} />
        <div className="ln" style={{ width: '30%' }} />
        <div className="ln ind" style={{ width: '70%' }} />
      </div>
    );
  return (
    <div className="sv list">
      {['Правки після запуску', 'Оновлення та деплой', 'Нові сторінки й функції'].map((t) => (
        <div key={t}><i>✓</i><span>{t}</span></div>
      ))}
    </div>
  );
}
