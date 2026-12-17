import { describe, expect, it } from 'vitest';

import { IvFilterRule, ivApplyFilters } from './apply';

const rows = [
  { id: 1, title: 'Fix login', points: 3, status: 'open', due: new Date(2026, 11, 1), tags: ['web'] },
  { id: 2, title: 'Write docs', points: 8, status: 'done', due: new Date(2026, 11, 20), tags: ['docs', 'web'] },
  { id: 3, title: '', points: null, status: null, due: null, tags: [] },
];
type Row = (typeof rows)[number];
const ids = (...rules: IvFilterRule[]) =>
  ivApplyFilters(rows, rules, (row: Row, field) => row[field as keyof Row]).map((r) => r.id);

describe('ivApplyFilters', () => {
  it('keeps every row without rules, and ignores rules with no value yet', () => {
    expect(ids()).toEqual([1, 2, 3]);
    expect(ids({ field: 'title', operator: 'contains', value: '' })).toEqual([1, 2, 3]);
    expect(ids({ field: 'status', operator: 'is', value: [] })).toEqual([1, 2, 3]);
    expect(ids({ field: 'points', operator: 'gt', value: null })).toEqual([1, 2, 3]);
  });

  it('matches text without case; negations keep empty cells', () => {
    expect(ids({ field: 'title', operator: 'contains', value: 'LOG' })).toEqual([1]);
    expect(ids({ field: 'title', operator: 'not-contains', value: 'log' })).toEqual([2, 3]);
    expect(ids({ field: 'title', operator: 'is', value: 'write docs' })).toEqual([2]);
    expect(ids({ field: 'title', operator: 'is-not', value: 'write docs' })).toEqual([1, 3]);
  });

  it('compares numbers; an empty cell never matches a comparison', () => {
    expect(ids({ field: 'points', operator: 'gt', value: 3 })).toEqual([2]);
    expect(ids({ field: 'points', operator: 'lt', value: 8 })).toEqual([1]);
    expect(ids({ field: 'points', operator: 'is', value: 8 })).toEqual([2]);
    expect(ids({ field: 'points', operator: 'is', value: 0 })).toEqual([]);
  });

  it('compares calendar days', () => {
    expect(ids({ field: 'due', operator: 'is', value: '2026-12-01' })).toEqual([1]);
    expect(ids({ field: 'due', operator: 'before', value: '2026-12-20' })).toEqual([1]);
    expect(ids({ field: 'due', operator: 'after', value: '2026-12-01' })).toEqual([2]);
  });

  it('select values match any of the picked ones, also in list cells', () => {
    expect(ids({ field: 'status', operator: 'is', value: ['open', 'done'] })).toEqual([1, 2]);
    expect(ids({ field: 'status', operator: 'is-not', value: ['open'] })).toEqual([2, 3]);
    expect(ids({ field: 'tags', operator: 'is', value: ['docs'] })).toEqual([2]);
  });

  it('joins rules with AND', () => {
    expect(
      ids({ field: 'tags', operator: 'is', value: ['web'] }, { field: 'points', operator: 'lt', value: 5 }),
    ).toEqual([1]);
  });
});
