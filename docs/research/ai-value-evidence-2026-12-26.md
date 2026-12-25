# bukti nilai AI pada perubahan SSG dan UX

Version: v0.1.0  
Last updated: 2026-12-26  
Status: PROPOSED — F0/REF research; no runtime execution  
Changeset: initial evidence protocol and case  
Repository/base: `ahliweb/awcms-astro@16d4e868d3c694f59b86cea7698c6aaf246878d2`  
Issue: #291; related: #228, #164; ADR-0034, ADR-0038

## Tujuan dan ruang lingkup

Rumuskan kartu penerimaan perubahan halaman statis dengan kualitas dan biaya yang setara.

Riset sumber menunjukkan hasil AI sangat kontekstual (Peng 2023 dan METR 2025 berlawanan pada tugas/populasi berbeda; DORA 2025 observasional). Paparan pekerjaan bukan kehilangan pekerjaan (ILO 2025/ASEAN 2026). Karena itu tidak mengadopsi angka 10x, penghematan 90% atau kesimpulan PHK dari video sebagai target. Kartu bukti spesifik di bawah memakai standar lintas-portofolio internal tanpa menduplikasi catatan sensitif.

## Static delivery exercise

**English summary:** Compare accepted SSG/UX changes on a synthetic public site, preserving read-only build-time access and declared USER scope. Real-browser evidence is distinguished from static build evidence.

Use one accessible article/listing with fictional content and consistent layout/contract. Build baseline and candidate against identical synthetic read-only API fixture; validate route outputs, no secret/client token in generated assets, no unexpected SSR dependency, no write capability and no SYSTEM admin. Review responsive widths, keyboard focus/reading order, contrast, labels and no unintended overflow. Browser checks are separately recorded as actual browser, simulation or NOT RUN. Review performance with repeatable workload/browser configuration; no arbitrary target or Lighthouse guarantee.

Evidence: build output SHA | documented route/contract | token leakage negative check | accessibility/visual evidence | browser mode | reviewer | human time | cost basis | acceptance. A visually attractive but inaccessible or secret-leaking page is rejected. Use existing accessibility/anti-slop and CI requirements; no redesign or runtime change proposed.

## Protokol bukti (usulan, bukan gate baru)

Catat run_id, task class, AC, base/head SHA, fixture/contract version, provider/model/version dan effort (bila tersedia), waktu aktif manusia (planning/review/rework), waktu elapsed, CI/queue, biaya model estimasi dan billed aktual secara terpisah, retry/failure, hasil review serta evidence link. Jangan simpan prompt mentah, token rahasia, PII, isi pelanggan atau atribut penilaian individu. Unknown bukan nol; bedakan NOT RUN, FAIL, PASS, SKIPPED. 

Cost per accepted slice = total biaya yang sebanding dari seluruh percobaan (termasuk gagal, retry dan review) / jumlah slice yang diterima. Hitung hanya jika denominator > 0 dan cakupan diketahui. Laporkan estimasi dan aktual pada dua basis terpisah; rekonsiliasi dan FX bertanggal bila ada. Jangan hitung ulang komponen biaya yang sudah tercakup. Gunakan task cycle time; istilah deployment lead time hanya untuk deployment nyata.

Cocokkan kompleksitas, AC dan fixture pada baseline/candidate; tetapkan window, model, sampling, budget, kriteria penerimaan dan batas percobaan sebelum pilot disetujui. Review independen sebisa mungkin buta terhadap metode; catat selection bias dan learning effects. Keamanan, isolasi, kontrak dan gate wajib adalah hard reject, bukan skor yang dapat dikompensasi kecepatan. Hentikan jika ada risiko tinggi/insiden; tidak ada testing produksi. Baseline dua bulan atau unknown; belum ada target persentase atau penghematan. Jangan menciptakan eksperimen paralel jika pilot yang ada sudah mencakupnya.

Trace Goal -> AC -> Threat/control -> Contract/Data/Auth -> Issue -> Evidence -> Review -> Decision. ISO/IEC 27001, 27002, 27005, 27034, 27701 dan 42001 serta NIST SSDF/AI RMF dipakai sebagai referensi kontrol, bukan klaim sertifikasi. Minimasi data, access control, retensi dan review manusia mengikuti UU PDP/PP 71 dan kebijakan repo. Tidak mengubah governance, release atau status readiness.

## Acceptance criteria

Penerimaan berdasarkan contract, build, a11y dan visual review; no SSR drift; unknown jika real browser belum diuji.

Current evidence: source/repository inspection only; pilot NOT RUN, no measured savings, CI/review pending. Adoption, gate changes and production require separate approval. Rollback for this docs-only proposal is revert of its commit if merged in future; no migration or production impact.

## References (checked 2026-12-26)

- Peng et al. (2023), controlled HTTP-server task: https://arxiv.org/abs/2302.06590
- METR (2025), experienced open-source developers: https://arxiv.org/abs/2507.09089 ; 2026 methodological update: https://metr.org/blog/2026-02-24-uplift-update/
- DORA (2025), AI as organizational amplifier: https://dora.dev/research/2025/dora-report/
- ILO (2025), occupational exposure: https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure
- ILO (2026), ASEAN exposure brief: https://www.ilo.org/sites/default/files/2026-07/ILO%20Brief%20ASEAN%20AI%20v11%20clean.pdf
- NIST SSDF: https://csrc.nist.gov/projects/ssdf ; AI RMF GenAI profile: https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence
- ISO/IEC 42001:2023: https://www.iso.org/standard/42001 ; UU 27/2022: https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022 ; PP 71/2019: https://peraturan.bpk.go.id/Details/122030/pp-no-71-tahun-2019

## Changelog

- v0.1.0 (2026-12-26): initial research draft, no runtime change.
