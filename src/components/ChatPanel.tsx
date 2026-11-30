import { useId, type ReactNode } from 'react';
import { sendMessage } from '../chat/api';
import { useMessages } from '../chat/hooks';
import { MAX_MESSAGE_LENGTH, type Chat, type MessageOwner } from '../chat/types';
import { ErrorAlert } from './ErrorAlert';
import { Loader } from './Loader';
import { MessageList } from './MessageList';
import { TextForm } from './TextForm';

interface ChatPanelProps {
  chat: Chat;
  viewer: MessageOwner;
  title: ReactNode;
  actions?: ReactNode;
}

export const ChatPanel = ({ chat, viewer, title, actions }: ChatPanelProps) => {
  const messages = useMessages(chat.id);
  const titleId = useId();

  return (
    <section className="card shadow-sm h-100" aria-labelledby={titleId}>
      <header className="card-header d-flex align-items-center justify-content-between gap-2">
        <h2 id={titleId} className="h6 mb-0 text-truncate">
          {title}
        </h2>
        {actions}
      </header>
      {messages.status === 'loading' && <Loader />}
      {messages.status === 'error' && (
        <div className="p-3">
          <ErrorAlert error={messages.error} />
        </div>
      )}
      {messages.status === 'success' && <MessageList messages={messages.data} viewer={viewer} />}
      <footer className="card-footer">
        <TextForm
          name="message"
          label="Message"
          placeholder="Type a message..."
          submitLabel="Send"
          maxLength={MAX_MESSAGE_LENGTH}
          onSubmit={content => sendMessage(chat.id, content, viewer)}
        />
      </footer>
    </section>
  );
};
