# AYOKERJA! — Portal Rekrutmen & Lowongan Kerja Terpadu

**AYOKERJA!** adalah aplikasi web frontend berbasis **React + Vite + Tailwind CSS** untuk menghubungkan pencari kerja dengan perusahaan terverifikasi di Indonesia. Proyek ini merupakan kelanjutan aplikasi dari pekan-pekan sebelumnya dan pada **Tugas Perkuliahan Bab 12 (Testing + Optimisasi Performa)** dilengkapi dengan unit test **Vitest** (pola Arrange–Act–Assert), optimisasi performa frontend, audit **Lighthouse** sebelum vs sesudah, dokumentasi screenshot, serta laporan PDF.

- **Repository GitHub:** https://github.com/mcdhil/perancangan-pemrograman-web-fe
- **Laporan PDF:** [`docs/Laporan_Bab12_Testing_Optimisasi_Performa.pdf`](./docs/Laporan_Bab12_Testing_Optimisasi_Performa.pdf)

---

## 1. Cara Menjalankan Proyek & Testing

```bash
# Instal dependensi
npm install

# Jalankan server pengembangan
npm run dev

# Jalankan seluruh unit test (Vitest)
npm test

# Build produksi & preview lokal
npm run build
npm run preview
```

---

## 2. Fungsi JavaScript Murni & Kontrak Fungsi

Tiga fungsi JavaScript murni (tanpa React/DOM) diekstrak dari logika penting proyek ke dalam `src/utils/`:

### A. `matchesProvinceOrCity(jobLocation, filterProvince)` — [`src/utils/jobFilters.js`](./src/utils/jobFilters.js)
- **Seharusnya:**
  - Mengembalikan `true` jika `filterProvince` kosong, `null`, `undefined`, atau hanya berisi spasi.
  - Mencocokkan nama provinsi, kota, dan alias wilayah (mis. `jakarta` cocok dengan `SCBD`, `DKI`, `Jakarta Pusat`; `jawa barat` cocok dengan `Bandung`, `Bekasi`, dll.) secara *case-insensitive*.
  - Mendukung filter khusus `remote` (`remote`, `jarak jauh`, `wfa`) dan `hybrid`.
- **Tidak seharusnya:**
  - Tidak melempar error jika input `null`, `undefined`, atau bukan string.
  - Tidak mengembalikan `true` jika `filterProvince` diisi tetapi lokasi lowongan kosong atau tidak cocok.

### B. `filterJobs(jobs, criteria)` — [`src/utils/jobFilters.js`](./src/utils/jobFilters.js)
- **Seharusnya:**
  - Memfilter daftar lowongan berdasarkan `searchQuery` (judul/perusahaan), `category` (`category`, `categoryKey`, atau `categoryLabel`, dengan `'Semua'` dianggap tanpa filter), `location` (memakai `matchesProvinceOrCity`), `type`, dan mode favorit (`onlySaved` + `savedJobIds`).
  - Mengembalikan array baru tanpa memutasi array input asli.
- **Tidak seharusnya:**
  - Tidak melempar error jika `jobs` bukan array atau bernilai `null`/`undefined` (hasil `[]`).
  - Tidak gagal jika field pada item lowongan bernilai kosong/`undefined`.
  - Tidak mengubah (*mutate*) array maupun item input.

### C. `validateResumeFile(file, maxSizeBytes)` — [`src/utils/validation.js`](./src/utils/validation.js)
- **Seharusnya:**
  - Menerima objek berkas (`{ name, size }`) berekstensi `.pdf`, `.doc`, atau `.docx` (*case-insensitive*) dengan ukuran `> 0` dan `<= maxSizeBytes` (default `5MB`).
  - Mengembalikan `{ valid: true, error: null }` untuk berkas valid, dan `{ valid: false, error: '<pesan>' }` jika tidak valid.
- **Tidak seharusnya:**
  - Tidak melempar error jika `file` bernilai `null`, `undefined`, atau bukan objek.
  - Tidak menerima berkas berukuran `0` byte atau melebihi batas ukuran.
  - Tidak menerima berkas dengan ekstensi tidak didukung atau tanpa ekstensi.

---

## 3. Unit Testing (Vitest — Pola Arrange–Act–Assert)

Sebanyak **15 test case** ditulis dalam 2 berkas test (`src/utils/jobFilters.test.js` dan `src/utils/validation.test.js`) mengikuti pola **Arrange–Act–Assert (AAA)** dengan cakupan *happy path*, *edge case*, dan *invalid input*.

- `src/utils/validation.test.js` — **5 passed**
- `src/utils/jobFilters.test.js` — **10 passed**
- **Total:** **2 Test Files passed | 15 Tests passed (100% hijau)**

![Hasil Unit Test Vitest](./docs/screenshots/01_unit_test_vitest.png)

---

## 4. Audit Performa Awal (Sebelum Optimisasi)

Audit dijalankan pada halaman utama hasil build produksi (`vite preview`) menggunakan **Lighthouse (preset Mobile)** sebelum perubahan kode:

- **Skor Kategori:** Performance **97**, Accessibility **88**, Best Practices **100**, SEO **83**
- **Rekomendasi Teratas Lighthouse:**
  1. **Render-blocking requests** — estimasi penghematan **1.030 ms** (Google Fonts `Inter` dan Font Awesome CDN menghambat render awal).
  2. **Reduce unused JavaScript** — estimasi penghematan **79 KiB** (semua halaman dimuat eager dalam 1 bundle `462,24 kB`).
  3. **Image elements do not have explicit `width` and `height`** — logo `AYOKERJA!` belum memiliki atribut dimensi eksplisit; dan **Font display** (**120 ms**) serta **Reduce unused CSS** (**18 KiB** dari Font Awesome).

