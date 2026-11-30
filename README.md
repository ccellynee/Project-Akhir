# Laundry Management System

REST API untuk aplikasi manajemen operasional dan keuangan laundry yang dibangun menggunakan NestJS, TypeScript, TypeORM, dan PostgreSQL.

Project ini bertujuan membantu pengelolaan aktivitas laundry, mulai dari pendataan pelanggan, pengelolaan layanan, pencatatan pesanan, pembayaran, pengeluaran operasional, hingga pembuatan laporan usaha.

## Fitur Utama

- **Authentication & Authorization** — Login menggunakan JWT dan pengaturan hak akses berdasarkan role.
- **User Management** — Pengelolaan akun OWNER dan STAFF.
- **Customer Management** — Pengelolaan data pelanggan.
- **Service Management** — Pengelolaan layanan laundry dan harga layanan.
- **Laundry Item Management** — Pengelolaan jenis barang atau item laundry.
- **Order Management** — Pencatatan dan pengelolaan pesanan laundry beserta detail pesanan dan status pengerjaan.
- **Payment Management** — Pencatatan pembayaran pesanan.
- **Expense Management** — Pencatatan pengeluaran operasional laundry.
- **Reports** — Penyajian laporan operasional dan keuangan laundry.

## Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| NestJS 12 | Backend framework |
| TypeScript | Bahasa pemrograman |
| PostgreSQL | Database |
| Supabase | Database hosting |
| TypeORM | Object Relational Mapper |
| JWT & Passport | Authentication |
| bcrypt | Password hashing |
| class-validator | Validasi data |
| Swagger | Dokumentasi REST API |

## Struktur Project

```text
laundry-management-system/
├── docs/
│   └── swagger/
│       └── swagger.json
├── src/
│   ├── auth/
│   ├── customers/
│   ├── database/
│   │   └── migrations/
│   ├── expenses/
│   ├── laundry-items/
│   ├── orders/
│   ├── payments/
│   ├── reports/
│   ├── services/
│   ├── users/
│   ├── app.module.ts
│   └── main.ts
├── test/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Persyaratan

Sebelum menjalankan project, pastikan perangkat sudah memiliki:

- Node.js
- npm
- Database PostgreSQL (Supabase)
- Git

## Instalasi

Clone repository:

```bash
git clone https://github.com/ccellynee/Project-Akhir.git
```

Masuk ke direktori project:

```bash
cd Project-Akhir
```

Install dependencies:

```bash
npm install
```

## Konfigurasi Environment

Buat file `.env` di direktori utama project berdasarkan `.env.example`.

Isi variabel environment sesuai konfigurasi database dan aplikasi:

```env
DATABASE_URL=your_database_connection_string

JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=your_jwt_expiration

OWNER_NAME=your_owner_name
OWNER_EMAIL=your_owner_email
OWNER_PASSWORD=your_owner_password
```

Keterangan variabel:

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | Connection string database PostgreSQL |
| `JWT_SECRET` | Secret untuk penandatanganan JWT |
| `JWT_EXPIRES_IN` | Masa berlaku token JWT |
| `OWNER_NAME` | Nama akun OWNER awal |
| `OWNER_EMAIL` | Email akun OWNER awal |
| `OWNER_PASSWORD` | Password akun OWNER awal (minimal 10 karakter) |

**Penting:** File `.env` berisi informasi rahasia, seperti kredensial database dan secret aplikasi. Jangan mengunggah file tersebut ke repository GitHub.

## Database Migration

Project menggunakan TypeORM Migration untuk mengelola struktur database. Sinkronisasi otomatis dinonaktifkan (`synchronize: false`).

Build aplikasi terlebih dahulu:

```bash
npm run build
```

Jalankan migration:

```bash
npx typeorm migration:run -d dist/database/data-source.js
```

Migration digunakan untuk membuat dan memperbarui struktur tabel database berdasarkan perubahan pada project.

## Membuat Akun OWNER

Setelah migration berhasil dijalankan, buat akun OWNER awal menggunakan perintah:

```bash
node dist/database/create-owner.js
```

Pastikan variabel `OWNER_NAME`, `OWNER_EMAIL`, dan `OWNER_PASSWORD` sudah diatur dalam file `.env`.

Password OWNER harus memiliki minimal 10 karakter. Password akan di-hash menggunakan bcrypt sebelum disimpan ke database.

Pembuatan akun OWNER awal hanya dapat dilakukan ketika tabel `users` masih kosong.

## Menjalankan Aplikasi

Jalankan aplikasi dalam mode development:

```bash
npm run start:dev
```

Untuk menjalankan aplikasi dalam mode production:

```bash
npm run build
npm run start:prod
```

Secara default, aplikasi berjalan pada alamat:

```text
http://localhost:3000
```

## Dokumentasi API (Swagger)

Dokumentasi REST API tersedia melalui Swagger UI pada alamat:

```text
http://localhost:3000/api/docs
```

Swagger menyediakan informasi endpoint API, parameter request, response, serta fitur autentikasi menggunakan Bearer JWT.

File dokumentasi Swagger dalam format JSON tersedia di:

[docs/swagger/swagger.json](docs/swagger/swagger.json)

Untuk menggunakan endpoint yang memerlukan autentikasi, masukkan access token JWT melalui fitur **Authorize** pada Swagger UI.

## Pengujian

Menjalankan unit test:

```bash
npm run test
```

Menjalankan end-to-end test:

```bash
npm run test:e2e
```

Menjalankan test coverage:

```bash
npm run test:cov
```

## Pengembangan Selanjutnya

Project ini dikembangkan sebagai Project Akhir Backend Development dengan fokus pada pembangunan REST API menggunakan NestJS dan TypeORM.

Pengembangan selanjutnya direncanakan mencakup integrasi frontend untuk mendukung penggunaan sistem secara lebih interaktif.

## Lisensi

Project ini dibuat untuk keperluan pembelajaran dan pengembangan Project Akhir Backend Development.

## Entity Relationship Diagram (ERD)

![Laundry Management System ERD](docs/erd/laundry-management-erd.png)