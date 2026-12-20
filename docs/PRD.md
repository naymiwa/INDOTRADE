# PRD - NusaSource (PADECO 2026)

## Problem Statement

- Buyer luar negeri butuh bahan spesifik (rotan, tekstil, dll) tapi belum ada cara instan mencocokkan ke produsen yang tepat
- Model broker manual (contoh: Saudara AI) terbukti ada demand ($900rb+ untuk 40+ brand dalam 5 bulan) tapi tetap bottleneck manusia per-order
- UMKM/produsen export-ready sering tidak terlihat buyer luar negeri
- Business matching Kemendag: hanya 410 event, 773 UMKM (Jan–Jul 2025) — kecil dibanding total UMKM Indonesia
- InaExport fokus bantu UMKM riset pasar ekspor (arah keluar), bukan menjawab kebutuhan buyer asing real-time (arah masuk)
- Gap: belum ada alat chat-based, real-time, on-demand 24/7 yang mencocokkan buyer ke produsen

*Diagram: Dari chat buyer sampai RFQ terkirim ke supplier yang tepat (alur produk · 5 langkah, 1 human checkpoint)*

Satu alur: dari chat buyer sampai RFQ terkirim ke supplier yang tepat, dengan satu titik persetujuan manusia (human-in-the-loop) sebelum RFQ dikirim.

## Target Users

- **Buyer** — importir/pembeli luar negeri yang butuh bahan baku atau produk jadi dari Indonesia (contoh: brand F&B butuh kopi origin, produsen furniture butuh kayu jati, distributor tekstil butuh kain OEM)
- **Supplier/Produsen** — produsen & UMKM Indonesia yang sudah export-ready (siap kuantitas, punya legalitas dasar), lintas kategori: kopi, rempah, kerajinan, tekstil, furniture, komponen logam, dll.

## MVP Features

Scope dibatasi supaya kebangun dan kedemoin dalam waktu lomba — fokus pada inti pembeda (AI matching), bukan marketplace lengkap.

**Masuk MVP:**

1. Chat interface untuk buyer — input kebutuhan dalam bahasa natural (contoh: “butuh rotan grade A buat furniture outdoor, 500 kg/bulan”).
2. Ekstraksi kebutuhan via LLM — parsing kalimat natural jadi struktur data (kategori bahan, kuantitas, spesifikasi, preferensi lokasi), bukan keyword matching.
3. Matching engine — semantic search (embedding) atas deskripsi produsen + filter struktural (kapasitas, lokasi), dijalankan ke dataset UMKM yang dikurasi (bukan scraping massal).
4. Hasil matching disertai alasan — LLM menjelaskan kenapa produsen itu direkomendasikan (cocok kuantitas, sertifikasi, lokasi), bukan sekadar daftar nama.
5. Profil pendaftaran UMKM sederhana — form kapasitas produksi, legalitas dasar, foto produk, kontak; status “profil lengkap” jadi sinyal kepercayaan awal (bukan verifikasi pihak ketiga penuh).
6. (Jika waktu cukup) Fitur simpan/kontak produsen dari hasil chat — simulasi langkah “intro”, bukan transaksi penuh.
7. AI auto-draft RFQ — dari data chat yang sudah diekstrak (bahan, kuantitas, spesifikasi, tujuan pengiriman, tenggat waktu), sistem langsung menyusun draft RFQ (Request for Quotation) siap dikirim ke produsen terpilih, tanpa buyer menulis ulang dari nol.

**Sengaja di luar MVP (disebut sebagai roadmap ke juri, bukan dibangun sekarang):** payment/escrow, manajemen logistik & dokumen ekspor, verifikasi pihak ketiga formal, riwayat review asli (butuh waktu terkumpul).

## Competitor Analysis & Competitive Advantage

- **Saudara AI** (YC): broker AI yang menghubungkan brand Amerika dengan pabrik Indonesia, sourcing $900rb+ untuk 40+ brand dalam 5 bulan — pembanding terdekat

| Aspek | Saudara AI | NusaSource (kita) |
| --- | --- | --- |
| Model | Broker manusia dibantu AI (full-service: spek, QC, timeline dikelola tim mereka) | AI chat self-serve: buyer deskripsikan kebutuhan, langsung dapat daftar produsen cocok |
| Produsen yang dijangkau | Pabrik/manufaktur skala menengah-besar yang sudah mapan | UMKM kecil-menengah, termasuk long-tail oleh-oleh khas & kerajinan yang jarang dilirik broker besar |
| Kecepatan | Tergantung tim broker, proses hari–minggu per order | Instan, hitungan detik/menit lewat chat |
| Skalabilitas | Dibatasi jumlah staf broker (model jasa) | Scalable, AI jalan 24/7 tanpa nambah headcount |
| Biaya ke UMKM | Tidak gratis masuk ekosistem mereka (broker pilih sendiri mitra pabrik) | Terbuka untuk UMKM kecil mendaftar & tampil, biaya masuk rendah/gratis di tahap awal |
| Kekuatan utama | Trust & eksekusi end-to-end (QC, logistik, manajemen proyek) | Jangkauan lebih luas ke UMKM mikro + kecepatan pencarian |
| Kelemahan (vs kita) | Bottleneck manusia, mahal, lambat untuk scale ke ribuan UMKM | Di tahap MVP belum punya lapisan trust/eksekusi selengkap broker manusia |
| RFQ / Spec Sheet | Spec sheet dibuat & dikunci oleh tim broker sebagai bagian proses terkelola (bukan swalayan buyer) | AI auto-draft RFQ dari hasil chat; buyer kirim sendiri ke produsen terpilih (self-serve, tanpa menunggu tim) |

- Kekuatan Saudara AI: trust & eksekusi end-to-end (QC, logistik, manajemen proyek)
- Kekuatan kita: jangkauan lebih luas ke UMKM/produsen export-ready skala kecil-menengah + kecepatan pencarian + biaya rendah
- Kelemahan kita (saat ini): belum ada lapisan trust/eksekusi selengkap broker manusia — masuk roadmap pasca-MVP
- Posisi: kita main di lapisan discovery & matching yang cepat dan murah, bukan full-service brokerage
- Potensi tumpang tindih: draft RFQ otomatis ini mirip proses spec sheet di Saudara AI — bedanya, punya kita self-serve & instan (buyer generate & kirim sendiri dari chat), punya mereka dikerjakan/dikunci tim broker sebagai bagian layanan terkelola. Perlu dijaga narasinya supaya nggak dibaca juri sebagai “cuma versi self-serve dari fitur yang sama”.

## Success Metrics

- Jumlah query buyer yang berhasil dapat minimal 1 match relevan
- Rata-rata waktu dari input chat sampai hasil matching muncul
- Jumlah penyedia (produsen/UMKM) dengan profil lengkap
- Akurasi ekstraksi kebutuhan (bahan, kuantitas, spesifikasi tertangkap benar)
- Skor relevansi hasil matching (dinilai manual/juri saat demo)
- Jumlah kategori produk yang ter-cover di dataset demo
