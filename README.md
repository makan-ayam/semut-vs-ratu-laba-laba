[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![rank](https://make.fun/badge/best-card-game-20261218-0000/makan-ayam/semut-vs-ratu-laba-laba/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) [![reward](https://make.fun/badge/best-card-game-20261218-0000/makan-ayam/semut-vs-ratu-laba-laba/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# Semut vs Ratu Laba-laba 🐜🕷

Duel kartu satu layar: kamu Semut Prajurit (HP 40) melawan Ratu Laba-laba (HP 70)
di jaringnya. Entry untuk bounty make.fun "Make the best card game".

## Cara main

- Setiap giliran kamu dapat **energi 3** (tidak menumpuk) dan **tarik 5 kartu**
  dari deck 15 kartu. Sisa tangan dibuang di akhir giliran.
- **Block** hilang di awal giliran berikutnya. **Racun** menggerogoti tiap giliran.
- **Niat Ratu selalu terlihat** di atas kepalanya (ikon + angka besar) — pola
  serangannya deterministik per ronde, jadi rencanakan block-mu.
- HP Ratu menentukan ronde: **Ronde 1** HP 70–46, **Ronde 2** HP 45–21 (racun!),
  **Ronde 3** HP 20–0 (awas **AMUK 20**, diumumkan satu giliran sebelumnya).
- Skor menang: 500 + sisa HP x10 + (15 − jumlah giliran) x20.
  Skor kalah: HP Ratu yang berhasil dikurangi x5.

## 10 jenis kartu (deck 15)

| Kartu | Cost | Efek | Jumlah |
|---|---|---|---|
| Gigitan Kecil | 1 | Damage 6 | x3 |
| Sengat Api | 2 | Damage 12 | x2 |
| Serbu Koloni | 3 | Damage 20 | x1 |
| Cakar Ganda | 1 | Damage 4 x2 | x2 |
| Cangkang Keras | 1 | Block 6 | x2 |
| Tembok Sarang | 2 | Block 13 | x1 |
| Madu Penyembuh | 2 | Heal 8 HP | x1 |
| Feromon Semangat | 0 | Tarik 1 kartu (maks 1x/giliran) | x1 |
| Racun Asam | 1 | Racun 3 selama 3 giliran | x1 |
| Tipu Daya | 1 | Block 4, serangan Ratu berikutnya −3 | x1 |

## Kontrol

- 🖱 Klik kartu untuk memainkan, tombol **AKHIRI GILIRAN** untuk selesai.
- ⌨ Tombol **1–5** memainkan kartu, **Enter/E** akhiri giliran, **Space** mulai/ulang, **M** suara.

## Teknis

- 100% offline: HTML/CSS/JS statis di `game/`, tanpa CDN, font, atau gambar eksternal.
  Semua art adalah SVG original dari kode; suara WebAudio dari kode.
- Buka `game/index.html` lewat static server apa pun (mis. `npx serve game`).
- `main.ts` (Node 22+) menyalin `game/` + `screenshots/` ke output dan menulis
  `dossier.json` memakai `vendor/makefun-game.ts` dari kit make.fun.
- Semua konstanta keseimbangan ada di `game/src/cards.js`; pola Ratu di `game/src/ai.js`.

Lisensi: MIT (lihat `LICENSE`).
