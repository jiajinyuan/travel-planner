import { describe, expect, it } from 'vitest';

import { formatDateTimeDisplay } from '../dateTime.js';

describe('formatDateTimeDisplay', () => {
  it('formats ISO datetime strings for display without changing the clock time', () => {
    expect(formatDateTimeDisplay('2026-03-22T14:08:22.202Z')).toBe('2026-03-22 14:08:22');
  });

  it('keeps already formatted datetime strings unchanged', () => {
    expect(formatDateTimeDisplay('2026-03-22 14:08:22')).toBe('2026-03-22 14:08:22');
  });

  it('returns an empty string for missing values', () => {
    expect(formatDateTimeDisplay('')).toBe('');
    expect(formatDateTimeDisplay(null)).toBe('');
    expect(formatDateTimeDisplay(undefined)).toBe('');
  });
});
