---
bump: patch
tipe: perbaikan
dampak: publik
---

# Artikel yang belum diterjemahkan menyebut bahasanya

Artikel tanpa terjemahan tampil dalam bahasa Indonesia di halaman Inggris. Markup-nya mengaku berbahasa Inggris, jadi pembaca layar melafalkannya dengan bunyi yang salah (WCAG 3.1.2).

- Judul, ringkasan, isi, syarat, langkah, biaya, dan tanya jawab artikel itu sekarang membawa `lang` bahasa aslinya, di halaman artikel dan di setiap daftar yang menampilkannya. Label halamannya tetap dalam bahasa halaman.
- `inLanguage` pada data terstruktur artikel itu menyebut bahasa teksnya.
- `bun run test:a11y` membuka artikel seperti itu, dan `bun test` menolak tempat baru yang mencetak judul atau ringkasan artikel tanpa `lang`.
