# Manual pengguna: semg-dataset (VR Finger Keyboard)

Versi Bahasa Inggris: [USER_MANUAL.md](USER_MANUAL.md)

Cara menjalankan halaman keyboard. Tata letak tombol lengkap dan daftar berkas ada di README.

## 1. Gunakan di perangkat (disarankan)

Buka halaman live di perangkat:

- **Meta Quest 2, 3, atau Pro:** buka https://meizano.github.io/vr_finger_keyboard_12_button/ di Meta Quest Browser. Pilih *Meta Quest*, lalu ketuk *Enter VR*. Letakkan pengontrol agar pelacakan tangan mengambil alih. Pelacakan tangan harus aktif di *Settings → Movement tracking*.
- **Quest 3 mixed reality:** buka `quest3-mr-keyboard.html` (passthrough, tombol A–L, tombol Exit VR).
- **Ponsel Android:** pilih *Android phone* dan izinkan kamera. Tahan satu atau kedua tangan di depan kamera belakang, telapak menghadap ponsel. Ketuk **Cardboard mode** untuk layar penuh dalam mode lanskap dengan tampilan berdampingan. Keluar dengan tombol *Exit Cardboard* atau gestur kembali.

## 2. Mengetik

- Setiap ketukan pada segmen langsung mengetik karakternya.
- Angkat ibu jari sebelum mengetuk tombol yang sama lagi: satu tombol hanya mengetik sekali per sentuhan.
- Panel menampilkan jumlah kata dan karakter. SPASI adalah ujung jari telunjuk pada kedua tangan.
- Home, Delete, dan Clear: tatap panel 3D selama 2 detik, atau gunakan tombol di layar.
- Tombol dicantumkan di README (bagian Key Layout).

## 3. Jalankan di PC untuk pengujian

```bash
python -m http.server 8080
```

Buka http://localhost:8080. Akses kamera dan WebXR memerlukan HTTPS atau `localhost`, sehingga ponsel atau headset tidak dapat memakai alamat HTTP biasa di PC Anda.

Untuk menguji di ponsel Android atau Quest yang terhubung lewat USB (mode pengembang aktif):

```bash
adb reverse tcp:8080 tcp:8080
```

Lalu buka http://localhost:8080 di perangkat.

Debugging di PC: keyboard PC bekerja seperti tombol jari (Spasi, huruf, Backspace). Tambahkan `?debug` ke alamat halaman untuk menampilkan tombol dalam kisi tetap saat tidak ada tangan yang terlacak.

## 4. Jalankan uji

```bash
node tests/text-engine.test.js
```

Yang diharapkan: uji selesai tanpa kegagalan. Node.js diperlukan; tidak ada paket yang dipasang.

## 5. Pemecahan masalah

| Masalah | Yang harus dilakukan |
|---|---|
| Pelacakan tangan tidak mulai di Quest | Aktifkan pelacakan tangan di Settings → Movement tracking dan letakkan pengontrol. |
| Kamera ditolak di Android | Izinkan akses kamera untuk peramban. Gunakan HTTPS (alamat GitHub Pages). |
| Tombol tidak muncul | Tahan tangan dalam pandangan, atau tambahkan `?debug` ke alamat untuk memeriksa tata letak. |
| Tampilan Cardboard tidak menampilkan kamera | Pastikan halaman dalam mode lanskap dan peramban memiliki izin kamera. |
| Lambat di Android | Tutup aplikasi lain; tampilan Cardboard menggambar adegan dua kali. |

## 6. Privasi

Halaman menyimpan semua data di peramban. Gambar kamera diproses di perangkat dan tidak diunggah. Jangan menambahkan rekaman partisipan ke repositori ini.
