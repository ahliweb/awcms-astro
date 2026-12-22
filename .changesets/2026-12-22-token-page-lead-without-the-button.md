---
bump: patch
tipe: perbaikan
dampak: publik
---

# Paragraf pembuka halaman token buletin tidak lagi menyuruh menekan tombol yang tidak ada

Halaman konfirmasi dan halaman berhenti berlangganan dibuka dengan kalimat "tekan tombol di bawah". Tombolnya hanya tampil bila JavaScript hidup dan tautannya membawa kode. Tanpa JavaScript, atau dari tautan yang terpotong, pembaca disuruh menekan tombol yang tidak ada di layar.

- Paragraf pembuka kini benar di setiap keadaan: "Satu langkah terakhir untuk memastikan alamat ini memang milik Anda." dan "Halaman ini untuk berhenti menerima buletin. Kami tidak menanyakan apa pun yang lain." Katalog Inggris ikut diubah.
- Deskripsi halaman untuk mesin pencari dan pratinjau tautan memakai kalimat yang sama, jadi ikut berubah.
- Situs turunan yang menimpa `buletin.konfirmasi.deskripsi` atau `buletin.berhenti.deskripsi` memeriksa kalimatnya sendiri.
- Uji katalog menolak kata "tombol" atau "button" di kedua kalimat itu, dan gerbang peramban memeriksanya di halaman yang tampil, tanpa JavaScript dan tanpa kode.
