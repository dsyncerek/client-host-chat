import type { Chat, Message } from '../chat/types';

export const makeChat = (overrides: Partial<Chat> = {}): Chat => ({
  id: 'chat-1',
  name: 'Alice',
  createdAt: new Date('2026-01-01T10:00:00Z'),
  lastMessageAt: new Date('2026-01-01T10:05:00Z'),
  ...overrides,
});

export const makeMessage = (overrides: Partial<Message> = {}): Message => ({
  id: 'message-1',
  content: 'Hello',
  owner: 'client',
  createdAt: new Date('2026-01-01T10:01:00Z'),
  ...overrides,
});
