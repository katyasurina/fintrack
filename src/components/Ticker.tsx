interface Props { items: string[]; dark?: boolean; outline?: boolean; reverse?: boolean }

/** Нескінченна бігуча стрічка */
export default function Ticker({ items, dark, outline, reverse }: Props) {
  const row = (
    <div className="tk-row" aria-hidden="true">
      {items.map((t, i) => (
        <span key={i}>{t}<i>✦</i></span>
      ))}
    </div>
  );
  return (
    <div className={`ticker ${dark ? 'dark' : ''} ${outline ? 'outline' : ''} ${reverse ? 'rev' : ''}`}>
      <div className="tk-track">{row}{row}{row}</div>
    </div>
  );
}
