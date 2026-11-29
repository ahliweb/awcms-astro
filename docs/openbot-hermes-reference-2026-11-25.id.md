🇮🇩 Bahasa Indonesia · 🇬🇧 [English (source)](openbot-hermes-reference-2026-11-25.md)

<!-- i18n-source-hash: sha256:52082df79c9adc98ac509bc68fd73df7d1a85eaa47df8b2274ec48f3769425c0 -->

[English (source)](openbot-hermes-reference-2026-11-25.md) · Bahasa Indonesia

# Evaluasi referensi OpenBot — AWCMS-Astro: event agent pada admin pengguna

## Metadata
- Version: v0.2.0
- Last updated: 2026-11-29
- Changeset: melengkapi riset dan spesifikasi #207 (kontrak event MOCK, rencana uji, UX sintetis, matriks bukti dan gap, status rujukan); hanya konsep, tanpa implementasi.
- Status: usulan riset; bukan ADR diterima, implementasi, atau approval gerbang (tidak ada keputusan Gerbang 9 atau 15). Semua pengenal di bawah (tipe event, field, ID uji) adalah **usulan**.
- Tracking: [#207](https://github.com/ahliweb/awcms-astro/issues/207) (ditutup saat dokumen ini di-merge, atas keputusan pemilik 2026-11-29: riset diterima sebagai usulan; implementasi apa pun menjadi isu baru setelah tinjauan dan Gate 9).
- Lokasi: tetap di `docs/` karena #207 dan draft PR sudah merujuk nama berkas ini; memindahkannya memutus rujukan. Riset berikutnya di `docs/research/`.

## Kesesuaian lokal
Lihat [batas realtime Bun](bun-realtime-client-boundary.id.md), ADR-0034/0038/0050, #123 dan AWCMS #1168/#1186. Public static; USER admin opsional dideklarasikan, tanpa SYSTEM admin, runtime agent atau modul backend baru.

Usulan proyeksi event: event_id, cursor, task_ref, state, timestamp, display_summary, approval_ref opsional. Tenant dan izin ditentukan server; tanpa nama channel bebas, data provider mentah atau secret. Polling terbatas sebagai fallback; SSE setelah kontrak upstream diterima; WS dua arah hanya bila diperlukan. AG-UI referensi pola event, bukan dependensi.

Mock pending/approved/denied/expired/error/cancelled, snapshot+cursor, reconnect aman, cancel dan preview aksi. Uji static invariant, route tak dideklarasi ditolak, tenant, auth basi, Origin/CSP, replay, XSS, aksesibilitas dan disconnected. SYSTEM admin, policy, outbox, provider dispatch tetap AWCMS; operasi host OMES. Tanpa endpoint/runtime, dependensi atau deployment baru.

## Bukti dan keputusan, 25 November 2026

| Sumber primer | Temuan | Keputusan |
|---|---|---|
| [LICENSE Nightly Labs](https://github.com/nightly-labs/openbot/blob/main/LICENSE), [README](https://github.com/nightly-labs/openbot/blob/main/README.md) | PolyForm Noncommercial 1.0.0; workspace agent, koordinasi tim, integrasi provider termasuk Hermes ACP | Referensi konsep saja; tidak menggunakan kode, binary, skill, aset atau layanan proprietary |
| [PolyForm](https://polyformproject.org/licenses/noncommercial/1.0.0) | Izin riset personal dibatasi tidak adanya rencana penerapan komersial | Jangan memasang/menguji software terbatas untuk pengembangan komersial tanpa izin terpisah |
| [CopilotKit LICENSE](https://github.com/CopilotKit/OpenBot/blob/main/LICENSE), [konfigurasi](https://github.com/CopilotKit/OpenBot/blob/main/docs/configuration.md), [arsitektur](https://github.com/CopilotKit/OpenBot/blob/main/docs/architecture.md) | Template MIT; Intelligence perlu lisensi atau project key; default browser luas mengizinkan aksi | Konsep saja; tolak default permisif dan ketergantungan Intelligence |
| [Hermes](https://github.com/NousResearch/hermes-agent), [Kanban](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/features/kanban.md) | Repositori MIT; learning, skills, agent persisten, durable board | Pertahankan integrasi upstream yang disetujui; verifikasi versi terpasang sebelum duplikasi |

Klaim lisensi tag lama bukan bukti hak pakai; tidak ada versi historis yang diimpor. Dokumentasi publik bukan bukti keamanan, kesiapan produksi atau performa. Tidak ada instalasi, benchmark atau audit kode di sini. Periksa lisensi pada commit immutable, dependensi, model, aset dan layanan sebelum adopsi.

## Referensi industri independen

| Referensi | Peran |
|---|---|
| [ACP](https://agentclientprotocol.com/get-started/introduction) | Siklus sesi agent/client, negosiasi kemampuan, izin, pembatalan; bukan mesin otorisasi |
| [AG-UI](https://docs.ag-ui.com/introduction) | Interaksi agent/user berbasis event; proyeksi bertipe dan disanitasi |
| [MCP security](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices) | Tool/konteks; cegah token passthrough, confused deputy, SSRF dan hasil tool berbahaya |
| [A2A](https://a2a-protocol.org/v1.0.0/) | Kolaborasi agent; identitas, audience, tujuan, expiry dan revokasi tetap wajib |
| [Temporal](https://docs.temporal.io/workflow-execution) | Referensi durable workflow, idempotensi dan rekonsiliasi; bukan keputusan dependensi |
| [OpenTelemetry GenAI](https://opentelemetry.io/docs/specs/semconv/gen-ai/) | Korelasi dan observabilitas; pin field stabil dan sanitasi |
| [OWASP Agentic Top 10 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/) | Pembajakan tujuan, penyalahgunaan tool/identitas, supply chain, eksekusi, poisoning, komunikasi, cascade failure, eksploitasi trust dan rogue agent |
| [NIST AI 600-1](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) | Govern, map, measure, manage |
| [OpenChain](https://openchainproject.org/get-started), [SPDX](https://spdx.dev/), [CycloneDX](https://cyclonedx.org/) | ISO/IEC 5230, 18974; inventaris lisensi dan SBOM |

Diakses 25 November 2026. Lisensi spesifikasi dan SDK berbeda; dokumen ini tidak menyetujui SDK. Pin revisi dan uji interoperabilitas sebelum usulan dependensi.

## Usulan kontrol lintas sistem (bukan implementasi)

- Default-deny pada server/host: principal, tenant/domain, capability, resource, purpose; output agent bukan otorisasi.
- Aksi berdampak tinggi: preview, digest immutable, approver independen, expiry singkat, persetujuan sekali pakai terikat actor/action/target/version; otorisasi ulang sebelum eksekusi, tolak mismatch/revokasi.
- Profil worker terisolasi, scope minimal read-only, secret terpisah, egress allowlist, budget, cancellation dan emergency stop. Dokumen, web, hasil tool, skills dianggap tidak tepercaya.
- State durable milik pemilik workflow: queued/running/waiting_approval/succeeded/failed/cancelled/unknown; lease/fencing, retry terbatas, idempotency key dan rekonsiliasi efek eksternal; tidak menjanjikan exactly-once eksternal.
- Usulan audit: event_id, correlation_id, actor_ref, tenant_ref, capability, resource_ref, policy_version, decision, approval_ref, outcome, waktu; metadata disanitasi; retensi sesuai kebijakan, tanpa kredensial, secret mentah atau chain-of-thought.
- Usulan memory/skill: provenance, review sesuai scope, expiry/revokasi dan regression test; hormati otoritas native runtime.
- Uji sebelum produksi: isolasi tenant, persetujuan basi/replay, injection pada tool, egress, crash/restart, retry bersamaan, cancellation, memory korup, recovery dan audit. Bedakan dokumen, mock, unit test, integrasi nyata dan produksi.

## Lisensi dan tata kelola

Arahan pemilik: implementasi mandiri dari konsep relevan, tanpa menyalin source code, ekspresi dokumentasi, branding, aset layar atau skill OpenBot. Catat spesifikasi fungsional orisinal, provenance, URL/versi/lisensi, pohon dependensi, hak penggunaan komersial, SBOM, notice dan pengecualian. MIT/Apache/BSD kandidat, bukan persetujuan otomatis; copyleft dan source-available wajib review. Jangan mengasumsikan hak paten atau merek. UU 28/2014 (khususnya Pasal 41 tentang ide/ekspresi) dan UU 27/2022 memerlukan review hukum/privasi kontekstual: [hak cipta](https://peraturan.bpk.go.id/Details/38690), [PDP](https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022).

Pemetaan kontrol: ISO/IEC 42001, 23894 (AI); 27001/27002/27005 (ISMS); 27017/27018 (cloud); 27034 (aplikasi); 27701 (privasi); 15408 (evaluasi sesuai scope); 20000-1 (layanan); ISO 22301 (kontinuitas); 5230/18974 (supply chain). Ini panduan, bukan sertifikasi. Tidak ada paket, runtime atau perubahan produksi sebelum ADR dan gerbang yang berlaku.

## Kontrak event MOCK untuk permukaan USER yang dideklarasikan (usulan)

Cakupan: layar yang dideklarasikan eksplisit sebagai permukaan admin USER (ADR-0034) untuk menampilkan progres pekerjaan agent yang sudah disanitasi. Ini mock untuk ditinjau, bukan endpoint. Dokumen ini tidak membuat rute, runtime, ledger, dependensi, atau deployment; sumber event nyata dan semua keputusan otorisasi tetap di backend `awcms` (ADR-0038). Bentuknya terinspirasi pola event bertipe dan snapshot dari dokumentasi AG-UI serta catatan arsitektur dan environment-auth T3 Code (lihat Status rujukan); ditulis ulang dari gagasan fungsionalnya saja.

### Amplop (semua field dibuat server, aman ditampilkan)

| Field | Arti | Aturan |
|---|---|---|
| `event_id` | Id unik opaque | Klien menghapus duplikat dengan id ini |
| `cursor` | Posisi opaque, berurutan menaik dalam satu stream | Klien tidak mengurai atau membuatnya |
| `type` | Salah satu himpunan tertutup di bawah | Tipe tak dikenal diabaikan dan dihitung, tidak ditampilkan mentah |
| `task_ref` | Rujukan tugas opaque | Tanpa pengenal provider atau host |
| `state` | `queued`, `running`, `waiting_approval`, `succeeded`, `failed`, `cancelled`, `expired`, `unknown` | `unknown` adalah state utama |
| `occurred_at`, `observed_at` | Waktu sumber dan waktu pengamatan server | Kebasian dihitung dari `observed_at` |
| `display_summary` | Teks polos singkat | Di-escape saat render; bukan HTML; panjang dibatasi |
| `capabilities` | Aksi yang ditawarkan untuk principal dan resource ini, mis. `cancel`, `approve`, `deny` | Hanya petunjuk tampilan; tidak ada berarti tidak ditawarkan |
| `approval_ref`, `approval_expires_at` | Ikatan persetujuan opsional | Hanya tampilan; backend memeriksa ulang saat eksekusi |
| `preview` | Teks, diff, atau ringkasan artefak aman (opsional) | Teks polos, ukuran dibatasi, tanpa markup, tanpa editor generik |

Tipe event tertutup (usulan): `snapshot`, `task.state_changed`, `task.progress`, `approval.requested`, `approval.resolved`, `approval.expired`, `notice` (tersanitasi), `stream.reset` (klien wajib mengambil ulang snapshot). Event tidak pernah membawa output agent mentah, chain-of-thought, payload provider, kredensial, daftar tenant, atau data principal lain.

### Snapshot, cursor, replay, reconnect

1. Saat dibuka atau setelah celah, klien mengambil **snapshot** terotorisasi berisi state saat ini dan `cursor`.
2. Klien lalu memakai event tepat setelah cursor itu. Event diterapkan idempoten menurut `event_id`; event yang cursor-nya tidak setelah yang terakhir diterapkan dibuang sebagai duplikat atau tidak berurutan.
3. Replay **terbatas** (jendela dan jumlah ditentukan server). Cursor di luar jendela dijawab `stream.reset`; klien mengambil ulang snapshot, tidak menebak.
4. Reconnect memakai backoff eksponensial berbatas dengan jitter, batas percobaan, dan status terputus yang terlihat. Setelah batas, UI berhenti mencoba dan menawarkan muat ulang manual.
5. Penolakan izin, tenant, atau Origin bersifat final untuk stream: tanpa loop coba ulang, pesan netral, tanpa petunjuk apakah tenant atau tugas lain ada.

### Tangga transport

| Langkah | Transport | Syarat |
|---|---|---|
| 1 | Polling terotentikasi terbatas atas snapshot dengan cursor | Fallback dan bawaan mock; batas bawah interval, jitter, jeda saat tab tersembunyi |
| 2 | Server-Sent Events | Hanya setelah kontrak backend diterima. Status upstream: komentar pada `awcms` #1168 mencatat ADR-0154 diterima dengan SSE lebih dulu pada proses Bun yang ada dan WebSocket tidak diterima. Teks ADR tidak dibuka saat pengambilalihan; anggap belum terverifikasi sampai dibaca |
| 3 | WebSocket | Hanya bila kebutuhan dua arah dibenarkan tertulis dan diterima upstream; progres satu arah tidak membenarkannya |

Aturan umum: tiket berumur pendek dan terikat audiens yang diperoleh lewat permintaan terotentikasi, tidak pernah token jangka panjang di URL atau query string; tenant diturunkan dari sesi, bukan nama channel dari klien; `Origin` diverifikasi; CSP `connect-src` dibatasi ke endpoint yang disetujui; batas koneksi dan payload. Otorisasi per perintah (approve, deny, cancel) dinilai backend untuk setiap perintah; `capabilities` hanya menyembunyikan atau menonaktifkan kontrol dan bukan otorisasi.

## Kasus UX sintetis (usulan)

Semua kasus memakai data rekaan dalam mock; tidak menyentuh sistem hidup.

| ID | Kasus | Perilaku yang diharapkan |
|---|---|---|
| UX-01 | Status basi (`observed_at` melewati ambang) | Tampilkan waktu "terakhir diperbarui" dan lencana basi; nonaktifkan persetujuan; tawarkan muat ulang |
| UX-02 | Status `unknown` atau sumber tak terjangkau | Teks netral "status tidak diketahui"; tidak pernah tampil sukses; tanpa aksi |
| UX-03 | Celah cursor atau `stream.reset` | Ambil ulang snapshot, umumkan secara sopan, pertahankan posisi pengguna |
| UX-04 | Reconnect setelah putus | "Menyambung ulang" dengan hitungan percobaan, lalu status terputus dengan coba ulang manual |
| UX-05 | Event duplikat | Diterapkan sekali, tanpa perubahan terlihat |
| UX-06 | Event tidak berurutan | Dibuang menurut aturan cursor; penghitung hanya di diagnostik |
| UX-07 | Aksi tidak ada di `capabilities` | Kontrol tidak ada, atau nonaktif dengan alasan; kontrol tersembunyi tidak memicu permintaan gagal |
| UX-08 | Aksi atau tipe event tidak didukung | Diabaikan aman; pemberitahuan umum bahwa layar tidak dapat menampilkannya |
| UX-09 | Persetujuan kedaluwarsa saat terbuka | Kontrol nonaktif, state `expired`, jalur minta ulang dijelaskan; pemeriksaan ulang backend tetap berwenang |
| UX-10 | Penolakan tenant atau Origin | Pesan netral final, tanpa coba ulang, tanpa enumerasi |
| UX-11 | Teks berbahaya (`<script>`, markup, karakter bidi, string panjang tanpa spasi) di ringkasan atau preview | Dirender sebagai teks inert, dipotong aman, tautan tidak aktif |
| UX-12 | Aksesibilitas | Perubahan status di live region polite tanpa merebut fokus; status dengan teks, bukan warna saja; operasi penuh dengan keyboard; fokus terlihat; reflow dan zoom; reduced-motion dihormati; ukuran target memadai; dialog persetujuan berlabel dengan fokus kembali |
| UX-13 | Tab lambat atau tersembunyi | Polling berhenti dan dilanjutkan dengan snapshot segar |

## Rencana uji (usulan, belum dijalankan)

| ID | Uji | Lapisan |
|---|---|---|
| T-01 | Halaman publik tetap statis tanpa UI agent, skrip, atau rujukan endpoint | Pemeriksaan hasil build |
| T-02 | Rute tak dideklarasikan untuk permukaan ini ditolak dan tidak ada di build | Inventaris rute |
| T-03 | Lintas tenant: principal tenant A tidak dapat membaca atau berlangganan tenant B, dengan galat netral yang identik | Uji kontrak backend (pemilik: `awcms`) |
| T-04 | Origin: `Origin` salah atau hilang ditolak untuk stream dan perintah; CSP `connect-src` memblokir lainnya | Backend dan browser |
| T-05 | Tiket: tiket kedaluwarsa, diputar ulang, audiens salah, dan bocor di URL ditolak; tanpa token jangka panjang di URL atau log | Backend dan pindai statis |
| T-06 | Reconnect: batas backoff, batas percobaan, tanpa thundering herd, ambil ulang snapshot setelah reset | Mock/unit |
| T-07 | Replay: lanjut dalam jendela tanpa celah; di luar jendela memberi `stream.reset`; duplikat dan urutan tertukar tertangani | Mock/unit |
| T-08 | XSS: korpus UX-11 dirender sebagai teks saja; tanpa `innerHTML`, tanpa skema URL berbahaya | Mock/unit dan browser |
| T-09 | Otorisasi per perintah: perintah dengan tampilan `capabilities` palsu atau basi ditolak backend | Uji kontrak backend |
| T-10 | Ikatan persetujuan: persetujuan kedaluwarsa, diputar ulang, aktor salah, atau target berubah ditolak | Uji kontrak backend |
| T-11 | Aksesibilitas: pemeriksaan axe otomatis tanpa pengecualian (ADR-0056) ditambah uji manual keyboard dan pembaca layar untuk UX-12 | Browser nyata |
| T-12 | Kebersihan payload: skema tidak dapat memuat output agent mentah, data provider, rahasia, atau chain-of-thought; field tak dikenal dibuang | Uji skema |
| T-13 | Terputus berjam-jam lalu pulih: state benar tanpa persetujuan basi | Mock/integrasi |

Bukti harus menyebut lapisan penghasil setiap hasil (dokumen, mock, unit, integrasi nyata, produksi); saat ini belum ada.

## Invarian dan kepemilikan

- Keluaran publik tetap statis secara bawaan; permukaan ini ada hanya bila dideklarasikan sebagai admin USER (ADR-0034). Tanpa layar SYSTEM admin atau owner, editor kode generik, remote shell, atau kebocoran ke rute publik.
- Repo ini tidak menambah backend, ledger event tahan lama, runtime agent, antrean, atau mesin otorisasi kedua (ADR-0038). Sumber event, keputusan kebijakan, persetujuan, outbox, dan dispatch provider milik `awcms`; operasi host milik pemilik host.
- Tanpa output agent mentah, rahasia provider, token jangka panjang di URL, atau nama tenant/channel dari klien.
- Runtime hanya Bun (ADR-0050); API browser `EventSource` atau `WebSocket` tidak menyiratkan runtime lain.
- Persetujuan dan preview mock hanya untuk permukaan USER yang dideklarasikan dan resource yang diterima.

## Matriks bukti dan gap

| Kriteria (#207) | Bukti di dokumen ini | Tingkat | Gap |
|---|---|---|---|
| Kontrak event mock | Amplop, tipe event, aturan snapshot dan cursor | Dokumen | Belum ditinjau pemilik `awcms`; tanpa artefak skema |
| Rencana uji tenant, Origin, reconnect, XSS, aksesibilitas | T-01 sampai T-13 | Dokumen | Belum ada yang dijalankan; uji backend milik `awcms` |
| Kasus UX sintetis | UX-01 sampai UX-13 | Dokumen | Belum ada mock; tanpa bukti kegunaan atau teknologi bantu |
| Tanpa penggunaan ulang kode, aset, skill, layanan; validasi terpisah dependensi | Batas lisensi di bawah; tanpa dependensi diterima | Dokumen | Dependensi Hermes dan protokol masih perlu validasi versi terpin |
| Invarian static dan USER; tanpa runtime, ledger, system admin ganda | Bagian Invarian | Dokumen | Diverifikasi dengan membaca ADR, bukan pemeriksaan otomatis untuk permukaan ini |
| Sumber event backend | `awcms` #1168 (ditutup, menurut komentarnya SSE lebih dulu) dan #1186 (terbuka, workspace baca-saja di SYSTEM admin, repo lain) | Status isu dibaca 2026-11-29 | Teks kontrak yang diterima, dan kecocokannya dengan permukaan USER, belum terverifikasi |

## Pekerjaan yang ada dan kepemilikan

- [#123](bun-realtime-client-boundary.id.md) (ditutup): batas konsumen realtime hanya Bun; dokumen ini memperluas kontrak sisi klien dan tidak menambah rute.
- `awcms` #1168 (ditutup): keputusan transport realtime; `awcms` #1186 (terbuka): workspace AI baca-saja di SYSTEM admin kanonis. Keduanya ada di repositori lain dan ditautkan, tidak diduplikasi; tidak ada isu fitur baru di sini.
- ADR-0034, ADR-0038, ADR-0050 serta catatan riset [carikbot-conversation-reference](carikbot-conversation-reference.id.md) dan [fastplaz-concepts](fastplaz-concepts.id.md) tetap berlaku. Temuan yang memengaruhi Gerbang 9 kembali ke langkah spesifikasi terkait; dokumen ini tidak mengubah status gerbang mana pun.

## Status rujukan (dibuka 2026-11-29)

"Dibuka" berarti halaman memberi respons sukses saat diminta; isi halaman dibaca hanya bila disebut, dan ringkasan bukan salinan mentah.

| Rujukan | Status |
|---|---|
| Repositori dan LICENSE Nightly Labs OpenBot | Dibuka; teks LICENSE diawali PolyForm Noncommercial 1.0.0 |
| Repositori dan LICENSE CopilotKit OpenBot | Dibuka; LICENSE MIT, hak cipta CopilotKit |
| Repositori Hermes Agent | Dibuka; klaim fitur dan lisensi tidak diverifikasi ulang di sini |
| OWASP Top 10 for Agentic Applications 2026 | Dibuka; isi daftar tidak diverifikasi ulang |
| OpenChain get-started | Dibuka; klaim cakupan tidak diverifikasi ulang |
| T3 Code `01_architecture.md` | Dibuka dan dibaca: server memegang eksekusi, kontrak bertipe, event tahan lama dengan proyeksi; klien berbasis kapabilitas |
| T3 Code `04_environment-auth.md` | Dibuka dan dibaca: sesi bercakupan, tiket socket berumur pendek agar token jangka panjang tidak di URL, pemeriksaan scope per RPC |
| LICENSE T3 Code | Dibuka dan dibaca: MIT, hak cipta T3 Tools Inc. |
| Dokumentasi AG-UI (`docs.ag-ui.com`, halaman events) | Dibuka; detail protokol dan lisensi SDK-nya belum diverifikasi |
| OpenTelemetry | Dibuka; konvensi GenAI tidak diverifikasi ulang pada revisi ini |

Belum terverifikasi saat pengambilalihan: kapabilitas native Hermes di luar halaman repositori, teks ADR-0154 di `awcms`, klaim keamanan, performa, atau kesiapan produksi proyek mana pun, dan kesimpulan hukum pada paragraf hukum Indonesia (perlu penasihat hukum). Pernyataan di atas yang bergantung pada hal tersebut ditandai atau dinyatakan sebagai usulan.

## Batas lisensi dan merek (tambahan)

Lisensi MIT T3 Code mengizinkan penggunaan kodenya sesuai syarat pemberitahuan; tidak memberi hak merek maupun hak atas layanan hosted atau relay. Tidak ada kode, aset, skill, prompt, atau teks dokumentasi T3 Code, OpenBot, SDK AG-UI, Hermes, atau pihak ketiga yang disalin atau diterima. Konsep dinyatakan ulang dengan kata dan nama field orisinal. Dokumen ini tidak memberi izin memakai nama apa pun untuk produk.

## Changelog
- v0.1.0 (2026-11-25): validasi dokumentasi publik, batas tanggung jawab, usulan uji.
- v0.2.0 (2026-11-29): kontrak event MOCK, rencana uji, kasus UX sintetis, invarian, matriks bukti dan gap, tautan pekerjaan yang ada, status rujukan, batas lisensi; klaim belum terverifikasi ditandai.
