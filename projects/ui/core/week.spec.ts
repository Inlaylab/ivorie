import { describe, expect, it } from 'vitest';
import { ivWeekStart } from './week';

describe('ivWeekStart', () => {
  it('follows the region of the locale, Monday elsewhere and for a bad tag', () => {
    expect(['en-US', 'en-GB', 'ar-EG', 'dv-MV', 'not a tag'].map(ivWeekStart)).toEqual([0, 1, 6, 5, 1]);
  });
});