![Lighthouse Sebelum Optimisasi](./docs/screenshots/02_lighthouse_before.png)

---

## 5. Optimisasi Performa yang Diterapkan

1. **Debouncing pada input pencarian (`src/hooks/useDebounce.js`)** — menunda eksekusi filter selama `250 ms` di `Home.jsx`, `Jobs.jsx`, dan `Companies.jsx` agar proses filtering tidak berjalan di setiap ketikan.
2. **Menghindari render ulang berlebihan di React** — menambahkan `useMemo` untuk hasil filter, `useCallback` untuk handler, memindahkan konstanta data (`HOME_JOB_CARDS`, `CATEGORY_PILLS`, `COMPANY_LIST`) ke luar komponen, serta mengganti `key={idx}` menjadi `key` stabil (`${job.id}-${t.label}`) di `Home.jsx`.
3. **Load More / Pagination pada halaman utama (`Home.jsx`)** — menampilkan 6 lowongan awal dengan tombol *Tampilkan Lebih Banyak* untuk memperkecil DOM awal.
4. **Optimisasi gambar** — menambahkan atribut eksplisit `width`/`height` pada seluruh `<img>`, `loading="lazy"` dan `decoding="async"` pada logo di bawah fold dan footer, serta `fetchPriority="high"` pada logo navbar.
5. **Code-splitting rute sekunder (`React.lazy` + `Suspense` di `src/App.jsx`)** — memecah bundle halaman `/jobs`, `/companies`, `/login-*`, `/profile`, dan `/company-dashboard`. *(Catatan: halaman utama `Home` tetap dimuat secara eager agar LCP & CLS halaman awal optimal.)*
6. **Pemuatan CSS eksternal secara non-blocking (`index.html`)** — menggunakan `rel="preload" as="style"` + `onload` swap (dengan `<noscript>` fallback) untuk Google Fonts `Inter` dan Font Awesome serta menambahkan `<link rel="preconnect">`.
7. **Peningkatan SEO & Aksesibilitas** — menambahkan `<meta name="description">`, `public/robots.txt`, `aria-label` pada seluruh `<select>`, serta memperbaiki urutan heading (`h4` → `h3`) di `Footer.jsx`.

---

## 6. Perbandingan Audit Performa (Sebelum vs Sesudah)

| Metrik / Audit | Sebelum | Sesudah | Perubahan |
| :--- | ---: | ---: | :--- |
| **Performance Score** | 97 | 88 | -9 (dipengaruhi TBT pasca-FCP) |
| **Accessibility Score** | 88 | **96** | **+8 poin** |
| **Best Practices Score** | 100 | 100 | Stabil (sempurna) |
| **SEO Score** | 83 | **100** | **+17 poin** |
| **First Contentful Paint (FCP)** | 1.7 s | **0.8 s** | **-53% (2,1× lebih cepat)** |
| **Largest Contentful Paint (LCP)** | 1.7 s | **0.8 s** | **-53% (2,1× lebih cepat)** |
| **Speed Index** | 1.9 s | **1.4 s** | **-26%** |
| **Cumulative Layout Shift (CLS)** | 0.008 | 0.016 | Tetap *Good* (≤ 0.1) |
| **Total Blocking Time (TBT)** | 170 ms | 490 ms | Naik di jendela pasca-FCP* |
| **Render-blocking savings** | 1.030 ms | **70 ms** | **-93%** |
| **Unused JavaScript savings** | 79 KiB | **43 KiB** | **-46%** |
| **Ukuran bundle JS awal** | 462.24 kB | **298.53 kB** | **-35%** |
| **Script Evaluation** | 319.3 ms | **245.4 ms** | **-23%** |
| **Script Parsing & Compilation** | 13.6 ms | **6.6 ms** | **-52%** |
| **Main-thread work** | 2.3 s | **2.1 s** | **-9%** |
| **Unsized images audit** | 0.5 | **1.0 (Pass)** | **Teratasi** |

> **Catatan Analisis Teknis:**
> - Pada iterasi pertama, membungkus `Home` dengan `React.lazy` sempat menyebabkan **CLS melonjak ke 0.406** (footer terdorong turun saat chunk `Home` selesai dimuat) dan **LCP menjadi 3.8 s**. Setelah `Home` dikembalikan ke *eager import* (sementara 6 rute sekunder tetap lazy-loaded), **CLS kembali aman (0.008–0.016)** dan **LCP turun ke 0.8 s**.
> - *Walaupun **Script Evaluation** turun `319 ms → 245 ms`, **TBT** tercatat lebih tinggi (`170 ms → 490 ms`) karena pemuatan non-blocking membuat **FCP terjadi jauh lebih awal (0.8 s)** sehingga sebagian kerja *style/layout* saat CSS ikon Font Awesome CDN tiba kini jatuh di dalam jendela pengukuran TBT (pasca-FCP) yang sebelumnya tertutup oleh *render-blocking* 1.030 ms.

![Lighthouse Sesudah Optimisasi](./docs/screenshots/03_lighthouse_after.png)

---

## 7. Tampilan Aplikasi (Desktop & Mobile)

### Desktop (1440×900 — Halaman Utama)
![Tampilan Desktop Home](./docs/screenshots/04_desktop_home.png)

### Desktop (1440×900 — Katalog Lowongan)
![Tampilan Desktop Jobs](./docs/screenshots/06_desktop_jobs.png)

### Mobile (390×844 — Halaman Utama)
![Tampilan Mobile Home](./docs/screenshots/05_mobile_home.png)
