---
bump: patch
tipe: perbaikan
dampak: internal
---

# CI menyimpan rekaman uji peramban yang gagal

Bila uji peramban gagal di CI, langkah berikutnya seharusnya menyimpan rekamannya selama tujuh hari. Rekaman itu tidak pernah tersimpan: foldernya berawalan titik, action pengunggahnya melewati berkas tersembunyi, dan pengaturannya membuat kegagalan itu tidak terlihat.

- Rekamannya sekarang tersimpan sebagai artefak `jejak-a11y` pada run yang gagal.
- Bila rekamannya tidak ada, CI memberi peringatan.
- `bun test` memeriksa ketiga syaratnya, termasuk bahwa folder di CI sama dengan folder yang ditulis Playwright.
