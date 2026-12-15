import { describe, expect, it } from 'vitest';
import { FILL_PRESET, decodePreset, encodePreset } from './preset-code';

// Made by the 1.1 CLI, before fontHeading.
const CODE_1_1 =
  'ivp1_eyJiYXNlQ29sb3IiOiJuZXV0cmFsIiwiZm9udCI6InN5c3RlbSIsInJhZGl1cyI6ImRlZmF1bHQiLCJzdHlsZSI6Im1haWEifQ';

describe('preset code', () => {
  it('a 1.1 code (maia, removed in 2.0) gives clay', () => {
    expect(encodePreset({ ...FILL_PRESET, theme: 'maia' })).toBe(CODE_1_1);
    expect(decodePreset(CODE_1_1)).toEqual({ ...FILL_PRESET, theme: 'clay' });
  });

  it('bad input gives null, never throws', () => {
    for (const bad of ['ivp1_!!', 'ivp1_e30', 'nope', '', 'ivp1_' + btoa('[1]')]) expect(decodePreset(bad)).toBeNull();
  });

  it('iconLibrary is left out at lucide and kept otherwise', () => {
    const tabler = { ...FILL_PRESET, iconLibrary: 'tabler' };
    expect(encodePreset(tabler)).not.toBe(CODE_1_1);
    expect(decodePreset(encodePreset(tabler))).toEqual(tabler);
  });
});
