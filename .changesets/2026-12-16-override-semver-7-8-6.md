---
bump: patch
tipe: dependency
dampak: internal
---

# Override semver ke 7.8.6 untuk menutup advisory audit

`bun audit --audit-level=low` gagal di `main` karena advisory moderat GHSA-rfgr-cjwv-66j6 (ReDoS pada penguraian rentang `semver` `>=7.0.0 <7.8.6`) lewat dependensi transitif. `overrides` kini memasang `semver` `^7.8.6` (versi mayor dan minor sama); tidak ada pengecualian audit yang ditambahkan.

- Hanya dependensi pengembangan transitif; tidak ada perubahan keluaran situs atau deployment.
