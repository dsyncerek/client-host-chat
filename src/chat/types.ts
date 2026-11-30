export type MessageOwner = 'client' | 'host';

export interface Chat {
  id: string;
  name: string;
  createdAt: Date;
  lastMessageAt: Date;
}

export interface Message {
  id: string;
  content: string;
  owner: MessageOwner;
  createdAt: Date;
}

export const MAX_NAME_LENGTH = 50;
export const MAX_MESSAGE_LENGTH = 1000;
