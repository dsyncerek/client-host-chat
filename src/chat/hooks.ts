import { useEffect, useMemo, useState } from 'react';
import { subscribeChat, subscribeChats, subscribeMessages, type Subscribe } from './api';

export type SubscriptionState<T> =
  { status: 'loading' } | { status: 'success'; data: T } | { status: 'error'; error: Error };

export function useSubscription<T>(subscribe: Subscribe<T>): SubscriptionState<T> {
  const [result, setResult] = useState<{ source: Subscribe<T>; state: SubscriptionState<T> }>();

  useEffect(() => {
    const onNext = (data: T) => {
      setResult({ source: subscribe, state: { status: 'success', data } });
    };
    const onError = (error: Error) => {
      setResult({ source: subscribe, state: { status: 'error', error } });
    };

    try {
      return subscribe(onNext, onError);
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  }, [subscribe]);

  return result?.source === subscribe ? result.state : { status: 'loading' };
}

export const useChat = (chatId: string) => useSubscription(useMemo(() => subscribeChat(chatId), [chatId]));

export const useChats = () => useSubscription(useMemo(() => subscribeChats(), []));

export const useMessages = (chatId: string) => useSubscription(useMemo(() => subscribeMessages(chatId), [chatId]));
