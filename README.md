# Moto Dealer Backend

REST API JSON mandiri untuk data katalog motor. Project ini berada terpisah dari frontend Moto Dealer; frontend mengakses API melalui URL backend.

## Persyaratan

- Node.js 20 atau lebih baru
- MySQL 8.0 atau kompatibel
- npm

## Instalasi

Jalankan semua perintah dari folder `moto-dealer-backend`:

```bash
npm ci
```

Salin `.env.example` menjadi `.env`, lalu isi konfigurasi database lokal Anda:

```env
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=moto_dealer_user
DB_PASSWORD=password-database-anda
DB_NAME=moto_dealer
DB_SSL=false
CORS_ORIGIN=http://localhost:8100
```

Jangan commit `.env` atau membagikan kredensial database. `DB_PASSWORD` boleh kosong hanya bila konfigurasi MySQL lokal Anda memang tidak memakai password. Untuk hosting, isi variabel yang sama pada dashboard environment variables.

## Membuat database dan mengisi data

SQL tersedia di `database/schema.sql` dan `database/seed.sql`. Jalankan dari root project dengan MySQL CLI:

PowerShell (Windows):

```powershell
Get-Content -Raw .\database\schema.sql | mysql -u root -p
Get-Content -Raw .\database\seed.sql | mysql -u root -p
```

macOS/Linux/Git Bash:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

Atau buka dan jalankan masing-masing file di MySQL Workbench. `schema.sql` membuat database `moto_dealer` dan tabel `motors`. Seeder memakai unique key merek + nama, sehingga dapat dijalankan ulang tanpa menambah duplikat. Harga dan tahun adalah data contoh; kolom `image` awalnya `NULL`.

Pastikan variabel `.env` menunjuk ke database dan user yang tepat, lalu periksa koneksi:

```bash
npm run db:check
```

Untuk memverifikasi jumlah data seed:

```sql
USE moto_dealer;
SELECT COUNT(*) AS total_motors FROM motors;
```

Hasil setelah menjalankan schema dan seeder: `30`.

## Menjalankan backend

```bash
npm start
```

Development dengan auto-restart:

```bash
npm run dev
```

Server membaca `PORT` (default `3000`), listen pada `0.0.0.0`, dan memeriksa koneksi database sebelum menerima request. Jika database tidak tersedia, server berhenti dengan error tanpa mencetak password.

Jalankan pengujian endpoint dan validasi:

```bash
npm test
```

Test tersebut memakai model database tiruan untuk menguji HTTP API tanpa mengubah isi database lokal. `npm run db:check` menguji koneksi MySQL sebenarnya.

## Endpoint

