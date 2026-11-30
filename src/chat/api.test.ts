import * as firestore from 'firebase/firestore';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getDb } from '../firebase';
import { createChat, sendMessage, subscribeChat, subscribeChats, subscribeMessages, toChat, toMessage } from './api';

vi.mock('../firebase', () => ({ getDb: vi.fn() }));
vi.mock('firebase/firestore', () => ({
  addDoc: vi.fn(),
  collection: vi.fn(),
  doc: vi.fn(),
  onSnapshot: vi.fn(),
  orderBy: vi.fn(),
  query: vi.fn(),
  serverTimestamp: vi.fn(),
  writeBatch: vi.fn(),
}));

const db = { type: 'db' } as unknown as firestore.Firestore;
const timestamp = (iso: string) => ({ toDate: () => new Date(iso) });
const readData = vi.fn();
const snapshot = (id: string, data: object | undefined) =>
  ({
    id,
    exists: () => data !== undefined,
    data: (options: unknown) => {
      readData(options);
      return data;
    },
  }) as unknown as firestore.DocumentSnapshot;

const chatSnapshot = snapshot('chat-1', {
  name: 'Alice',
  createdAt: timestamp('2026-01-01T10:00:00Z'),
  lastMessageAt: timestamp('2026-01-01T10:05:00Z'),
});
const messageSnapshot = snapshot('message-1', {
  content: 'Hi',
  owner: 'host',
  createdAt: timestamp('2026-01-01T10:01:00Z'),
});

beforeEach(() => {
  vi.mocked(getDb).mockReturnValue(db);
  vi.mocked(firestore.serverTimestamp).mockReturnValue('SERVER_TIME' as unknown as firestore.FieldValue);
  vi.mocked(firestore.collection).mockImplementation((...args: unknown[]) => args.slice(1).join('/') as never);
  vi.mocked(firestore.doc).mockImplementation((...args: unknown[]) => ['doc', ...args.slice(1)].join(':') as never);
  vi.mocked(firestore.query).mockImplementation((...args: unknown[]) => args as never);
  vi.mocked(firestore.orderBy).mockImplementation((...args: unknown[]) => `orderBy(${args.join(',')})` as never);
});

describe('converters', () => {
  it('maps snapshots with estimated server timestamps', () => {
    expect(toChat(chatSnapshot)).toEqual({
      id: 'chat-1',
      name: 'Alice',
      createdAt: new Date('2026-01-01T10:00:00Z'),
      lastMessageAt: new Date('2026-01-01T10:05:00Z'),
    });
    expect(toMessage(messageSnapshot)).toEqual({
      id: 'message-1',
      content: 'Hi',
      owner: 'host',
      createdAt: new Date('2026-01-01T10:01:00Z'),
    });
    expect(readData).toHaveBeenCalledWith({ serverTimestamps: 'estimate' });
  });
});

describe('writes', () => {
  it('creates a chat with server timestamps', async () => {
    vi.mocked(firestore.addDoc).mockResolvedValue({ id: 'new-chat' } as unknown as firestore.DocumentReference);

    await expect(createChat('Alice')).resolves.toBe('new-chat');
    expect(firestore.addDoc).toHaveBeenCalledWith('chats', {
      name: 'Alice',
      createdAt: 'SERVER_TIME',
      lastMessageAt: 'SERVER_TIME',
    });
  });

  it('adds a message and bumps the chat activity in one batch', async () => {
    const batch = { set: vi.fn(), update: vi.fn(), commit: vi.fn().mockResolvedValue(undefined) };
    vi.mocked(firestore.writeBatch).mockReturnValue(batch as unknown as firestore.WriteBatch);

    await sendMessage('chat-1', 'Hello', 'client');

    expect(batch.set).toHaveBeenCalledWith(expect.anything(), {
      content: 'Hello',
      owner: 'client',
      createdAt: 'SERVER_TIME',
    });
    expect(batch.update).toHaveBeenCalledWith('doc:chats:chat-1', { lastMessageAt: 'SERVER_TIME' });
    expect(batch.commit).toHaveBeenCalled();
  });

  it('propagates write errors', async () => {
    const batch = { set: vi.fn(), update: vi.fn(), commit: vi.fn().mockRejectedValue(new Error('denied')) };
    vi.mocked(firestore.writeBatch).mockReturnValue(batch as unknown as firestore.WriteBatch);

    await expect(sendMessage('chat-1', 'Hello', 'host')).rejects.toThrow('denied');
  });
});

describe('subscriptions', () => {
  const listen = () => {
    const unsubscribe = vi.fn();
    vi.mocked(firestore.onSnapshot).mockReturnValue(unsubscribe);
    const onNext = vi.fn();
    const onError = vi.fn();
    const next = (value: unknown) => {
      const callback = vi.mocked(firestore.onSnapshot).mock.calls[0]?.[1] as (snapshot: unknown) => void;
      callback(value);
    };
    return { unsubscribe, onNext, onError, next };
  };

  it('emits a chat or null when it does not exist', () => {
    const { unsubscribe, onNext, onError, next } = listen();

    expect(subscribeChat('chat-1')(onNext, onError)).toBe(unsubscribe);
    expect(firestore.onSnapshot).toHaveBeenCalledWith('doc:chats:chat-1', expect.any(Function), onError);

    next(chatSnapshot);
    next(snapshot('chat-1', undefined));
    expect(onNext.mock.calls).toEqual([[toChat(chatSnapshot)], [null]]);
  });

  it('orders chats by latest activity', () => {
    const { onNext, onError, next } = listen();

    subscribeChats()(onNext, onError);
    next({ docs: [chatSnapshot] });

    expect(firestore.onSnapshot).toHaveBeenCalledWith(
      ['chats', 'orderBy(lastMessageAt,desc)'],
      expect.any(Function),
      onError,
    );
    expect(onNext).toHaveBeenCalledWith([toChat(chatSnapshot)]);
  });

  it('orders messages by server time', () => {
    const { onNext, onError, next } = listen();

    subscribeMessages('chat-1')(onNext, onError);
    next({ docs: [messageSnapshot] });

    expect(firestore.onSnapshot).toHaveBeenCalledWith(
      ['chats/chat-1/messages', 'orderBy(createdAt)'],
      expect.any(Function),
      onError,
    );
    expect(onNext).toHaveBeenCalledWith([toMessage(messageSnapshot)]);
  });
});
