---
bump: patch
tipe: perbaikan
dampak: internal
---

# Gerbang graf tidak lagi menghitung skill yang dikecualikan dari graf

`.graphifyignore` mengecualikan `.claude/skills/pengetahuan-ringkas/`, jadi berkas skill itu tidak akan pernah masuk graf. `audit:graf` tetap menghitungnya sebagai satu berkas baru pada setiap run, sehingga batas 40 berkas sebenarnya 39. Direktori itu kini di luar hitungan, dan batas 40 tidak berubah.

- Skill lain di `.claude/skills/` tetap dihitung.
