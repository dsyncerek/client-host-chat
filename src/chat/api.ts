import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
  type DocumentSnapshot,
  type Timestamp,
} from 'firebase/firestore';
import { getDb } from '../firebase';
import type { Chat, Message, MessageOwner } from './types';

export type Unsubscribe = () => void;
export type Subscribe<T> = (onNext: (value: T) => void, onError: (error: Error) => void) => Unsubscribe;

interface ChatData {
  name: string;
  createdAt: Timestamp;
  lastMessageAt: Timestamp;
}

interface MessageData {
  content: string;
  owner: MessageOwner;
  createdAt: Timestamp;
}

const CHATS = 'chats';
const MESSAGES = 'messages';
const SNAPSHOT_OPTIONS = { serverTimestamps: 'estimate' } as const;

export function toChat(snapshot: DocumentSnapshot): Chat {
  const data = snapshot.data(SNAPSHOT_OPTIONS) as ChatData;
  return {
    id: snapshot.id,
    name: data.name,
    createdAt: data.createdAt.toDate(),
    lastMessageAt: data.lastMessageAt.toDate(),
  };
}

export function toMessage(snapshot: DocumentSnapshot): Message {
  const data = snapshot.data(SNAPSHOT_OPTIONS) as MessageData;
  return { id: snapshot.id, content: data.content, owner: data.owner, createdAt: data.createdAt.toDate() };
}

export async function createChat(name: string): Promise<string> {
  const now = serverTimestamp();
  const { id } = await addDoc(collection(getDb(), CHATS), { name, createdAt: now, lastMessageAt: now });
  return id;
}

export async function sendMessage(chatId: string, content: string, owner: MessageOwner): Promise<void> {
  const db = getDb();
  const chatRef = doc(db, CHATS, chatId);
  const batch = writeBatch(db);

  batch.set(doc(collection(chatRef, MESSAGES)), { content, owner, createdAt: serverTimestamp() });
  batch.update(chatRef, { lastMessageAt: serverTimestamp() });
  await batch.commit();
}

export function subscribeChat(chatId: string): Subscribe<Chat | null> {
  return (onNext, onError) =>
    onSnapshot(
      doc(getDb(), CHATS, chatId),
      snapshot => {
        onNext(snapshot.exists() ? toChat(snapshot) : null);
      },
      onError,
    );
}

export function subscribeChats(): Subscribe<Chat[]> {
  return (onNext, onError) =>
    onSnapshot(
      query(collection(getDb(), CHATS), orderBy('lastMessageAt', 'desc')),
      snapshot => {
        onNext(snapshot.docs.map(toChat));
      },
      onError,
    );
}

export function subscribeMessages(chatId: string): Subscribe<Message[]> {
  return (onNext, onError) =>
    onSnapshot(
      query(collection(getDb(), CHATS, chatId, MESSAGES), orderBy('createdAt')),
      snapshot => {
        onNext(snapshot.docs.map(toMessage));
      },
      onError,
    );
}
