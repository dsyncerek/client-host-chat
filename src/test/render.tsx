import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { App } from '../App';
import * as api from '../chat/api';
import type { Chat, Message } from '../chat/types';

export interface ApiState {
  chat?: Chat | null;
  chats?: Chat[];
  messages?: Record<string, Message[]>;
  error?: Error;
}

const emit =
  <T,>(value: T | undefined, error?: Error): api.Subscribe<T> =>
  (onNext, onError) => {
    if (error) {
      onError(error);
    } else if (value !== undefined) {
      onNext(value);
    }
    return vi.fn();
  };

export function mockApi({ chat, chats, messages = {}, error }: ApiState = {}) {
  vi.mocked(api.subscribeChat).mockImplementation(() => emit(chat, error));
  vi.mocked(api.subscribeChats).mockImplementation(() => emit(chats, error));
  vi.mocked(api.subscribeMessages).mockImplementation(chatId => emit(messages[chatId] ?? []));
  vi.mocked(api.createChat).mockResolvedValue('new-chat');
  vi.mocked(api.sendMessage).mockResolvedValue();
}

export function renderApp(path = '/') {
  return {
    user: userEvent.setup(),
    ...render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    ),
  };
}
