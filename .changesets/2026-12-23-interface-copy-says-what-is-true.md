---
bump: patch
tipe: perbaikan
dampak: publik
---

# Teks antarmuka hanya mengatakan yang benar

Semua teks antarmuka diperiksa terhadap kode, di kedua bahasa. Yang keliru diperbaiki:

- **Privasi.** Halaman itu mengatakan dua kunjungan tidak bisa dikaitkan. Situs ini memang tidak mengirim pengenal, tetapi CMS juga menerima alamat IP dan jenis peramban, dan dapat menyimpannya. Halamannya sekarang mengatakan itu. Halaman itu juga menyebut bahwa pengaturan aksesibilitas disimpan di peramban, bahwa buletin dapat dikirim lewat penyedia layanan surel, dan bahwa berhenti berlangganan perlu menekan tombol ([amandemen ADR-0044](../docs/adr/0044-what-a-page-view-may-cost-a-reader.md)).
- **Buletin.** Jawaban setelah mendaftar, mengonfirmasi, atau berhenti tampil dalam bahasa halaman. Sebelumnya selalu berbahasa Inggris ([amandemen ADR-0049](../docs/adr/0049-a-reader-may-subscribe-and-the-first-write-from-a-strangers-browser.md)). Permintaan yang gagal tidak lagi selalu disebut masalah koneksi.
- **Beranda.** "Informasi resmi", "yang bisa dipercaya", "ditinjau berkala", dan "tanpa form pengumpul data" dihapus: tidak ada yang mendukungnya, dan situs ini sendiri menyatakan bukan kanal resmi. Tanggal terbaru disebut "Terakhir diperbarui". Deskripsi bawaan dan data terstruktur menerangkan isi situs, bukan templatnya.
- **Pencarian.** Tanpa JavaScript, halaman itu menyarankan kategori dan tag, padahal tidak ada halaman yang mendaftarnya. Sekarang ada tautan ke peta situs.
- **Lainnya.** Angka di depan kata Inggris ("1 articles") diganti bentuk yang benar untuk satu dan banyak. Emoji di depan label dihapus karena ikut dibacakan pembaca layar. Catatan "bukan nasihat resmi" tidak lagi muncul di halaman pencarian dan halaman tautan buletin, yang tidak memuat nasihat apa pun.

Situs turunan yang mengubah katalognya sendiri perlu memeriksa kalimat yang sama di sana. Key `home.articleCount` dihapus; kartu kanal di beranda memakai `arsip.jumlah`.
