import type { Locale } from '@/types';

const id = {
  meta: { title: 'ADV Solution – Altair Deneb Vega', description: 'Mitra digital untuk website portofolio, profil perusahaan, sistem fungsional, dan e-commerce.' },
  nav: { skip: 'Lewati ke konten', main: 'Menu utama', openSub: 'Buka submenu {name}', lang: 'Bahasa', home: 'Beranda', profil: 'Profil', informasi: 'Informasi Publik', layanan: 'Layanan', publikasi: 'Publikasi', breadcrumb: 'Breadcrumb', menu: 'Menu',
    search: 'Cari', searchTitle: 'Temukan publikasi, artikel, atau informasi lainnya', searchPh: 'Ketik kata kunci…', searchBtn: 'CARI', close: 'Tutup', openMenu: 'Buka menu', closeMenu: 'Tutup menu', langLabel: 'Pilih bahasa', viewAll: 'Lihat semua', learnMore: 'Pelajari lebih lanjut',
    langNames: { id: 'Bahasa Indonesia', en: 'English' },
    intro: { profil: 'Kenali ADV Solution: siapa kami, arah kami, dan cara kami bekerja.', informasi: 'Dokumen dan keterangan publik yang dapat diakses siapa saja.', layanan: 'Solusi website untuk kebutuhan digital Anda.', publikasi: 'Berita, artikel, dan pengumuman terbaru dari kami.' } as Record<string, string>,
  },
  sub: {
    profil: { perusahaan: 'Profil Perusahaan', visi: 'Visi & Misi', struktur: 'Struktur Organisasi', tupoksi: 'Tugas Pokok & Fungsi' },
    informasi: { semua: 'Semua Informasi', berkala: 'Informasi Berkala', sertamerta: 'Informasi Serta Merta', setiapsaat: 'Informasi Setiap Saat', kebijakan: 'Kebijakan', permohonan: 'Permohonan Informasi' },
    layanan: { semua: 'Semua layanan' },
    publikasi: { semua: 'Semua Publikasi', Berita: 'Berita', Artikel: 'Artikel', Pengumuman: 'Pengumuman' },
  },
  home: {
    lead: 'ADV Solution membangun website yang menuntun bisnis Anda, seperti tiga bintang Segitiga Musim Panas menuntun para pelaut.',
    ctaServices: 'Lihat layanan', ctaAbout: 'Kenali kami',
    altair: 'Ketangkasan. Kami bergerak cepat dari ide sampai website tayang.',
    deneb: 'Ketahanan. Sistem yang kuat, aman, dan siap tumbuh bersama Anda.',
    vega: 'Kejernihan. Desain yang terang, jelas, dan mudah dipahami pengunjung.',
  },
  contact: { title: 'Hubungi kami', sub: 'Ceritakan kebutuhan website Anda. Kami balas lewat email.', name: 'Nama', email: 'Email', message: 'Pesan', send: 'Kirim pesan', sending: 'Mengirim…', ok: 'Terima kasih, pesan Anda sudah terkirim.', errInvalid: 'Periksa kembali isian Anda. Pesan minimal 10 karakter.', errRate: 'Terlalu banyak pesan. Coba lagi nanti.', errFail: 'Pesan gagal terkirim. Coba lagi.' },
  profil: {
    title: 'Profil', sub: 'Siapa kami dan bagaimana kami bekerja.',
    tabs: { perusahaan: 'Profil perusahaan', visi: 'Visi dan misi', struktur: 'Struktur organisasi', tupoksi: 'Tugas pokok dan fungsi' },
    aboutTitle: 'Tentang ADV Solution',
    about: 'ADV adalah singkatan dari Altair, Deneb, dan Vega, tiga bintang terang yang membentuk Segitiga Musim Panas. Kami adalah penyedia solusi website untuk individu, usaha kecil, hingga perusahaan yang ingin tampil profesional di dunia digital. [Isi dengan sejarah dan data perusahaan Anda.]',
    visionTitle: 'Visi', vision: 'Menjadi mitra digital yang paling dipercaya dalam membawa bisnis Indonesia bersinar di dunia maya.',
    missionTitle: 'Misi', missions: ['Membuat website yang cepat, indah, dan mudah dikelola.', 'Memberi layanan yang jujur dan transparan.', 'Terus belajar dan berinovasi.'],
    roles: { ceo: 'Direktur Utama', tech: 'Manajer Teknologi', design: 'Manajer Desain', service: 'Manajer Layanan', dev: 'Tim Pengembang', creative: 'Tim Kreatif', support: 'Tim Dukungan' },
    namePh: '[Nama]',
    duties: {
      tech: { t: 'Teknologi', d: 'Membangun, memelihara, dan mengamankan seluruh sistem website klien.' },
      design: { t: 'Desain', d: 'Merancang tampilan dan pengalaman pengguna yang sesuai identitas klien.' },
      service: { t: 'Layanan', d: 'Menangani konsultasi, penawaran, dan dukungan purna jual.' },
    },
  },
  info: {
    title: 'Informasi Publik', sub: 'Dokumen dan keterangan yang dapat diakses siapa saja.', empty: 'Belum ada informasi yang dipublikasikan.',
    open: 'Buka dokumen →', updated: 'Diperbarui {date}',
    requestTitle: 'Permohonan informasi', requestText: 'Butuh informasi yang belum tersedia di sini? Ajukan permohonan lewat formulir kami.', requestCta: 'Ajukan permohonan',
    groups: { 'Informasi Berkala': 'Informasi Berkala', 'Informasi Serta Merta': 'Informasi Serta Merta', 'Informasi Setiap Saat': 'Informasi Setiap Saat', Kebijakan: 'Kebijakan' } as Record<string, string>,
  },
  svc: {
    title: 'Layanan', sub: 'Layanan utama untuk kebutuhan digital Anda.', empty: 'Belum ada layanan yang ditampilkan.', details: 'Lihat detail →',
    back: '← Kembali ke layanan', price: 'Harga', estimate: 'Estimasi pengerjaan', features: 'Fitur', stages: 'Tahapan',
    tabOverview: 'Ringkasan', tabFeatures: 'Fitur', tabWorkflow: 'Alur Kerja', tabsLabel: 'Detail layanan',
    nFeatures: '{n} fitur', nSteps: '{n} tahap',
    ctaTitle: 'Tertarik dengan layanan ini?', ctaText: 'Ceritakan kebutuhan Anda, kami balas lewat email.', ctaBtn: 'Konsultasikan', others: 'Layanan lainnya',
    prefill: 'Halo, saya tertarik dengan layanan {name}. ', crumb: 'Detail layanan',
  },
  pub: {
    title: 'Publikasi', sub: 'Berita, artikel, dan pengumuman terbaru dari kami.',
    searchPh: 'Cari judul atau isi…', searchLabel: 'Cari publikasi', clear: 'Hapus pencarian', filter: 'Filter kategori', all: 'Semua',
    readMore: 'Baca selengkapnya →', noSummary: 'Belum ada ringkasan.', empty: 'Belum ada publikasi.', noMatch: 'Tidak ada publikasi yang cocok dengan pencarian Anda.', reset: 'Atur ulang filter',
    count: '{n} publikasi', countOf: '{n} dari {m} publikasi', showing: 'menampilkan {a}–{b}', prev: 'Halaman sebelumnya', next: 'Halaman berikutnya', page: 'Halaman {n}', pagesLabel: 'Halaman publikasi',
    back: '← Kembali ke publikasi', noBody: 'Isi artikel belum ditulis.', idOnly: 'This article is available in Indonesian only.',
    cats: { Berita: 'Berita', Artikel: 'Artikel', Pengumuman: 'Pengumuman' } as Record<string, string>,
  },
  footer: { tagline: 'Altair Deneb Vega. Mitra digital untuk website portofolio, profil perusahaan, sistem fungsional, dan e-commerce.', follow: 'Ikuti kami', menu: 'Menu', links: 'Tautan', privacy: 'Kebijakan Privasi', request: 'Permohonan Informasi', contactUs: 'Hubungi Kami', admin: 'Masuk Admin', contact: 'Kontak', sendVia: 'Kirim pesan lewat', form: 'formulir kami', rights: 'ADV Solution – Altair Deneb Vega. Hak cipta dilindungi.', mapTitle: 'Lokasi ADV Solution' },
  a11y: {
    open: 'Aksesibilitas', title: 'Pengaturan aksesibilitas', close: 'Tutup', textSize: 'Ukuran teks', smaller: 'Perkecil teks', larger: 'Perbesar teks', colors: 'Kontras & warna',
    normal: 'Normal', high: 'Kontras tinggi', mono: 'Monokrom', neg: 'Negatif', sepia: 'Sepia', pucat: 'Pucat', sat: 'Saturasi tinggi',
    extra: 'Fitur tambahan', ul: 'Sorot tautan', mo: 'Hentikan animasi', fn: 'Font mudah dibaca', ls: 'Jarak teks', hi: 'Sembunyikan gambar', speak: 'Bacakan halaman', reset: 'Atur ulang pengaturan',
  },
  notFound: { title: 'Halaman tidak ditemukan', text: 'Alamat yang Anda tuju tidak tersedia atau sudah dipindahkan.', home: 'Kembali ke beranda' },
};

