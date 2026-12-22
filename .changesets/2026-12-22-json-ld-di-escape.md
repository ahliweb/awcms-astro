---
bump: patch
tipe: perbaikan
dampak: publik
---

# Teks CMS tidak lagi bisa menutup blok JSON-LD

Judul, ringkasan, dan tanya jawab dari `awcms` ditulis ke blok JSON-LD tanpa meng-escape `<`. Teks yang memuat `</script>` menutup blok itu, dan sisanya dibaca peramban sebagai markup halaman. CSP menahan skripnya, tetapi tidak menahan tautan, formulir, atau gambar yang ikut masuk.

- Ketiga blok JSON-LD (halaman, breadcrumb, tanya jawab) kini lewat `serializeJsonLd`, yang meng-escape `<`, `>`, `&`, U+2028, dan U+2029. Isi yang dibaca mesin pencari tidak berubah.
- `tests/content-blocks.test.mjs` menolak nilai `set:html` di luar badan artikel dan `serializeJsonLd`.
