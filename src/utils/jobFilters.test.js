import { describe, it, expect } from 'vitest';
import { matchesProvinceOrCity, filterJobs } from './jobFilters';

const sampleJobs = [
  {
    id: 1,
    title: 'Senior Cloud & DevOps Engineer',
    company: 'PT Google Indonesia',
    location: 'Jakarta Pusat',
    category: 'Cloud & Infra',
    categoryKey: 'IT',
    categoryLabel: 'Cloud Infrastructure',
    type: 'Hybrid',
  },
  {
    id: 2,
    title: 'Senior UI/UX & Visual Designer',
    company: 'PT Adobe Systems Indonesia',
    location: 'Bandung, Jawa Barat',
    category: 'UI/UX Design',
    categoryKey: 'Design',
    categoryLabel: 'UI/UX Design',
    type: 'Remote',
  },
  {
    id: 3,
    title: 'Senior Frontend React Engineer',
    company: 'PT Global Solusi Digital',
    location: 'Remote (Kerja Jarak Jauh)',
    category: 'AI & Software',
    categoryKey: 'IT',
    categoryLabel: 'Software Engineering',
    type: 'Remote',
  },
  {
    id: 4,
    title: 'Restaurant Operations & QA Lead',
    company: 'PT Sari Burger Indonesia',
    location: 'Surabaya, Jawa Timur',
    category: 'Operations & F&B',
    categoryKey: 'Operations',
    categoryLabel: 'Operations & F&B',
    type: 'Full-time',
  },
];

describe('matchesProvinceOrCity', () => {
  it('mencocokkan kota alias provinsi secara case-insensitive (happy path)', () => {
    // Arrange
    const jobLocation = 'SCBD, Jakarta Selatan';
    const filterProvince = 'jakarta';

    // Act
    const result = matchesProvinceOrCity(jobLocation, filterProvince);

    // Assert
    expect(result).toBe(true);
  });

  it('mencocokkan filter Jawa Barat dengan lokasi Bandung', () => {
    // Arrange
    const jobLocation = 'Bandung, Jawa Barat';
    const filterProvince = 'Jawa Barat';

    // Act
    const result = matchesProvinceOrCity(jobLocation, filterProvince);

    // Assert
    expect(result).toBe(true);
  });

  it('mencocokkan filter Remote dengan kata kunci jarak jauh atau WFA', () => {
    // Arrange
    const jobLocation = 'Kerja Jarak Jauh (WFA)';
    const filterProvince = 'Remote';

    // Act
    const result = matchesProvinceOrCity(jobLocation, filterProvince);

    // Assert
    expect(result).toBe(true);
  });

  it('mengembalikan true jika filter provinsi kosong atau hanya spasi (edge case)', () => {
    // Arrange
    const jobLocation = 'Denpasar, Bali';
    const filterProvince = '   ';

    // Act
    const result = matchesProvinceOrCity(jobLocation, filterProvince);

    // Assert
    expect(result).toBe(true);
  });

  it('mengembalikan false tanpa error untuk input lokasi tidak valid atau tidak cocok', () => {
    // Arrange
    const invalidLocation = null;
    const filterProvince = 'Jawa Timur';

    // Act
    const resultNull = matchesProvinceOrCity(invalidLocation, filterProvince);
    const resultMismatch = matchesProvinceOrCity('Denpasar, Bali', 'Sulawesi Selatan');

    // Assert
    expect(resultNull).toBe(false);
    expect(resultMismatch).toBe(false);
  });
});

describe('filterJobs', () => {
  it('memfilter lowongan berdasarkan kata kunci judul atau perusahaan (happy path)', () => {
    // Arrange
    const criteria = { searchQuery: '  google  ' };

    // Act
    const result = filterJobs(sampleJobs, criteria);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it('memfilter kombinasi kategori, lokasi, dan tipe kerja', () => {
    // Arrange
    const criteria = {
      category: 'Design',
      location: 'Jawa Barat',
      type: 'Remote',
    };

    // Act
    const result = filterJobs(sampleJobs, criteria);

    // Assert
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe('Senior UI/UX & Visual Designer');
  });

  it('memfilter hanya lowongan tersimpan saat onlySaved aktif', () => {
    // Arrange
    const criteria = {
      onlySaved: true,
      savedJobIds: [2, 4],
    };

    // Act
    const result = filterJobs(sampleJobs, criteria);

    // Assert
    expect(result.map((j) => j.id)).toEqual([2, 4]);
  });

  it('mengembalikan seluruh data jika kategori adalah "Semua" tanpa memutasi input (edge case)', () => {
    // Arrange
    const originalSnapshot = [...sampleJobs];
    const criteria = { category: 'Semua', searchQuery: '' };

    // Act
    const result = filterJobs(sampleJobs, criteria);

    // Assert
    expect(result).toHaveLength(sampleJobs.length);
    expect(result).not.toBe(sampleJobs);
    expect(sampleJobs).toEqual(originalSnapshot);
  });

  it('mengembalikan array kosong jika input jobs bukan array atau null (invalid input)', () => {
    // Arrange
    const invalidJobs = null;

    // Act
    const resultNull = filterJobs(invalidJobs, { searchQuery: 'react' });
    const resultString = filterJobs('bukan-array', { category: 'IT' });

    // Assert
    expect(resultNull).toEqual([]);
    expect(resultString).toEqual([]);
  });
});
