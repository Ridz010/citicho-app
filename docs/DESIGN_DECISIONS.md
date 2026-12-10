# Catatan keputusan desain landing page

Pembacaan desain: landing page aplikasi perencana tugas untuk mahasiswa, dengan bahasa visual lembar jadwal kertas dan NeoBrutalism ringan. Dial: ENERGY 2, RHYTHM 3, MOTION 3. Setelah audit antislop 001 (`anti-slop/audit-001-2026-12-11.md`) gerak sempat dipangkas, tetapi Product Owner menjelaskan bahwa keluhannya adalah halaman yang terasa kosong, bukan gerak yang berlebihan. Gerak dikembalikan, dan ruang kosong diisi komponen serta animasi baru.

Setiap keputusan di bawah ditulis dalam satu alasan.

## Warna dan latar

- **Latar putih, Praxeti White menjadi token `paper`.** Kertas krem hanya dipakai untuk benda yang memang kertas (lembar jadwal, catatan, panel), sehingga benda itu terlihat menonjol dari halaman.
- **First Colors of Spring sebagai satu aksen.** Kuning hanya muncul di CTA, bendera Tenggat, status Padat, dan blok footer pada tema terang, agar mata tahu bagian mana yang penting. Pada tema gelap footer memakai warna lembar kertas, karena blok kuning penuh di halaman navy mengalahkan semua isi di atasnya.
- **Bayangan padat 2 px, bukan bayangan lembut.** Bayangan menandai benda yang bisa ditekan atau ditempel, bukan efek mengambang.

## Tipografi

- **Archivo Black untuk judul.** Huruf lebar dan berat terasa seperti judul yang ditulis besar di papan tugas.
- **Plus Jakarta Sans untuk teks.** Bentuknya tetap terbaca pada ukuran kecil di tabel jadwal dan heatmap.
- **Sorotan judul memakai coretan spidol SVG.** Kata kunci digarisbawahi seperti catatan tangan, bukan dengan gradien.

## Komposisi

- **Masalah dipisah dari Hero.** Hero menunjukkan solusi lewat interaksi; masalah cukup satu kalimat dengan tiga tenggat contoh di sampingnya.
- **Stiker kuning di atas judul dikembalikan.** Product Owner memintanya kembali sebagai motif identitas (keputusan pemilik, lihat laporan lanjutan audit 001). Stiker ditempel dengan gerak sekali jalan. Paragraf pengantar tetap langsung di bawah judul.
- **Bentuk section berbeda secukupnya.** Lembar jadwal (Manfaat), langkah zigzag dengan benang (Cara Kerja), baris buku besar yang berselang kiri-kanan (Fitur), satu panel terbalik (Demo), dan daftar lipat (FAQ).
- **Cara Kerja memakai empat langkah.** Jumlahnya mengikuti alur produk yang sebenarnya, bukan pola tiga langkah.
- **Jarak antarsection 2,5 sampai 4,5 rem.** Sebelumnya sampai 8 rem ditambah hero setinggi layar; tinggi halaman desktop turun dari 7744 px ke 5358 px.
- **Footer tanpa empat kolom.** Footer hanya memuat tautan ke section yang ada dan satu kalimat penutup. Wordmark titik raksasa dihapus.

## Gerak

