import { Fragment } from 'react';
import SplitChars from './SplitChars';

export type Line = { text: string; v?: 'solid' | 'outline' | 'serif'; indent?: number };

interface Props {
  eyebrow?: string;
  count?: string;
  lines: Line[];
  as?: 'h2' | 'h1';
}

/** Великий заголовок секції: суміш щільного гротеску, контуру та курсивного серифа */
export default function BigTitle({ eyebrow, count, lines, as: Tag = 'h2' }: Props) {
  let acc = 0;
  return (
    <div className="bt">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <Tag className="bt-h">
        {lines.map((l, i) => {
          const d = acc * 0.045;
          acc += Array.from(l.text).length;
          return (
            <Fragment key={i}>
              <span className={`bt-line ${l.v ?? 'solid'}`} style={{ paddingLeft: l.indent ? `${l.indent}%` : undefined }}>
                <SplitChars text={l.text} inView delay={d} step={0.04} />
                {i === 0 && count && <sup className="bt-count">({count})</sup>}
              </span>
            </Fragment>
          );
        })}
      </Tag>
    </div>
  );
}
