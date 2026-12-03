import Link from 'next/link';

export interface Crumb { label: string; href?: string }

export default function Breadcrumb({ items, label }: { items: Crumb[]; label: string }) {
  return (
    <nav className="crumb" aria-label={label}>
      <ol>
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return <li key={i} aria-current={last ? 'page' : undefined}>{c.href && !last ? <Link href={c.href}>{c.label}</Link> : c.label}</li>;
        })}
      </ol>
    </nav>
  );
}
