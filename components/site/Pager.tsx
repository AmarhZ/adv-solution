import Link from 'next/link';
import { fmt } from '@/lib/i18n';

export function pageList(current: number, total: number): (number | '…')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = [...new Set([1, 2, total - 1, total, current - 1, current, current + 1])].filter((x) => x >= 1 && x <= total).sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  set.forEach((x, i) => { if (i && x - set[i - 1] > 1) out.push('…'); out.push(x); });
  return out;
}

interface Props { page: number; pages: number; href: (page: number) => string; label: string; prev: string; next: string; pageLabel: string }

export default function Pager({ page, pages, href, label, prev, next, pageLabel }: Props) {
  if (pages < 2) return null;
  return (
    <nav className="pager" aria-label={label}>
      {page > 1 ? <Link href={href(page - 1)} aria-label={prev}>←</Link> : <span className="pg off" aria-hidden="true">←</span>}
      {pageList(page, pages).map((x, i) => x === '…'
        ? <span key={`e${i}`} className="pg" aria-hidden="true">…</span>
        : <Link key={x} href={href(x)} aria-label={fmt(pageLabel, { n: x })} aria-current={x === page ? 'page' : undefined}>{x}</Link>)}
      {page < pages ? <Link href={href(page + 1)} aria-label={next}>→</Link> : <span className="pg off" aria-hidden="true">→</span>}
    </nav>
  );
}
