# Momenta Booth: Project Brief

## Ringkasan

Photobooth berbasis web yang jalan di laptop (browser, fullscreen). User foto dengan countdown, pilih filter, hias pakai stiker drag-and-drop, terus download hasilnya sebagai strip foto atau GIF. Semua proses jalan di client, tanpa server, kecuali fitur QR yang opsional.

## Tech stack

- Next.js (App Router) + TypeScript + Tailwind
- react-konva buat editor stiker (drag, resize, rotate, hapus)
- gifenc buat export GIF
- Kamera: `getUserMedia`. Render: Canvas 2D.

## Alur user

1. **Home**: tombol "Mulai", pilih layout (strip 4 foto / grid 2×2 / single).
2. **Capture**: live preview dengan filter aktif → countdown 3-2-1 → ambil N foto otomatis, dengan efek flash dan suara shutter.
3. **Review**: lihat hasil, retake per foto atau ulang semua.
4. **Edit**: ganti filter, tempel stiker dengan drag-and-drop, pilih frame.
5. **Export**: download PNG / GIF, lalu tombol "Selesai" reset ke Home.

## Fitur

### Wajib (MVP)

- [ ] Akses kamera dan live preview (mirror di preview, hasil foto tidak terbalik)
- [ ] Countdown yang durasinya bisa diatur, jumlah foto bisa diatur (1–4)
- [ ] Filter: 7 preset (Normal, B&W, Sepia, Vintage, Warm, Cool, Vivid), dipakai di live preview dan di hasil foto
- [ ] Stiker drag-and-drop: pilih dari tray di samping, drag ke foto, bisa geser, resize, rotate, dan hapus
- [ ] Frame overlay PNG dari desain sendiri
- [ ] Gabung jadi strip/grid sesuai layout
- [ ] Download PNG (resolusi tinggi)
- [ ] Download GIF (foto-foto diputar bergantian)
- [ ] Mode fullscreen + tombol reset

### Opsional (fase 2)

- [ ] QR code buat download ke HP (upload ke VPS + endpoint kecil)
- [ ] Boomerang/video pendek (`MediaRecorder` → webm)
- [ ] Print langsung (`window.print` + `@page`)
- [ ] Teks custom di strip (nama event, tanggal)
- [ ] Auto-reset setelah X detik tidak ada aktivitas
- [ ] Shortcut keyboard / tombol fisik (spasi = mulai)

## Detail teknis

### Filter

- Pakai `ctx.filter` (CSS filter string) di Canvas 2D buat foto, dan CSS `filter` di `<video>` buat preview. Simpel dan cepat.
- Preset disimpan sebagai config, misalnya `{ name: "Vintage", css: "sepia(0.4) contrast(1.1) saturate(1.2)" }`.
- Catatan: `ctx.filter` tidak jalan di Safari. Pastikan laptopnya pakai Chrome/Edge. Kalau nanti butuh filter yang lebih kompleks (LUT, grain), baru pindah ke WebGL.

### Stiker

- Aset PNG transparan di `/public/stickers/`, daftar stikernya diambil dari satu file config.
- Editor pakai Konva `Stage`: foto/strip jadi layer bawah, stiker jadi node yang bisa di-drag, dengan `Transformer` buat resize dan rotate.
- Stiker ditempel di hasil akhir (strip), bukan di live preview. Lebih gampang dibuat dan lebih intuitif buat user.
- Export dari Konva pakai `stage.toDataURL({ pixelRatio: 2 })` biar tetap tajam.
- GIF: stiker ikut ditempel di tiap frame GIF.

### Output

- Strip 4 foto: 600×1800 px (2×6 inci, standar photobooth). Bisa diganti.
- Grid 2×2: 1200×1800 px (4R).
- GIF: lebar maks 600 px, delay 500 ms per frame, loop.

## Aset yang perlu disiapkan

- [ ] Frame overlay PNG transparan, sesuai ukuran output (per layout)
- [ ] 10–20 stiker PNG transparan (sekitar 300–500 px)
- [ ] Logo + palet warna + font
- [ ] Suara shutter (opsional)

## Di luar scope

- Akun/login user
- Database
- Editing foto lanjutan (crop, adjust manual)
- Dukungan Safari / mobile sebagai device booth

## Kriteria selesai

- Bisa jalan offline di `localhost` di Chrome laptop
- Dari klik "Mulai" sampai download strip: < 30 detik
- Filter yang dipilih konsisten antara preview dan hasil
- Stiker bisa di-drag, resize, rotate, dihapus, dan ikut ke hasil PNG maupun GIF
- Hasil PNG tajam, tidak blur atau pecah

## Estimasi

- MVP (termasuk filter + stiker): ±1 hari, termasuk tes dan revisi
- Fase 2: +1–2 hari, tergantung fitur yang diambil

## Pertanyaan terbuka

1. Mau dipakai di event tertentu? Ini ngaruh ke tema, ukuran, dan perlu print atau nggak.
2. Layout default yang paling sering dipakai: strip atau grid?
3. Stiker dan frame per event atau satu set tetap?
