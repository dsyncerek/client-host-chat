import { useEffect, useRef } from 'react';
import { formatMessageTime } from '../format';
import type { Message, MessageOwner } from '../chat/types';

interface MessageListProps {
  messages: Message[];
  viewer: MessageOwner;
}

export const MessageList = ({ messages, viewer }: MessageListProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div ref={ref} className="message-list d-flex flex-column gap-2 p-3" aria-live="polite">
      {!messages.length && <p className="text-body-secondary text-center my-auto">No messages yet.</p>}
      {messages.map(message => {
        const own = message.owner === viewer;

        return (
          <div key={message.id} className={`message ${own ? 'align-self-end text-end' : 'align-self-start'}`}>
            <div className={`rounded-3 px-3 py-2 text-start ${own ? 'text-bg-primary' : 'bg-body-secondary'}`}>
              {message.content}
            </div>
            <time className="text-body-secondary small" dateTime={message.createdAt.toISOString()}>
              {formatMessageTime(message.createdAt)}
            </time>
          </div>
        );
      })}
    </div>
  );
};
