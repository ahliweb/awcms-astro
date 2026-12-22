---
bump: patch
tipe: dokumentasi
dampak: internal
---

# Orchestrator AI mulai dari tingkat 3 dan naik hanya lewat pemicu yang dicatat

Bagian orchestrator di `AGENTS.md` masih memakai susunan model Oktober, dengan model terkuat sebagai bawaan. Kini ia mengikuti standar lintas-portofolio internal yang berlaku (EKS-23, DL-201, DL-205): orchestrator mulai di tingkat 3 dari lima, dan setiap kenaikan mencatat pemicu serta buktinya.

- Dua berkas subagent di `.claude/agents/` mengikuti templat terbaru standar itu.
- Model sesi tetap pilihan pemilik.
