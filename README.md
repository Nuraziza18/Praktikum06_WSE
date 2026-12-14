# Praktikum 06 - Keamanan Dasar Web Service
Proyek lokal pendidikan, tidak layak dipublikasi tanpa hardening produksi.

## Persiapan
1. Node.js 24.x, npm, OpenSSL, VS Code.
2. `npm ci` atau `npm install express@5.3.0 swagger-ui-express@5.0.1 --save-exact`.
3. Salin `.env.example` menjadi `.env`, lalu isi rahasia sendiri.
4. Buat sertifikat lokal dengan perintah openssl pada modul (Langkah 3.3).
5. `npm run docs`, lalu `npm start`.
6. Akses `https://localhost:3443/docs` setelah memercayai sertifikat lokal.
7. Pengujian otomatis dari terminal kedua: `npm run testapi` (set `NODE_EXTRA_CA_CERTS` terlebih dahulu).

## Akun kelas
Username `admin` / `pembaca`; password dibaca dari `.env` dan tidak disimpan di kode.
Token opaque berlaku 15 menit, tersimpan di memori proses.

## Batas desain
Belum ada database, audit trail formal, secret manager, persistent sessions, rotasi kunci, rate limiting terdistribusi, atau PKI publik. Jangan commit `.env` dan private key.