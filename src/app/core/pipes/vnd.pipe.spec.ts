import { VndPipe, formatVnd } from './vnd.pipe';

describe('formatVnd', () => {
  it('groups thousands with dots and appends the dong sign', () => {
    expect(formatVnd(524000)).toBe('524.000₫');
    expect(formatVnd(1699000)).toBe('1.699.000₫');
    expect(formatVnd(0)).toBe('0₫');
    expect(formatVnd(999)).toBe('999₫');
  });

  it('is exposed as the "vnd" pipe', () => {
    expect(new VndPipe().transform(349000)).toBe('349.000₫');
  });
});
