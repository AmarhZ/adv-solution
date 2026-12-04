import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../../globals.css';
import { figtree, syne } from '@/lib/fonts';

export const metadata: Metadata = { title: 'Panel Admin | ADV Solution', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${syne.variable} ${figtree.variable}`}>
      <body>
        <div className="orbs" aria-hidden="true"><i /><i /></div>
        <main className="admin-wrap">{children}</main>
      </body>
    </html>
  );
}
