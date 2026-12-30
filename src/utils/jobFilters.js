const PROVINCE_KEYWORD_MAP = {
  jakarta: ['jakarta', 'dki', 'scbd', 'senayan', 'thamrin', 'kuningan', 'sudirman'],
  'jawa barat': ['jawa barat', 'jabar', 'bandung', 'bekasi', 'bogor', 'depok', 'cimahi', 'cikarang', 'karawang'],
  'jawa tengah': ['jawa tengah', 'jateng', 'semarang', 'solo', 'surakarta', 'yogyakarta', 'jogja'],
  'jawa timur': ['jawa timur', 'jatim', 'surabaya', 'malang', 'sidoarjo', 'gresik'],
  'sulawesi selatan': ['sulawesi selatan', 'sulsel', 'makassar', 'gowa', 'maros'],
  bali: ['bali', 'denpasar', 'badung', 'kuta', 'ubud'],
};

/**
 * Kontrak Fungsi: matchesProvinceOrCity(jobLocation, filterProvince)
 *
 * Seharusnya:
 * - Mengembalikan true jika filterProvince kosong / null / undefined / hanya spasi.
 * - Mencocokkan nama provinsi, kota, atau alias wilayah (case-insensitive & trim).
 * - Mendukung filter khusus "remote" (remote, jarak jauh, wfa) dan "hybrid".
 *
 * Tidak seharusnya:
 * - Tidak melempar error jika input null, undefined, atau bukan string.
 * - Tidak mengembalikan true jika filterProvince diisi namun lokasi kosong/tidak cocok.
 */
export function matchesProvinceOrCity(jobLocation = '', filterProvince = '') {
  if (typeof filterProvince !== 'string') return true;
  const prov = filterProvince.trim().toLowerCase();
  if (!prov) return true;

  if (typeof jobLocation !== 'string') return false;
  const loc = jobLocation.trim().toLowerCase();
  if (!loc) return false;

  if (prov === 'remote') {
    return loc.includes('remote') || loc.includes('jarak jauh') || loc.includes('wfa');
  }

  if (prov === 'hybrid') {
    return loc.includes('hybrid');
  }

  const keywords = PROVINCE_KEYWORD_MAP[prov] || [prov];
  return keywords.some((kw) => loc.includes(kw));
}

/**
 * Kontrak Fungsi: filterJobs(jobs, criteria)
 *
 * Seharusnya:
 * - Memfilter array lowongan berdasarkan searchQuery (judul/perusahaan),
 *   category (cocok dengan category, categoryKey, atau categoryLabel),
 *   location (menggunakan matchesProvinceOrCity), type, dan tab favorit (onlySaved).
 * - Menganggap category kosong atau "Semua" sebagai tanpa filter kategori.
 * - Mengembalikan array baru tanpa memutasi array input.
 *
 * Tidak seharusnya:
 * - Tidak melempar error jika jobs bukan array atau bernilai null/undefined (hasil []).
 * - Tidak melempar error jika field pada item lowongan bernilai kosong/undefined.
 * - Tidak mengubah (mutate) array jobs maupun item di dalamnya.
 */
export function filterJobs(jobs, criteria = {}) {
  if (!Array.isArray(jobs)) return [];

  const {
    searchQuery = '',
    category = '',
    location = '',
    type = '',
    savedJobIds = [],
    onlySaved = false,
  } = criteria && typeof criteria === 'object' ? criteria : {};

  const normalizedQuery = typeof searchQuery === 'string' ? searchQuery.trim().toLowerCase() : '';
  const normalizedCategory = typeof category === 'string' ? category.trim().toLowerCase() : '';
  const normalizedType = typeof type === 'string' ? type.trim().toLowerCase() : '';
  const savedSet = new Set(Array.isArray(savedJobIds) ? savedJobIds : []);

  return jobs.filter((job) => {
    if (!job || typeof job !== 'object') return false;

    if (onlySaved && !savedSet.has(job.id)) {
      return false;
    }

    if (normalizedCategory && normalizedCategory !== 'semua') {
      const cat = String(job.category || '').toLowerCase();
      const catKey = String(job.categoryKey || '').toLowerCase();
      const catLabel = String(job.categoryLabel || '').toLowerCase();
      const matchesCat =
        cat === normalizedCategory ||
        catKey === normalizedCategory ||
        catLabel.includes(normalizedCategory);
      if (!matchesCat) return false;
    }

    if (normalizedQuery) {
      const title = String(job.title || '').toLowerCase();
      const company = String(job.company || '').toLowerCase();
      if (!title.includes(normalizedQuery) && !company.includes(normalizedQuery)) {
        return false;
      }
    }

    if (location && !matchesProvinceOrCity(job.location, location)) {
      return false;
    }

    if (normalizedType && String(job.type || '').toLowerCase() !== normalizedType) {
      return false;
    }

    return true;
  });
}
