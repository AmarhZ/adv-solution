import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="page">
      <h2>404</h2>
      <p className="sub">Halaman tidak ditemukan · Page not found</p>
      <Link className="btn" href="/">Beranda · Home</Link>
    </section>
  );
}
