import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Subscribe } from './api';
import { useSubscription } from './hooks';

describe('useSubscription', () => {
  const controllable = () => {
    const unsubscribe = vi.fn();
    const listeners: { onNext?: (value: string) => void; onError?: (error: Error) => void } = {};
    const subscribe: Subscribe<string> = (onNext, onError) => {
      Object.assign(listeners, { onNext, onError });
      return unsubscribe;
    };
    return { subscribe, listeners, unsubscribe };
  };

  it('is loading until the first value arrives', () => {
    const { subscribe, listeners } = controllable();
    const { result } = renderHook(() => useSubscription(subscribe));

    expect(result.current).toEqual({ status: 'loading' });
    act(() => listeners.onNext?.('value'));
    expect(result.current).toEqual({ status: 'success', data: 'value' });
  });

  it('reports listener errors instead of loading forever', () => {
    const { subscribe, listeners } = controllable();
    const { result } = renderHook(() => useSubscription(subscribe));

    act(() => listeners.onError?.(new Error('permission-denied')));
    expect(result.current).toEqual({ status: 'error', error: new Error('permission-denied') });
  });

  it('reports errors thrown while subscribing', () => {
    const subscribe: Subscribe<string> = () => {
      throw new Error('Missing environment variables');
    };
    const { result } = renderHook(() => useSubscription(subscribe));

    expect(result.current).toEqual({ status: 'error', error: new Error('Missing environment variables') });
  });

  it('resets to loading and resubscribes when the source changes', () => {
    const first = controllable();
    const second = controllable();
    const { result, rerender, unmount } = renderHook(({ subscribe }) => useSubscription(subscribe), {
      initialProps: { subscribe: first.subscribe },
    });

    act(() => first.listeners.onNext?.('first'));
    rerender({ subscribe: second.subscribe });

    expect(first.unsubscribe).toHaveBeenCalled();
    expect(result.current).toEqual({ status: 'loading' });

    unmount();
    expect(second.unsubscribe).toHaveBeenCalled();
  });
});