- **Interaksi utama di Hero: geser tenggat.** Pengunjung langsung melihat inti produk, yaitu tugas enam jam dibagi ke hari sebelum tenggat.
- **Pesawat kertas menghubungkan Hero ke Manfaat.** Tugas dari hero "dikirim" melewati Masalah dan mendarat di jadwal, sehingga tiga section pertama terbaca sebagai satu cerita.
- **Masalah digambar sebagai minggu.** Senin sampai Rabu kosong, lalu tiga tenggat jatuh dan menumpuk di Kamis dan Jumat. Lembar ini mengisi kolom kanan yang sebelumnya kosong.
- **Pratinjau Fitur memeragakan fiturnya sekali.** Sel cicilan terisi, berkas jatuh dan langkah roadmap tercentang, batang minggu tumbuh, jam fokus menghitung mundur tiga detik lalu berhenti.
- **Kartu demo melebar menjadi panggung.** Isinya pratinjau Hari ini dari akun demo (menggantikan grafik Peta Beban yang hampir tak terlihat). Panel ajakan berupa lembar kertas di tengah, dan pratinjau tetap terlihat di kedua sisinya.
- **Efek masuk dibedakan menurut bendanya.** Kertas diletakkan sambil berputar lurus, stiker jatuh, dan baris masuk dari sisi kolomnya.
- **Doodle pena yang sama di setiap section.** Jam weker di judul hero, lingkaran dan bulan di minggu Masalah, panah tangan di Manfaat dan Fitur, ikon langkah di Cara Kerja, tanda tanya di FAQ. Semuanya tergambar sekali dengan DrawSVG dan memakai warna tema, menggantikan ruang kosong tanpa menambah warna baru.
- **Tombol demo bermagnet.** Komponen Magnet dari React Bits membuat aksi utama condong ke kursor; tidak aktif di layar sentuh dan reduced motion.
- **Wordmark footer terisi dari tengah sel.** Sel yang mengembang meniru slot 30 menit yang terisi.
- **Reduced motion menampilkan keadaan akhir.** Rencana cicilan, benang, tumpukan tenggat, doodle, dan pratinjau langsung lengkap. Pita moto diam, pesawat langsung di tempat mendarat, panel demo langsung penuh, efek masuk dan parallax mati.

## Konten

- **Hanya fitur yang sudah ada.** Fitur menampilkan Jadwal Cicil, tugas dari berkas dengan roadmap, serta sesi fokus dan statistik; papan tugas dan konsultasi disebut di pengantar. Peta Beban dan Simulator Tanggal belum dibangun, jadi tidak disebut.
- **Demo adalah akun asli.** Tombol di hero dan di section Demo memanggil aksi masuk akun demo yang sama dengan halaman Masuk. Simulasi kapasitas di dalam halaman dihapus.
- **Tidak ada angka statistik atau testimoni.** Angka di pratinjau hanya contoh berlabel "Contoh data" atau "Data simulasi".
- **FAQ menjawab perilaku aplikasi saat ini.** Ambang 70%, jenis dan batas berkas, cara perkiraan jam belajar dari rating, dan sifat akun demo bersama. Angkanya diambil dari kode.
- **Logo punya versi gelap.** Berkas `citicho-logo-dark.svg` sama dengan logo asli, hanya tulisan navy diganti putih kertas, sehingga logo tidak perlu pelat putih di tema gelap.

# Catatan keputusan desain aplikasi (PHASE 02 sampai 04)

Pembacaan desain: aplikasi perencana harian untuk mahasiswa, dengan bahasa visual lembar jadwal kertas dan NeoBrutalism ringan yang sama dengan landing. Dial: ENERGY 2, RHYTHM 2, MOTION 2. Energi dan gerak diturunkan satu tingkat dari landing karena aplikasi dibuka setiap hari dan dipakai untuk bekerja, bukan untuk diperkenalkan.

## Komposisi

- **Satu lembar fokus per layar.** Lembar dengan bayangan 6 px adalah hal terpenting: Cicilan hari ini, form Tenggat baru, minggu di Jadwal Cicil, dan form kapasitas di Pengaturan. Lembar pendamping memakai latar `surface` tanpa bayangan.
- **Hari ini dibagi tidak simetris (1,5 : 1).** Daftar cicilan butuh ruang untuk sel dan tombol; saran asisten dan tenggat terdekat cukup di kolom sempit.
- **Empat minggu melebar penuh di bawah.** Beban dibaca dari kiri ke kanan seperti kalender, jadi tidak dijepit di kolom samping.
- **Belum muat di jadwal tampil hanya bila ada isinya.** Bagian ini adalah peringatan, bukan section tetap.
- **Login dan daftar berupa satu kolom di tengah.** Lembar form adalah fokus (garis penuh, bayangan); catatan akun demo di bawahnya bergaris putus-putus tanpa bayangan dan tombolnya outline. Penjadwal hero tidak lagi ditampilkan di sini, supaya halaman masuk tidak terasa seperti landing kedua.

