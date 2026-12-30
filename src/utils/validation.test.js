import { describe, it, expect } from 'vitest';
import { validateResumeFile, DEFAULT_MAX_RESUME_BYTES } from './validation';

describe('validateResumeFile', () => {
  it('menerima berkas PDF dengan ukuran valid di bawah batas 5MB (happy path)', () => {
    // Arrange
    const file = { name: 'CV_Fadhil_2026.pdf', size: 1024 * 500 };

    // Act
    const result = validateResumeFile(file);

    // Assert
    expect(result).toEqual({ valid: true, error: null });
  });

  it('menerima berkas DOCX dengan ekstensi huruf besar (case-insensitive)', () => {
    // Arrange
    const file = { name: 'Resume_Terbaru.DOCX', size: DEFAULT_MAX_RESUME_BYTES };

    // Act
    const result = validateResumeFile(file);

    // Assert
    expect(result).toEqual({ valid: true, error: null });
  });

  it('menolak berkas dengan ukuran melebihi batas maksimal 5MB (edge case)', () => {
    // Arrange
    const file = { name: 'CV_Besar.pdf', size: DEFAULT_MAX_RESUME_BYTES + 1 };

    // Act
    const result = validateResumeFile(file);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toContain('5MB');
  });

  it('menolak berkas dengan ekstensi tidak didukung', () => {
    // Arrange
    const file = { name: 'malware.exe', size: 2048 };

    // Act
    const result = validateResumeFile(file);

    // Assert
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/PDF, DOC, atau DOCX/i);
  });

  it('menolak input null, undefined, atau ukuran 0 byte tanpa throw error (invalid input)', () => {
    // Arrange
    const nullFile = null;
    const emptyFile = { name: 'kosong.pdf', size: 0 };

    // Act
    const resultNull = validateResumeFile(nullFile);
    const resultEmpty = validateResumeFile(emptyFile);

    // Assert
    expect(resultNull.valid).toBe(false);
    expect(resultEmpty.valid).toBe(false);
    expect(resultEmpty.error).toBeTruthy();
  });
});
