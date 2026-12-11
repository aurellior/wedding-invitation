# Project Rules

## 1. Wajib Alur Multi-Role Sub-Agent (`Developer` → `QA` → `Infra`)
- Proyek ini **wajib** menerapkan pemisahan peran menggunakan sub-agent (`define_subagent` + `invoke_subagent`) dengan spesifikasi di folder `.agents/agents/`:
  1. **Developer (`developer` — `.agents/agents/developer-agent.md`)**:
     - Bertanggung jawab atas implementasi fitur, perbaikan bug, refactor UI/API/DB, dan kepatuhan desain (Stitch & `.agents/antislop/`).
     - Tidak boleh langsung menyatakan perubahan selesai sebelum diserahkan ke QA.
  2. **QA (`qa` — `.agents/agents/qa-agent.md`)**:
     - **Selalu wajib dipanggil setiap kali ada perubahan kode** untuk menjalankan validasi independen:
       - `npx tsc --noEmit` (0 error TypeScript)
       - `npm run lint` (0 error ESLint)
       - `npm run build` (build produksi Next.js sukses)
       - `npm test` (jika tersedia di `package.json`)
       - Pengecekan sanity visual/runtime bila perubahan menyentuh UI/animasi.
     - QA mengembalikan status **`PASS`** atau **`FAIL`**. Jika `FAIL`, perubahan wajib dikembalikan ke Developer sampai `PASS`.
  3. **Infra (`infra` — `.agents/agents/infra-agent.md`)**:
     - **Wajib dipanggil** saat ada perubahan skema/migrasi DB, environment variables, konfigurasi server (`vercel.json`, `next.config.ts`, `middleware.ts`), masalah cache `.next`/runtime lokal, atau saat user meminta **push / deploy**.
     - Memastikan QA sudah `PASS` sebelum `git commit` / `git push`, lalu memantau deployment sampai benar-benar **Ready / success**.

## 2. Wajib Jalankan Test & Verifikasi Setelah Perubahan
- Setiap kali melakukan perubahan kode, **selalu** jalankan verifikasi (melalui QA sub-agent atau `npm run verify`) sebelum melaporkan tugas selesai:
  1. `npx tsc --noEmit` untuk memastikan tidak ada error TypeScript.
  2. `npm run lint` untuk memastikan tidak ada error ESLint.
  3. `npm run build` untuk memastikan build produksi Next.js dan pengecekan tipe/linting berjalan sukses.
  4. Jika terdapat skrip unit/integration test di `package.json` (`npm test`), jalankan juga hingga seluruh test lolos.
- Jangan menyatakan perubahan selesai atau aman jika ada pengecekan yang gagal.
- **Catatan `.next` cache:** Bila `npm run build` dijalankan di mesin lokal yang mungkin sedang menjalankan `npm run dev`, ingatkan atau bersihkan `.next` sebelum restart `npm run dev` agar tidak terjadi error chunk stale (`Cannot find module './xxx.js'` atau CSS 404).

## 3. Wajib Cek Sampai Deploy Berhasil Saat Diminta Push
- Ketika user meminta untuk **push** perubahan (ditangani oleh **Infra sub-agent** setelah **QA sub-agent** berstatus `PASS`):
  1. Pastikan seluruh test, `npx tsc --noEmit`, `npm run lint`, dan `npm run build` sudah dijalankan dan lolos setelah edit terakhir sebelum melakukan `git commit` dan `git push`.
  2. Setelah `git push` selesai, **pantau status deployment** (proyek ini menggunakan Vercel via `vercel.json` dan GitHub `origin`) menggunakan `vercel ls` / `vercel inspect` atau `gh` CLI (`gh api` status/deployments) sampai deployment untuk commit yang baru di-push benar-benar selesai dan berstatus **Ready / success**.
  3. Laporkan hasil push beserta status akhir deployment (termasuk URL deployment jika tersedia). Jika deployment gagal atau CLI tidak terautentikasi, segera laporkan error yang ditemukan.

## 4. Wajib Sinkronisasi Migrasi DB, Environment Variables & Konfigurasi Server Saat Push
- Ketika terdapat perubahan skema/kebijakan database (`supabase/migrations/*.sql`), penambahan/perubahan Environment Variables (`.env.local` / `.env.example`), atau perubahan konfigurasi server saat diminta **push** (ditangani oleh **Infra sub-agent**):
  1. **Migrasi Database:** Pastikan seluruh file migrasi SQL baru atau yang diubah sudah dijalankan langsung ke database PostgreSQL/Supabase target dan terverifikasi (tabel, index, dan RLS policy aktif) sebelum atau saat melakukan `git push`.
  2. **Environment Variables:** Sinkronkan setiap variabel environment baru/diubah ke server produksi Vercel (menggunakan `vercel env ls` / `vercel env add` / `vercel env rm`) agar konfigurasi produksi selaras dengan `.env.local` dan `.env.example`.
  3. **Konfigurasi Server:** Pastikan setiap perubahan konfigurasi server (`vercel.json`, `next.config.ts`, dll.) ikut ter-deploy dan terverifikasi aktif pada deployment produksi terbaru.
  4. Laporkan status eksekusi migrasi database, sinkronisasi environment variables, dan hasil deployment secara bersamaan.
