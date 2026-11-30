import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { readStorage, useStoredState, writeStorage } from './storage';

describe('storage', () => {
  it('reads, writes and removes values', () => {
    writeStorage('key', 'value');
    expect(readStorage('key')).toBe('value');

    writeStorage('key', null);
    expect(readStorage('key')).toBeNull();
  });

  it('ignores unavailable storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(readStorage('key')).toBeNull();
    expect(() => {
      writeStorage('key', 'value');
    }).not.toThrow();
    vi.restoreAllMocks();
  });

  it('keeps state in sync with storage', () => {
    localStorage.setItem('key', 'initial');
    const { result } = renderHook(() => useStoredState('key'));
    expect(result.current[0]).toBe('initial');

    act(() => {
      result.current[1]('next');
    });
    expect(result.current[0]).toBe('next');
    expect(localStorage.getItem('key')).toBe('next');
  });
});
