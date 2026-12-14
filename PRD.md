## Pembaruan UI NaelTrack & Multi-Profil Anak (Nael & Mikha)

### 1. Penyederhanaan Header & Profile Switcher
- **Hapus Tombol Header:** Hilangkan tombol **`Panduan Busui`** dan **`Laporan DSA`** dari header atas.
- **Susunan Header Baru:**
  - Kiri: Logo aplikasi, judul `NaelTrack`, badge usia/fase anak aktif, dan nama lengkap anak aktif.
  - Kanan: **Profile Switcher** (pill toggle **`Nael`** | **`Mikha`**), tombol **Theme Toggle (Dark/Light)**, dan tombol **Settings (`⚙️`)**.
- **State Profil Aktif:** Simpan pilihan profil di `localStorage` (`naeltrack_active_profile`, default: `nael`) tanpa mengubah atau menghapus key `localStorage` log harian Nael yang sudah tersimpan.

---

### 2. Profil 1: Nael (`full-tracker`)
- **Identitas:** `Nael Ezra Sagara` • Lahir: `2026-12-08`.
- **Komponen Aktif:** Banner `Oper Shift`, Kartu Fase Mingguan (`Nael Hari Ini`), `Target Harian`, `Detektif Rewel`, `Peta Fase Interaktif (W1–W52)`, dan **Bottom Action Bar**.
- **Pembaruan Bottom Action Bar (5 Tombol):**
  - **Hapus** tombol **`Busui`** (serta bersihkan modal/panel Busui yang tidak lagi dipanggil).
  - **Pecah tombol menyusui menjadi 2 tombol terpisah (1-tap):** **`Nen Kiri`** dan **`Nen Kanan`**.
  - Urutan tombol dari kiri ke kanan: **`Nen Kiri`** | **`Nen Kanan`** | **`Pipis`** | **`Pup`** | **`Tidur`**.
  - Saat `Nen Kiri` di-tap, langsung catat log menyusui sisi `Kiri` dan perbarui teks *"Sisi berikutnya: Kanan"*. Saat `Nen Kanan` di-tap, langsung catat log menyusui sisi `Kanan` dan perbarui teks *"Sisi berikutnya: Kiri"* (tetap pertahankan skema penyimpanan log `localStorage` existing).

---

### 3. Profil 2: Mikha (`milestone-only`)
- **Identitas:** `Mikhayla Hanna Eleanor` • Lahir: `2024-09-18`.
- **Komponen yang Disembunyikan:** Saat profil `Mikha` aktif, sembunyikan Bottom Action Bar (`Nen Kiri`, `Nen Kanan`, `Pipis`, `Pup`, `Tidur`), banner `Oper Shift`, `Target Harian`, `Detektif Rewel`, dan `Peta Fase W1–W52`.
- **Komponen yang Ditampilkan:**
  1. **Kartu Usia & Fase Mikha Hari Ini:**
     - Hitung otomatis umur Mikha dari `2024-09-18` terhadap tanggal hari ini dalam format presisi `X Tahun Y Bulan Z Hari` (contoh per 14 Des 2026: `2 Tahun 2 Bulan 26 Hari`) beserta badge fase aktif (misal: *Fase Toddler • 24–30 Bulan*).
  2. **Peta Milestone Perkembangan Toddler (18 Bln – 5 Thn):**
     - Selector rentang usia interaktif: `18–24 Bln`, `24–30 Bln (Usia Sekarang)`, `30–36 Bln`, `3–4 Thn`, `4–5 Thn` (otomatis memilih rentang usia sesuai umur Mikha saat ini).
     - Setiap rentang usia menampilkan 3 bagian ringkas & terstruktur (mengacu standar Buku KIA / IDAI / CDC):
       - **Seharusnya Sudah Bisa (4 Pilar):** Bahasa & Komunikasi, Motorik Kasar, Motorik Halus & Kognitif, serta Sosial-Emosional & Kemandirian.
       - **Ide Stimulasi Harian:** 3–4 aktivitas praktis di rumah sesuai rentang usia terpilih.
       - **Red Flags (Kapan Konsul DSA):** Tanda keterlambatan perkembangan yang perlu diwaspadai pada rentang usia tersebut.