## Warna dan motif

- **Kuning tetap satu aksen.** Dipakai untuk tombol Tambah tenggat, item navigasi aktif, catatan akun demo, pita Data simulasi, dan coretan spidol judul. Tombol aksi lain memakai hijau `primary` atau outline.
- **Sel 30 menit menjadi satuan semua grafik.** Cicilan hari ini, progres tenggat, beban minggu, sisa waktu luang harian, dan pratinjau hari kerja di Pengaturan memakai sel yang sama. Tidak ada grafik garis atau donat.
- **Sel selesai diberi coretan, bukan hanya warna.** Hijau Mantis dengan garis diagonal tetap terbaca tanpa membedakan warna.
- **Beban di atas kapasitas tumpah sebagai sel Nuit Blanche.** Status selalu ditulis sebagai label (Lega, Padat, Overload) di samping sel.
- **Avatar memakai inisial.** CitiCho tidak meminta foto profil, jadi tidak ada gambar orang yang dibuat-buat.

## Ikon

- **Phosphor bold dari `react-icons/pi`, mengikuti landing.** Kalender bercentang untuk Hari ini, bendera untuk Tenggat (sama dengan bendera di penjadwal hero), grid sel untuk Jadwal Cicil, slider untuk Pengaturan, pensil untuk asisten tulis-kalimat. Ikon Lucide dan Tabler dari blok shadcn diganti.

## Interaksi

- **Selesai dicicil menyertakan Urungkan.** Menandai progres dan menghapus tenggat langsung dijalankan, lalu toast menawarkan pembatalan. Tidak ada dialog konfirmasi yang memperlambat kerja harian.
- **Asisten hanya mengisi formulir.** Draf dari kalimat tidak pernah disimpan otomatis; catatan asumsi ("Jumat dianggap 11 Desember") ditampilkan untuk diperiksa.
- **Saran asisten diminta, bukan dimuat otomatis.** Setiap permintaan memakai kuota dan biaya model, jadi pengguna yang memutuskan kapan meminta. Sumbernya ditulis di bawah saran.
- **Kapasitas khusus per minggu diubah di tempat.** Minggu ujian bisa diberi jam lebih sedikit langsung dari Jadwal Cicil, tanpa pindah ke Pengaturan.
- **Pengaturan menampilkan pratinjau pembagian harian.** Saat jam per minggu atau hari kerja diubah, sel di tiap hari ikut berubah memakai fungsi yang sama dengan jadwal.

## Gerak

- **Sel terisi satu per satu di Hari ini.** Gerak yang sama dengan penjadwal hero, sehingga rencana terbaca sebagai waktu yang disisihkan.
- **Hari di Jadwal Cicil bergeser dari arah minggu tujuan.** Maju ke kanan, mundur ke kiri.
- **Baris tenggat masuk dari sisi kolom, catatan demo jatuh, lembar form diletakkan.** Kosakata masuk mengikuti benda, sama dengan landing.
- **Reduced motion menampilkan keadaan akhir.** Semua animasi berada di `gsap.matchMedia()` dengan `motionQuery.full`; Sheet dan overlay memakai `motion-reduce:animate-none`.

## Penyesuaian komponen shadcn

- **Button kembali ke varian NeoBrutalism proyek.** Instalasi blok shadcn menimpa `button.tsx` dengan gaya bawaan.
- **Input, Sheet, dan tombol sidebar dinaikkan ke target 44 px** dan memakai outline fokus global; tombol tutup Sheet bawaan menyembunyikan outline dan berlabel bahasa Inggris.
- **Token sidebar merujuk ke palet CitiCho** sehingga tema gelap ikut benar, menggantikan nilai abu-abu dan biru bawaan.
- **Header tanpa blur.** Latar solid cukup untuk header yang menempel di atas konten.