export type Dict = typeof id;

const en: Dict = {
  meta: { title: 'ADV Solution – Altair Deneb Vega', description: 'Your digital partner for portfolio websites, company profiles, functional systems, and e-commerce.' },
  nav: { skip: 'Skip to content', main: 'Main menu', openSub: 'Open {name} submenu', lang: 'Language', home: 'Home', profil: 'Profile', informasi: 'Public Information', layanan: 'Services', publikasi: 'Publications', breadcrumb: 'Breadcrumb', menu: 'Menu',
    search: 'Search', searchTitle: 'Find publications, articles, or other information', searchPh: 'Type a keyword…', searchBtn: 'SEARCH', close: 'Close', openMenu: 'Open menu', closeMenu: 'Close menu', langLabel: 'Choose language', viewAll: 'View all', learnMore: 'Learn more',
    langNames: { id: 'Bahasa Indonesia', en: 'English' },
    intro: { profil: 'Get to know ADV Solution: who we are, where we are headed, and how we work.', informasi: 'Public documents and information open to everyone.', layanan: 'Website solutions for your digital needs.', publikasi: 'The latest news, articles, and announcements from us.' },
  },
  sub: {
    profil: { perusahaan: 'Company Profile', visi: 'Vision & Mission', struktur: 'Organization Structure', tupoksi: 'Duties & Functions' },
    informasi: { semua: 'All Information', berkala: 'Periodic Information', sertamerta: 'Immediate Information', setiapsaat: 'Always-Available Information', kebijakan: 'Policies', permohonan: 'Information Request' },
    layanan: { semua: 'All services' },
    publikasi: { semua: 'All Publications', Berita: 'News', Artikel: 'Articles', Pengumuman: 'Announcements' },
  },
  home: {
    lead: 'ADV Solution builds websites that guide your business, just as the three stars of the Summer Triangle guide sailors.',
    ctaServices: 'View services', ctaAbout: 'About us',
    altair: 'Agility. We move fast from idea to a live website.',
    deneb: 'Resilience. Strong, secure systems ready to grow with you.',
    vega: 'Clarity. Bright, clear designs that visitors understand easily.',
  },
  contact: { title: 'Contact us', sub: 'Tell us what you need. We will reply by email.', name: 'Name', email: 'Email', message: 'Message', send: 'Send message', sending: 'Sending…', ok: 'Thank you, your message has been sent.', errInvalid: 'Please check your entries. The message must be at least 10 characters.', errRate: 'Too many messages. Please try again later.', errFail: 'Message could not be sent. Please try again.' },
  profil: {
    title: 'Profile', sub: 'Who we are and how we work.',
    tabs: { perusahaan: 'Company profile', visi: 'Vision and mission', struktur: 'Organization structure', tupoksi: 'Duties and functions' },
    aboutTitle: 'About ADV Solution',
    about: 'ADV stands for Altair, Deneb, and Vega, the three bright stars that form the Summer Triangle. We provide website solutions for individuals, small businesses, and companies that want to look professional in the digital world. [Fill in your company history and data.]',
    visionTitle: 'Vision', vision: 'To be the most trusted digital partner in helping Indonesian businesses shine online.',
    missionTitle: 'Mission', missions: ['Build websites that are fast, beautiful, and easy to manage.', 'Provide honest and transparent service.', 'Keep learning and innovating.'],
    roles: { ceo: 'Chief Executive Officer', tech: 'Technology Manager', design: 'Design Manager', service: 'Service Manager', dev: 'Development Team', creative: 'Creative Team', support: 'Support Team' },
    namePh: '[Name]',
    duties: {
      tech: { t: 'Technology', d: "Build, maintain, and secure all of our clients' website systems." },
      design: { t: 'Design', d: "Design looks and user experiences that match each client's identity." },
      service: { t: 'Services', d: 'Handle consultation, quotations, and after-sales support.' },
    },
  },
  info: {
    title: 'Public Information', sub: 'Documents and information open to everyone.', empty: 'No information has been published yet.',
    open: 'Open document →', updated: 'Updated {date}',
    requestTitle: 'Information request', requestText: "Need information that isn't available here? Submit a request through our form.", requestCta: 'Submit a request',
    groups: { 'Informasi Berkala': 'Periodic Information', 'Informasi Serta Merta': 'Immediate Information', 'Informasi Setiap Saat': 'Always-Available Information', Kebijakan: 'Policies' },
  },
  svc: {
    title: 'Services', sub: 'Our main services for your digital needs.', empty: 'No services to show yet.', details: 'View details →',
    back: '← Back to services', price: 'Price', estimate: 'Estimated time', features: 'Features', stages: 'Stages',
    tabOverview: 'Overview', tabFeatures: 'Features', tabWorkflow: 'Workflow', tabsLabel: 'Service details',
    nFeatures: '{n} features', nSteps: '{n} steps',
    ctaTitle: 'Interested in this service?', ctaText: 'Tell us what you need and we will reply by email.', ctaBtn: 'Get in touch', others: 'Other services',
    prefill: 'Hello, I am interested in the {name} service. ', crumb: 'Service details',
  },
  pub: {
    title: 'Publications', sub: 'The latest news, articles, and announcements from us.',
    searchPh: 'Search titles or content…', searchLabel: 'Search publications', clear: 'Clear search', filter: 'Category filter', all: 'All',
    readMore: 'Read more →', noSummary: 'No summary yet.', empty: 'No publications yet.', noMatch: 'No publications match your search.', reset: 'Reset filters',
    count: '{n} publications', countOf: '{n} of {m} publications', showing: 'showing {a}–{b}', prev: 'Previous page', next: 'Next page', page: 'Page {n}', pagesLabel: 'Publication pages',
    back: '← Back to publications', noBody: 'This article has no content yet.', idOnly: 'This article is available in Indonesian only.',
    cats: { Berita: 'News', Artikel: 'Articles', Pengumuman: 'Announcements' },
  },
  footer: { tagline: 'Altair Deneb Vega. Your digital partner for portfolio websites, company profiles, functional systems, and e-commerce.', follow: 'Follow us', menu: 'Menu', links: 'Links', privacy: 'Privacy Policy', request: 'Information Request', contactUs: 'Contact Us', admin: 'Admin Login', contact: 'Contact', sendVia: 'Send a message through our', form: 'contact form', rights: 'ADV Solution – Altair Deneb Vega. All rights reserved.', mapTitle: 'ADV Solution location' },
  a11y: {
    open: 'Accessibility', title: 'Accessibility settings', close: 'Close', textSize: 'Text size', smaller: 'Decrease text size', larger: 'Increase text size', colors: 'Contrast & colors',
    normal: 'Normal', high: 'High contrast', mono: 'Monochrome', neg: 'Negative', sepia: 'Sepia', pucat: 'Muted', sat: 'High saturation',
    extra: 'Extra features', ul: 'Highlight links', mo: 'Stop animations', fn: 'Readable font', ls: 'Text spacing', hi: 'Hide images', speak: 'Read page aloud', reset: 'Reset settings',
  },
  notFound: { title: 'Page not found', text: 'The page you are looking for does not exist or has been moved.', home: 'Back to home' },
};

const dictionaries: Record<Locale, Dict> = { id, en };
export const getDict = (locale: Locale): Dict => dictionaries[locale];
export const fmt = (s: string, v: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));
