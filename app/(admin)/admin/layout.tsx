import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../../globals.css';
import { figtree, syne } from '@/lib/fonts';
import Sky from '@/components/site/Sky';

export const metadata: Metadata = { title: 'Panel Admin | ADV Solution', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${syne.variable} ${figtree.variable}`}>
      <body>
        <Sky homePath="/__admin" />
        <main className="admin-wrap">{children}</main>
      </body>
    </html>
  );
}
