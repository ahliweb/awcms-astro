---
bump: patch
tipe: perbaikan
dampak: publik
---

# Teks berwarna aksen terbaca di kedua tema

Tujuh aturan CSS menulis teks dengan `--accent-primary`. Di tema terang kontrasnya 3,57 sampai 4,10∶1, di bawah 4,5∶1 yang diminta WCAG 2.2 AA (kriteria 1.4.3). Yang paling sering terlihat: "Baca kanal" dan jumlah artikel di kartu beranda, dan "Baca selengkapnya" di kartu artikel. Gerbang peramban tetap hijau, karena axe tidak bisa menilai teks di bawah kilau kartu yang bergerak.

- Ketujuhnya memakai `--accent-hover`, warna yang sudah dipakai tautan biasa: paling rendah 5,17∶1 di tema terang dan 5,67∶1 di tema gelap. Garis, latar, dan tombol tidak berubah.
- `bun test` menolak aturan yang menulis teks dengan `--accent-primary`. Situs turunan yang memakainya untuk teks menggantinya dengan `--accent-hover`.
- Gerbang peramban membaca setiap halamannya sekali lagi tanpa animasi, di kedua tema, ditambah menu bahasa yang terbuka dan kartu di bawah kursor.
- Dokumen desain memuat tabel token teks mana yang boleh dipakai di permukaan mana.
