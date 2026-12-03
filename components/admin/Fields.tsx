import type { ReactNode } from 'react';

export interface FieldDef {
  name: string;
  label: string;
  type: 'text' | 'email' | 'url' | 'number' | 'textarea' | 'select';
  options?: readonly string[];
  rows?: number;
  wide?: boolean;
  en?: boolean;
  max?: number;
  default?: string | number;
  placeholder?: string;
}
export type Values = Record<string, string | number | boolean>;

function control(f: FieldDef, values: Values): ReactNode {
  const dv = String(values[f.name] ?? f.default ?? '');
  if (f.type === 'textarea') return <textarea name={f.name} rows={f.rows ?? 3} maxLength={f.max} placeholder={f.placeholder} defaultValue={dv} />;
  if (f.type === 'select') return <select name={f.name} defaultValue={dv}>{f.options?.map((o) => <option key={o}>{o}</option>)}</select>;
  return <input name={f.name} type={f.type} maxLength={f.max} placeholder={f.placeholder} defaultValue={dv} {...(f.type === 'number' ? { min: 0, max: 9999 } : {})} />;
}

/** Render kolom isian dari definisi; kolom `en` dikelompokkan sebagai "Versi Inggris". */
export function Fields({ fields, values }: { fields: FieldDef[]; values: Values }) {
  const row = (f: FieldDef) => (
    <label key={f.name} className="stl" style={f.wide ? { flexBasis: '100%' } : undefined}>
      <span>{f.label}</span>
      {control(f, values)}
    </label>
  );
  const en = fields.filter((f) => f.en);
  return (
    <>
      {fields.filter((f) => !f.en).map(row)}
      {en.length > 0 && <fieldset className="en"><legend>Versi Inggris (opsional)</legend>{en.map(row)}</fieldset>}
    </>
  );
}
