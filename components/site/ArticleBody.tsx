import { Fragment, type ReactNode } from 'react';

/** Isi artikel: paragraf dipisah baris kosong, baris diawali "## " menjadi subjudul. Teks di-escape oleh React. */
export default function ArticleBody({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const multiline = (s: string): ReactNode[] => s.split('\n').flatMap((l, i) => (i ? [<br key={`b${i}`} />, l] : [l]));
  return (
    <>
      {blocks.map((b, i) => {
        if (!b.startsWith('## ')) return <p key={i}>{multiline(b)}</p>;
        const nl = b.indexOf('\n');
        const head = nl < 0 ? b.slice(3) : b.slice(3, nl);
        const rest = nl < 0 ? '' : b.slice(nl + 1).trim();
        return <Fragment key={i}><h3>{head}</h3>{rest && <p>{multiline(rest)}</p>}</Fragment>;
      })}
    </>
  );
}