Endpoint API memakai dan mengembalikan JSON. Halaman utama `/` menampilkan tautan ke endpoint utama.

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/` | Halaman info API |
| `GET` | `/api/health` | Status API dan koneksi database |
| `POST` | `/api/auth/register` | Membuat akun baru |
| `GET` | `/api/motors` | Daftar motor |
| `GET` | `/api/motors/:id` | Detail satu motor |
| `POST` | `/api/motors` | Membuat motor |
| `PUT` | `/api/motors/:id` | Mengganti data motor |
| `DELETE` | `/api/motors/:id` | Menghapus motor |

Format body `POST` dan `PUT`:

```json
{
  "name": "Honda CBR150R",
  "brand": "Honda",
  "year": 2025,
  "price": 37300000,
  "description": "Motor sport 150 cc.",
  "image": null
}
```

`name`, `brand`, `year`, dan `price` wajib. `description` default ke string kosong dan `image` default ke `null`. Harga berupa angka dalam rupiah. Image menerima URL `http(s)`, path relatif yang diawali `/`, atau `null`.

Request registrasi menerima `name`, `email`, dan `password`; password harus 8-128 karakter. Email dinormalisasi menjadi huruf kecil dan harus unik. Password disimpan sebagai hash scrypt, bukan teks biasa. Jalankan `database/schema.sql` pada database deployment untuk membuat tabel `users` sebelum menggunakan endpoint ini. Response berhasil berstatus `201` dengan data akun (`id`, `name`, `email`, dan `created_at`), tanpa password atau hash.

```json
{
  "name": "Rina",
  "email": "rina@example.com",
  "password": "password-aman"
}
```

Email yang sudah terdaftar menghasilkan `409`; input tidak valid menghasilkan `400`.

Contoh request:

```bash
curl http://localhost:3000/api/motors
curl http://localhost:3000/api/motors/1
curl -X POST http://localhost:3000/api/motors -H "Content-Type: application/json" -d "{\"name\":\"Honda CBR150R\",\"brand\":\"Honda\",\"year\":2025,\"price\":37300000,\"description\":\"Motor sport 150 cc.\",\"image\":null}"
curl -X PUT http://localhost:3000/api/motors/1 -H "Content-Type: application/json" -d "{\"name\":\"Honda CBR150R\",\"brand\":\"Honda\",\"year\":2025,\"price\":37300000,\"description\":\"Motor sport 150 cc.\",\"image\":null}"
curl -X DELETE http://localhost:3000/api/motors/1
```

Contoh response `GET /api/motors/1`:

```json
{
  "data": {
    "id": 1,
    "name": "Honda CBR150R",
    "brand": "Honda",
    "year": 2025,
    "price": 37300000,
    "description": "Motor sport 150 cc dengan posisi berkendara sporty dan fitur modern untuk penggunaan harian.",
    "image": null
  }
}
```

Error validasi mengembalikan status `400`, data yang tidak ditemukan `404`, konflik data `409`, dan kegagalan server `500`, dengan properti JSON `error`.

## CORS dan keamanan

`CORS_ORIGIN` mendukung satu atau beberapa origin yang dipisahkan koma. Gunakan `*` hanya untuk development/demo; di production isi origin frontend secara spesifik. Query database menggunakan parameter binding (`mysql2`), body dibatasi 10 KB, dan error internal tidak dikirim sebagai detail ke client.

Endpoint CRUD motor ini belum memakai autentikasi/otorisasi. Endpoint registrasi hanya membuat akun; login, sesi/token, dan pembatasan akses belum disediakan. Sebelum mengaktifkan operasi tulis untuk publik, pasang mekanisme autentikasi dan otorisasi yang sesuai kebutuhan aplikasi.

## Deployment ke Deplexo

Project telah menyertakan `deplexo.yaml` sesuai format konfigurasi Deplexo v1 (`type: web`, instalasi `npm ci`, start `npm start`, port `3000`). Referensi: [Deplexo configuration](https://docs.deplexo.com/reference/configuration/) dan [environment variables](https://docs.deplexo.com/guides/environment/).

1. Hubungkan repository backend tersendiri ke Deplexo atau unggah ZIP yang berisi isi folder ini; root source harus memuat `package.json` dan `deplexo.yaml`. Jangan men-deploy folder frontend sebagai project backend.
2. Sediakan server MySQL yang dapat diakses dari aplikasi Deplexo. Deplexo tidak otomatis membuat database dari file SQL ini. MySQL di `localhost` atau XAMPP pada komputer Anda tidak dapat diakses dari Deplexo. Jalankan `schema.sql` dan `seed.sql` pada MySQL hosting sebelum memakai API.
3. Isi environment variables di dashboard Deplexo: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, dan `CORS_ORIGIN`. Untuk TiDB Cloud Starter/Essential, set juga `DB_SSL=true` agar koneksi memakai TLS. Rahasia database harus disimpan di dashboard, bukan di repository atau `deplexo.yaml`.
4. Deploy dan periksa log build/runtime. Setelah deployment, buka `https://<domain-backend>/api/health`; response sehat berbentuk `{"status":"ok","database":"connected"}`.
5. Atur frontend menggunakan URL API deployment, misalnya `https://<domain-backend>/api`; tambahkan origin frontend ke `CORS_ORIGIN`.

Port `3000` pada konfigurasi Deplexo menetapkan nilai `PORT`; server tetap memakai `process.env.PORT` dan listen pada `0.0.0.0`. Pastikan akses jaringan dan kredensial database hosting sudah benar di dashboard sebelum deploy.
