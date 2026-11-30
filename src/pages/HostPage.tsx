import { Link } from 'react-router';
import { useChats } from '../chat/hooks';
import { ChatPanel } from '../components/ChatPanel';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loader } from '../components/Loader';

export const HostPage = () => {
  const chats = useChats();

  if (chats.status === 'loading') {
    return <Loader />;
  }

  if (chats.status === 'error') {
    return <ErrorAlert error={chats.error} />;
  }

  return (
    <>
      <h1 className="h3 mb-3">Conversations</h1>
      {!chats.data.length && (
        <p className="text-body-secondary">
          No chats yet. <Link to="/client">Open the client view</Link> to start one.
        </p>
      )}
      <div className="row g-4">
        {chats.data.map(chat => (
          <div key={chat.id} className="col-lg-6">
            <ChatPanel chat={chat} viewer="host" title={chat.name} />
          </div>
        ))}
      </div>
    </>
  );
};
