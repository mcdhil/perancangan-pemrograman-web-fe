export const DEFAULT_MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx'];

/**
 * Kontrak Fungsi: validateResumeFile(file, maxSizeBytes)
 *
 * Seharusnya:
 * - Menerima objek berkas ({ name, size }) dengan ekstensi .pdf, .doc, atau .docx
 *   (case-insensitive) dan ukuran lebih dari 0 serta tidak melebihi maxSizeBytes.
 * - Mengembalikan { valid: true, error: null } bila berkas valid.
 * - Mengembalikan { valid: false, error: '<pesan>' } bila tidak valid.
 *
 * Tidak seharusnya:
 * - Tidak melempar error jika file null, undefined, atau bukan objek.
 * - Tidak menerima berkas kosong (size <= 0) atau melebihi batas ukuran.
 * - Tidak menerima berkas dengan ekstensi tidak didukung atau tanpa ekstensi.
 */
export function validateResumeFile(file, maxSizeBytes = DEFAULT_MAX_RESUME_BYTES) {
  if (!file || typeof file !== 'object') {
    return { valid: false, error: 'Berkas resume belum dipilih.' };
  }

  const fileName = typeof file.name === 'string' ? file.name.trim() : '';
  if (!fileName) {
    return { valid: false, error: 'Nama berkas resume tidak valid.' };
  }

  const lowerName = fileName.toLowerCase();
  const hasAllowedExtension = ALLOWED_RESUME_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasAllowedExtension) {
    return {
      valid: false,
      error: 'Format berkas harus berupa PDF, DOC, atau DOCX.',
    };
  }

  if (typeof file.size !== 'number' || Number.isNaN(file.size) || file.size <= 0) {
    return { valid: false, error: 'Ukuran berkas resume tidak valid atau kosong.' };
  }

  if (file.size > maxSizeBytes) {
    const maxMb = (maxSizeBytes / (1024 * 1024)).toFixed(0);
    return { valid: false, error: `Ukuran berkas melebihi batas maksimal ${maxMb}MB.` };
  }

  return { valid: true, error: null };
}
