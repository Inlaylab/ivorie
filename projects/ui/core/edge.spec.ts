import { describe, expect, it } from 'vitest';
import { ivEdgePath } from './edge';

const box = (x: number, y: number) => ({ x, y, width: 40, height: 20 });

describe('ivEdgePath', () => {
  it('joins the facing sides of boxes side by side', () => {
    expect(ivEdgePath(box(0, 0), box(100, 40))).toBe('M 40 10 C 70 10, 70 50, 100 50');
    expect(ivEdgePath(box(100, 0), box(0, 0))).toBe('M 100 10 C 70 10, 70 10, 40 10');
  });

  it('joins top and bottom when one box is below the other', () => {
    expect(ivEdgePath(box(0, 0), box(10, 100))).toBe('M 20 20 C 20 60, 30 60, 30 100');
    expect(ivEdgePath(box(0, 100), box(0, 0))).toBe('M 20 100 C 20 60, 20 60, 20 20');
  });
});
