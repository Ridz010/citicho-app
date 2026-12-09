# Catatan keputusan desain landing page

Pembacaan desain: landing page aplikasi perencana tugas untuk mahasiswa, dengan bahasa visual lembar jadwal kertas dan NeoBrutalism ringan. Dial: ENERGY 2, RHYTHM 3, MOTION 3 (naik dari 2 setelah review Product Owner meminta gerak yang lebih hidup).

Setiap keputusan di bawah ditulis dalam satu alasan.

## Warna dan latar

- **Latar putih, Praxeti White menjadi token `paper`.** Kertas krem hanya dipakai untuk benda yang memang kertas (lembar jadwal, catatan, panel), sehingga benda itu terlihat menonjol dari halaman.
- **First Colors of Spring sebagai satu aksen.** Kuning hanya muncul di CTA utama, coretan spidol, status Padat, dan blok footer, agar mata tahu bagian mana yang penting.
- **Bayangan padat 2 px, bukan bayangan lembut.** Bayangan menandai benda yang bisa ditekan atau ditempel, bukan efek mengambang.

## Tipografi

- **Archivo Black untuk judul.** Huruf lebar dan berat terasa seperti judul yang ditulis besar di papan tugas.
- **Plus Jakarta Sans untuk teks.** Bentuknya tetap terbaca pada ukuran kecil di tabel jadwal dan heatmap.
- **Sorotan judul memakai coretan spidol SVG.** Kata kunci digarisbawahi seperti catatan tangan, bukan dengan gradien.

## Komposisi

- **Masalah dipisah dari Hero.** Hero menunjukkan solusi lewat interaksi; masalah butuh ruang baca sendiri.
- **Setiap section punya bentuk sendiri.** Lembar jadwal (Manfaat), langkah zigzag dengan benang (Cara Kerja), baris buku besar (Fitur), kartu miring yang melebar jadi ruangan (Demo), dan FAQ dengan judul yang menempel saat scroll. Ritme ini sesuai dial RHYTHM 3.
- **Cara Kerja memakai empat langkah.** Jumlahnya mengikuti alur produk yang sebenarnya, bukan pola tiga langkah.
- **Footer tanpa empat kolom.** Footer hanya memuat tautan ke section yang ada, satu kalimat penutup, dan wordmark dari sel.

## Gerak

- **Interaksi utama di Hero: geser tenggat.** Pengunjung langsung melihat inti produk, yaitu tugas enam jam dibagi ke hari sebelum tenggat. Hari praktikum tetap kosong.
- **Satu fokus animasi per section, ditambah gerak pendukung.** Efek masuk dan parallax membuat halaman terasa bergerak tanpa merebut perhatian dari fokus utama.
- **Pesawat kertas menghubungkan Hero ke Manfaat.** Tugas dari hero "dikirim" melewati Masalah dan mendarat di jadwal, sehingga tiga section pertama terbaca sebagai satu cerita.
- **Kartu demo melebar menjadi ruangan.** Scroll terasa seperti masuk ke Ruang Demo. Isinya peta beban berlabel Data simulasi, bukan screenshot palsu.
- **Efek masuk dibedakan menurut bendanya.** Kertas diletakkan sambil berputar lurus, stiker jatuh, dan baris masuk dari sisi kolomnya. Ini menghindari pola fade-up yang sama di semua elemen.
- **Judul hero naik dengan animasi CSS.** AnimatedContent menyembunyikan konten sampai JavaScript berjalan, jadi tidak dipakai di hero agar judul tetap tampil secepatnya.
- **Wordmark footer terisi dari tengah sel.** Sel hijau yang mengembang meniru slot 30 menit yang terisi, dan hanya memakai `transform`.
- **Reduced motion menampilkan keadaan akhir.** Rencana cicilan, benang, dan heatmap langsung lengkap. Pita moto diam dan tombol jedanya disembunyikan. Pesawat langsung berada di tempat mendarat, panel demo langsung penuh, dan efek masuk serta parallax mati.

## Konten

- **Tidak ada angka statistik atau testimoni.** Produk belum punya data pengguna, jadi angka yang tampil hanya contoh berlabel "Data simulasi".
- **FAQ diambil dari aturan bisnis yang sudah disepakati.** Isinya status Lega/Padat/Overload, ambang lima kontributor, dan masa berlaku usulan.
- **CTA akun mengarah ke jawaban FAQ.** Login belum tersedia. Tombol Masuk / Daftar membuka jawaban yang menjelaskan hal itu, bukan halaman kosong.

## Penyimpangan dari rencana awal

- ScrollExpand menganimasikan `clip-path`, bukan hanya transform dan opacity.
- Shuffle ikut dihapus bersama komponen React Bits lain yang tidak lagi dipakai.
- Baris demo di section Fitur dihapus karena section Demo sudah membawa CTA yang sama.
