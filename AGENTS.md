# AGENTS.md — AI Coding Agent Guidelines for NaelTrack

## 1. Project Context
- **Repository:** `naeltrack`
- **Purpose:** Mobile-first newborn phase tracker & daily care co-pilot for **Nael Ezra Sagara** (DOB: `2026-12-08`).
- **Primary Language:** Bahasa Indonesia (casual, warm, clear, and concise copy suitable for sleep-deprived parents).
- **Target Hosting:** GitHub Pages (`nael.hanafiwidy.web.id` or `hanafiwidy.web.id/nael`).

---

## 2. Tech Stack & Architecture Rules
- **Core Stack:** Semantic HTML5, Tailwind CSS, and modular Vanilla JavaScript (ES6+). Keep dependencies minimal; do not introduce heavy frameworks (Next.js/Webpack) unless explicitly requested.
- **Asset & Path Portability:** Always use relative paths (`./styles.css`, `./app.js`, `./manifest.json`) so the app works identically under both root/subdomain hosting and subdirectory hosting (`/nael/`).
- **State Persistence:**
  - Always maintain `localStorage` as an immediate offline-first cache/fallback.
  - When implementing cloud sync (Firebase/Supabase), isolate sync logic in a dedicated module (`sync.js`) so the UI remains responsive offline.
- **Privacy by Default:** Keep `<meta name="robots" content="noindex, nofollow">` in `index.html`. Never hardcode production API keys without restricting them via domain referrer / security rules.

---

## 3. UI/UX & Layout Invariants (Strict)
1. **True OLED Dark Mode Default:**
   - Primary canvas background MUST be `#000000` (pure black) to prevent screen glare in dark bedrooms at night.
   - Elevated cards should use `#0D0D10` or `#141418` with subtle `1px` borders (`#222228`).
2. **Above-the-Fold Hierarchy (Do Not Reorder):**
   - Header MUST be: brand/logo + active child name & age/phase pill (left); **Profile Switcher (`Nael` | `Mikha`)**, Theme Toggle, Settings (right). Do NOT re-add `Panduan Busui` / `Laporan DSA` header buttons (removed per PRD).
   - Mode `Nael` (`full-tracker`) only, top to bottom: `Banner Oper Shift` → `Hero Status Card` ("Nael Hari Ini") → **`Peta Fase Interaktif (W1–W52)`** (MUST stay immediately below the Hero Card—never push it to the bottom) → `Detektif Rewel` & `Target Harian` → `Riwayat 24 Jam` → Bottom Action Bar.
   - Mode `Mikha` (`milestone-only`, active profile in `localStorage` key `naeltrack_active_profile`): show only Kartu Usia Presisi (Tahun/Bulan/Hari) + `Peta Milestone Toddler (18 Bln – 5 Thn)`; hide Oper Shift, Target Harian, Detektif Rewel, Peta Fase W1–W52, Riwayat, and Bottom Action Bar.
3. **One-Handed Thumb-Zone Navigation (mode Nael only):**
   - Primary logging actions are 5 one-tap buttons (`Nen Kiri`, `Nen Kanan`, `Pipis`, `Pup`, `Tidur`) fixed at the bottom viewport (`bottom-0`) with minimum touch targets of `48px x 48px` and generous spacing for one-handed thumb use while holding a baby. Tapping `Nen Kiri`/`Nen Kanan` logs that side instantly (existing `nen` log schema) and flips `Sisi berikutnya`. Never rename/remove the existing Nael log key `naeltrack_state_v1`.

---

## 4. Medical Content Guardrails
- The **Panduan Busui** modal and `busui.js` were removed per PRD (Dec 2026); do not reintroduce them without a new PRD.
- Mikha milestone content is general information referencing Buku KIA / IDAI / CDC milestones only — never present it as a medical assessment. Always keep the disclaimer and per-range **Red Flags (Kapan Konsul DSA)** visible.

---

## 5. Coding & Verification Checklist
Before completing any code modification, verify:
- [ ] Does `index.html` render cleanly at `375px` and `414px` mobile viewport widths without horizontal overflow?
- [ ] Does changing the selected week on **Peta Fase (W1–W52)** immediately update both the **Hero Status Card** and **Detektif Rewel**?
- [ ] Does tapping **Nen Kiri / Nen Kanan** log that side instantly, flip **Sisi berikutnya**, and preserve existing Nael `localStorage` logs?
- [ ] Does switching to **Mikha** hide all Nael tracker components, show exact age (Tahun/Bulan/Hari) with the auto-selected range, and update the 4 pillars / stimulasi / red flags when the range changes?
- [ ] Are all paths relative (`./`) and free of broken external dependencies?