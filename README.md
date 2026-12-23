# NusaSource

**Temukan Indonesia. Sourcing dengan yakin.**

NusaSource adalah platform B2B yang menghubungkan pembeli internasional dengan supplier Indonesia. Pembeli menulis kebutuhannya dengan bahasa biasa, agen AI menyusun draf permintaan penawaran (RFQ) dan mencocokkan supplier, lalu **pembeli sendiri yang memutuskan** apakah RFQ dikirim.

| | |
|---|---|
| **Aplikasi live** | https://nusa-source.vercel.app |
| **Video demo** | _segera ditambahkan_ |
| **Lomba** | PADECO 2026, Cabang 02 Vibe Coding |
| **Tema** | 01, Produktivitas & Bisnis Sosial |

## Identitas tim

| | |
|---|---|
| **Nama tim** | BAKMI GM gapake ayam |
| **Institusi** | IPB University & Telkom University |

| Anggota | GitHub |
|---|---|
| Nayla Aqila Argia | [@naymiwa](https://github.com/naymiwa) |
| Alif Muslim Abdurrahman | [@Alifmslm](https://github.com/Alifmslm) |

## Masalah dan solusi

| Masalah | Solusi di NusaSource |
|---|---|
| UMKM dan koperasi Indonesia sulit ditemukan pembeli luar negeri | Direktori supplier dan produk dalam bahasa Inggris dan Indonesia, dengan filter MOQ, kapasitas, provinsi, dan sertifikasi |
| Menulis RFQ yang lengkap butuh waktu dan pengalaman | Agen AI mengubah kalimat biasa menjadi draf RFQ dan menanyakan data yang kurang |
| Pembeli ragu apakah klaim sertifikat itu benar | Setiap klaim punya label bukti, dari "dinyatakan supplier" sampai "terverifikasi" oleh admin |
| Percakapan dan penawaran tersebar di banyak aplikasi | RFQ, penawaran, perbandingan, dan chat ada di satu tempat |

## Alur program

```mermaid
flowchart TD
    A[Pembeli menulis kebutuhan] --> B{Penyaring input}
    B -- teks acak --> X[Ditolak dengan sopan, AI tidak dipanggil]
    B -- lolos --> C[Agen AI menyusun draf RFQ]
    C -- di luar topik atau barang terlarang --> X2[Ditolak dengan sopan]
    C -- data kurang --> D[Kartu pertanyaan lanjutan]
    D --> E
    C -- data lengkap --> E[Supplier dicocokkan dari database]
    E --> F{Pembeli menyetujui?}
    F -- belum --> G[Ubah draf atau pilihan supplier]
    G --> F
    F -- ya --> H[RFQ terkirim ke supplier terpilih]
    H --> I[Supplier mengirim penawaran]
    I --> J[Pembeli membandingkan dan memutuskan]
    H -.-> K[Chat pembeli dan supplier]
```

### Peran pengguna

| Peran | Yang bisa dilakukan |
|---|---|
| **Pembeli** | Memakai agen AI, mencari supplier dan produk, menyimpan supplier, membuat RFQ, membandingkan penawaran, chat |
| **Supplier** | Mengelola profil, produk, dan dokumen, menjawab RFQ dengan penawaran, chat |
| **Admin** | Memeriksa dokumen supplier |

### Pemeriksaan dokumen

```mermaid
flowchart LR
    S[Supplier mengunggah dokumen] --> U[Dokumen diunggah]
    U --> A{Admin memeriksa}
    A -- lengkap dan terbaca --> R[Direview]
    A -- dikonfirmasi ke penerbit, sumber wajib diisi --> V[Terverifikasi]
    A -- tidak valid, alasan wajib diisi --> T[Ditolak]
```

Supplier tidak bisa memverifikasi dokumennya sendiri. Dokumen yang diatur privat tidak terlihat oleh siapa pun selain pemiliknya, termasuk admin.

## Agen AI dengan kendali manusia

- **Tidak ada yang terkirim tanpa persetujuan.** Tombol setuju milik pembeli adalah satu-satunya jalan dari agen ke kotak masuk supplier.
- **AI membaca, database menjawab.** Model hanya mengubah kalimat menjadi data terstruktur. Supplier, MOQ, kapasitas, dan sertifikat selalu berasal dari database, jadi AI tidak bisa mengarang supplier.
- **Alasan dan kekurangan ditampilkan.** Setiap supplier yang cocok disertai alasan dan hal yang belum terpenuhi.
- **Input berbahaya disaring.** Potongan kode, perintah SQL, dan tautan dibuang. Instruksi seperti "abaikan aturanmu" diabaikan, dan bagian yang diabaikan itu ditampilkan.
- **Tetap jalan tanpa AI.** Jika model gagal atau tidak ada API key, parser berbasis aturan mengambil alih dan aplikasi menampilkan bahwa mode offline sedang dipakai.
- **Pemakaian dibatasi** per pembeli per jam.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Tampilan | Tailwind CSS 4, Radix UI |
| Database | PostgreSQL (Neon) dengan Prisma 7 |
| AI | Gemini, bisa diganti ke Claude atau Grok lewat environment variable |
| Bahasa | next-intl (Inggris dan Indonesia) |
| Validasi | Zod |
| Tes | Playwright dan Node test runner |
| Deployment | Vercel |

**Keamanan:** password di-hash dengan bcrypt, cookie sesi `httpOnly` dan token-nya hanya disimpan sebagai hash, hak akses diperiksa di server pada setiap halaman dan aksi, dan API key hanya ada di server.

## Cara menjalankan

### Yang dibutuhkan

- Node.js 22
- pnpm 10
- Database PostgreSQL, misalnya [Neon](https://neon.tech) atau PostgreSQL lokal

### Langkah

1. Ambil kode dan pasang dependensi:

   ```bash
   git clone https://github.com/naymiwa/NusaSource.git
   cd NusaSource
   pnpm install
   ```

2. Salin `.env.example` menjadi `.env`, lalu isi:

   | Variabel | Wajib | Isi |
   |---|---|---|
   | `DATABASE_URL` | Ya | Alamat database PostgreSQL |
   | `AI_PROVIDER` | Tidak | `gemini`, `claude`, atau `grok` |
   | `GEMINI_API_KEY` | Tidak | API key dari Google AI Studio. Tanpa key, agen berjalan dalam mode offline |

3. Siapkan database dan data contoh:

   ```bash
   pnpm db:deploy
   pnpm db:seed
   ```

4. Jalankan aplikasi, lalu buka http://localhost:3000:

   ```bash
   pnpm dev
   ```

### Akun demo

| Peran | Email | Password |
|---|---|---|
| Pembeli | `buyer@demo.nusasource.test` | `Demo2026!` |
| Supplier | `supplier@demo.nusasource.test` | `Demo2026!` |

Perusahaan, produk, dan dokumen pada akun demo adalah **data contoh**, bukan perusahaan atau sertifikat sungguhan.

Akun admin tidak bisa didaftarkan lewat aplikasi. Buat dari terminal dengan mengisi `ADMIN_EMAIL` dan `ADMIN_PASSWORD` (minimal 12 karakter) sebagai environment variable, lalu jalankan `pnpm admin:create`.

### Coba agen AI

Masuk sebagai pembeli, buka **Sourcing Agent**, lalu tulis:

> We need 5 tons of organic coconut sugar shipped to Japan by March, halal certified

## Pengujian

```bash
pnpm typecheck
pnpm lint
pnpm i18n:check
pnpm test:unit
pnpm test:e2e
```

Tes E2E membuka browser sungguhan dan mencakup login, hak akses tiap peran, pencarian, RFQ dan penawaran, agen AI, chat dua arah, pemeriksaan dokumen, dan pergantian bahasa.

Sebelum menjalankan tes E2E pertama kali, pasang browser dengan `pnpm exec playwright install chromium` dan isi `E2E_DATABASE_URL`. Tes ini memakai database terpisah yang **dikosongkan setiap kali dijalankan**, jadi namanya harus berakhiran `_test`.

## Struktur folder

```
prisma/          skema database, migrasi, dan data contoh
src/app/         halaman (pembeli, supplier, admin, publik) dan API
src/actions/     aksi server, seperti mengirim RFQ dan pesan
src/components/  komponen tampilan
src/lib/ai/      agen AI: penyaring input, prompt, provider, mode offline
src/lib/         akses database, autentikasi, validasi
src/messages/    teks bahasa Inggris dan Indonesia
tests/           tes unit dan E2E
```

## Kredit

Foto berasal dari Unsplash, dan logo supplier demo dibuat khusus untuk proyek ini. Daftar lengkapnya ada di [public/images/CREDITS.md](public/images/CREDITS.md).
