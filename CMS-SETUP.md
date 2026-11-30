# R•CODE CMS — Integrated Package

## Contents
- `rcode-main/` — static R•CODE website with Code Library and Prompt Library loading from the public Cloudflare Worker endpoints.
- `rcode-main/admin.html` — private admin dashboard entry page (login required).
- `rcode-main/assets/admin-cms.js` and `admin-cms.css` — CMS interface.
- `worker.js` — updated Cloudflare Worker source.

## Important: deploy the Worker update once
The current Prompt Library JSON is larger than 1 MB. The previous `/api/github/read` implementation used GitHub's JSON Contents response, which may not return the full content for large files. This package includes an updated Worker read route using GitHub's raw media type. It also validates catalog JSON and limits CMS writes to:
- `data/code-library.json`
- `data/prompt-library.json`

Replace the complete Cloudflare Worker script with the included `worker.js`, then Deploy. Keep existing secrets and KV binding; do not recreate them.

## Website deployment
Upload the contents of `rcode-main/` to the existing `nyretales/rcode` repository, preserving the existing root structure, then let Vercel deploy.

## Admin
Open `https://YOUR-RCODE-DOMAIN/admin.html`.
Sign in with the existing `ADMIN_PASSWORD` secret. The session token is held in `sessionStorage`, not localStorage. The dashboard can:
- Load both catalogs from the private CMS repository.
- Search and select catalog entries.
- Edit individual records as JSON.
- Add and delete entries.
- Import/export catalog JSON.
- Save the catalog to the private repository through the authenticated Worker API.

## Safety
The admin page is not linked from public navigation and is marked noindex, but the real protection is server-side authentication. Do not share the admin password or Worker secrets. The CMS currently has a single admin password; add rate limiting before treating it as hardened for production.


## Admin sebagai aplikasi (PWA)
`admin.html` bisa dipasang sebagai aplikasi desktop/HP. Hanya halaman admin yang bisa dipasang; situs publik tidak terpengaruh.
- File PWA: `admin.webmanifest`, `admin-sw.js`, `assets/admin-pwa.js`, `assets/icons/`.
- Pasang: buka `/admin.html` di Chrome/Edge → klik tombol **Pasang aplikasi** di pojok kanan atas (atau ikon pasang di address bar). Di Android: menu ⋮ → Instal aplikasi. Di iPhone: Share → Add to Home Screen.
- Login: di tab browser biasa token tetap di `sessionStorage`. Di aplikasi terpasang token disimpan di `localStorage` perangkat itu, jadi tidak perlu login setiap membuka ikon. Tombol **Keluar** menghapus token.
- Setelah mengubah `admin-cms.js` / CSS admin, naikkan nomor `VERSION` di `admin-sw.js` dan angka `?v=` di `admin.html`.

## Kategori multi-pilih (V1.7)
- Setiap item kini punya `categories` (array, boleh lebih dari 1; yang pertama = kategori utama). Field `category` tetap diisi dengan kategori utama agar kompatibel dengan data/Worker lama. Item lama yang hanya punya `category` tetap terbaca.
- Admin: kategori dipilih lewat chip (ketuk untuk pilih/batal), kategori baru ditambah lewat kolom "Kategori baru" + Enter/Tambah. Minimal 1 kategori.
- Halaman publik: filter kategori mencocokkan item jika salah satu kategorinya sama; kartu menampilkan maksimal 2 kategori (+N).
- Merapikan item lama: di daftar konten tekan **✦ Rapikan kategori**. Sistem menyarankan kategori tambahan berdasarkan judul, deskripsi, isi kode/prompt. Kategori lama dipertahankan, saran baru bergaris putus-putus, semua bisa dibatalkan sebelum **Terapkan & simpan** (memakai alur "Terapkan seluruh katalog", ada konfirmasi dan riwayat untuk pemulihan).
- Setelah deploy: naikkan cache admin (sudah: `admin-sw.js` v3, `?v=` css 4 / js 5). Pastikan Worker `/api/github/item` tidak membuang field `categories`; cek dengan menyimpan satu item lalu Refresh data.
