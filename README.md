# Perusahaan Otomotif – Full-Stack CRUD Demo

Dashboard untuk mengelola data produk otomotif. Backend memakai Spring Boot + MySQL, frontend memakai React (Vite + TypeScript). Aplikasi ini menyediakan REST API dengan respons standar dan antarmuka modern untuk operasi CRUD (create, read, update, delete) termasuk pencarian berdasarkan brand/type, format harga otomatis IDR, serta modal detail produk.

## Struktur Proyek

```
.
├── backend/demo        # Spring Boot application
└── frontend            # React + Vite single-page app
```

## Prasyarat

| Komponen | Versi Minimum |
|----------|---------------|
| Java     | 17            |
| Maven    | 3.9           |
| Node.js  | 20 (disarankan) |
| npm      | 10            |
| Database | MySQL 8 (atau kompatibel) |

Pastikan `JAVA_HOME`, `MAVEN_HOME`, dan `NODE_HOME` sudah terkonfigurasi.

## Menjalankan Backend

1. **Masuk direktori backend**
   ```bash
   cd backend/demo
   ```
2. **Konfigurasi database**
   - Edit `src/main/resources/application.properties`.
   - Sesuaikan kredensial MySQL:
     ```properties
     spring.datasource.url=jdbc:mysql://localhost:3306/product_db
     spring.datasource.username=<username>
     spring.datasource.password=<password>
     ```
   - Hibernate sudah dikonfigurasi `ddl-auto=update`, sehingga tabel akan dibuat otomatis.
3. **Jalankan Spring Boot**
   ```bash
   ./mvnw spring-boot:run
   ```
   Backend akan aktif di `http://localhost:8080`.

### Endpoint Inti

| Method | Endpoint              | Deskripsi                                  |
|--------|-----------------------|--------------------------------------------|
| GET    | `/api/products`       | List semua produk                          |
| GET    | `/api/products/search?brand=&type=` | Cari berdasarkan brand dan/atau type |
| POST   | `/api/products`       | Tambah produk baru                         |
| PUT    | `/api/products/{id}`  | Perbarui produk                            |
| DELETE | `/api/products/{id}`  | Hapus produk                               |

Semua respons menggunakan wrapper `ApiResponse` sehingga memiliki atribut `success`, `message`, dan `data`.

## Menjalankan Frontend

1. **Masuk direktori frontend**
   ```bash
   cd frontend
   ```
2. **Install dependensi**
   ```bash
   npm install
   ```
3. **Jalankan mode pengembangan**
   ```bash
   npm run dev
   ```
   Aplikasi tersedia di `http://localhost:5173`. Pastikan backend sudah aktif agar request API berhasil.

### Fitur UI

- Form CRUD dengan validasi sederhana.
- Pencarian ganda (brand & type) dengan state sinkron ke backend.
- Format input harga otomatis menjadi `IDR` dengan pemisah ribuan.
- Modal detail produk dengan animasi fade-in.
- Tombol aksi (Detail/Edit/Delete) tersusun mendatar agar mudah diakses.

## Menjalankan dengan Docker

> Pastikan Docker Engine & Docker Compose v2 sudah terpasang.

1. **Dari root repo jalankan**
   ```bash
   docker compose up --build
   ```
   Perintah ini akan:
   - Membuat dan menjalankan container MySQL (`db`), Spring Boot (`backend`), dan React + Nginx (`frontend`).
   - Menggunakan credentials default: user `product_user` / password `product_password`.
2. **Akses layanan**
   - Frontend SPA: `http://localhost:5173`
   - Backend REST API: `http://localhost:8080`
   - Database MySQL (opsional): `localhost:3306`
3. **Menjalankan di background**
   ```bash
   docker compose up --build -d
   ```
4. **Monitoring dan penghentian**
   ```bash
   docker compose logs -f        # melihat log seluruh service
   docker compose down           # menghentikan dan menghapus container
   docker compose down -v        # sekaligus hapus volume mysql-data
   ```

Sesuaikan variabel environment atau mapping port pada `docker-compose.yml` jika ingin mengganti kredensial DB atau port publik.

## Tips Pengembangan

- **Hot reload**: Spring Boot devtools aktif; jalankan backend lewat `spring-boot:run` untuk reload otomatis. Vite juga mendukung HMR.
- **Testing API**: Gunakan Postman/Insomnia untuk memanggil endpoint backend jika perlu memverifikasi payload tanpa frontend.
- **Build Production**:
  - Backend: `./mvnw clean package` ⇒ jar tersedia di `backend/demo/target`.
  - Frontend: `npm run build` ⇒ hasil di `frontend/dist`.

## Troubleshooting

- **Dialect MySQL**: Pastikan property `spring.jpa.database-platform=org.hibernate.dialect.MySQLDialect`.
- **CORS**: Backend controller sudah memakai `@CrossOrigin("*")`. Ubah origin bila deployment membutuhkan pembatasan.
- **Port konflik**: Jika `8080` atau `5173` sudah digunakan, sesuaikan `server.port` atau flag `vite --port`.
