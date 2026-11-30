import { createChat } from '../chat/api';
import { useChat } from '../chat/hooks';
import { MAX_NAME_LENGTH } from '../chat/types';
import { ChatPanel } from '../components/ChatPanel';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loader } from '../components/Loader';
import { TextForm } from '../components/TextForm';
import { useStoredState } from '../storage';

export const CHAT_ID_KEY = 'chatId';

interface StartChatProps {
  notice?: string;
  onStart: (name: string) => Promise<void>;
}

const StartChat = ({ notice, onStart }: StartChatProps) => (
  <div className="mx-auto" style={{ maxWidth: 480 }}>
    <h1 className="h3">Start a chat</h1>
    <p className="text-body-secondary">Tell us your name and a host will answer you here.</p>
    {notice && <div className="alert alert-warning">{notice}</div>}
    <TextForm
      name="name"
      label="Your name"
      placeholder="Your name"
      submitLabel="Start chat"
      maxLength={MAX_NAME_LENGTH}
      onSubmit={onStart}
    />
  </div>
);

interface ClientChatProps {
  chatId: string;
  onStart: (name: string) => Promise<void>;
  onLeave: () => void;
}

const ClientChat = ({ chatId, onStart, onLeave }: ClientChatProps) => {
  const chat = useChat(chatId);

  if (chat.status === 'loading') {
    return <Loader />;
  }

  if (chat.status === 'error') {
    return <ErrorAlert error={chat.error} />;
  }

  if (!chat.data) {
    return <StartChat notice="Your previous chat no longer exists." onStart={onStart} />;
  }

  return (
    <div className="mx-auto" style={{ maxWidth: 720 }}>
      <ChatPanel
        chat={chat.data}
        viewer="client"
        title={`Chatting as ${chat.data.name}`}
        actions={
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onLeave}>
            New chat
          </button>
        }
      />
    </div>
  );
};

export const ClientPage = () => {
  const [chatId, setChatId] = useStoredState(CHAT_ID_KEY);

  const start = async (name: string) => {
    setChatId(await createChat(name));
  };

  if (!chatId) {
    return <StartChat onStart={start} />;
  }

  return (
    <ClientChat
      chatId={chatId}
      onStart={start}
      onLeave={() => {
        setChatId(null);
      }}
    />
  );
};
