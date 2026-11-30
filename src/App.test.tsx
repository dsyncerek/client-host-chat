import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createChat, sendMessage } from './chat/api';
import { CHAT_ID_KEY } from './pages/ClientPage';
import { makeChat, makeMessage } from './test/fixtures';
import { mockApi, renderApp } from './test/render';

vi.mock('./chat/api');

describe('App', () => {
  it('redirects unknown paths to the client view', () => {
    mockApi();
    renderApp('/unknown');
    expect(screen.getByRole('heading', { name: 'Start a chat' })).toBeInTheDocument();
  });

  it('toggles and remembers the color theme', async () => {
    mockApi();
    const { user } = renderApp('/client');
    expect(document.documentElement.dataset.bsTheme).toBe('light');

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }));

    expect(document.documentElement.dataset.bsTheme).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
  });
});

describe('Client view', () => {
  it('starts a chat and remembers it', async () => {
    mockApi({ chat: makeChat({ id: 'new-chat', name: 'Bob' }) });
    const { user } = renderApp('/client');

    await user.type(screen.getByLabelText('Your name'), ' Bob {Enter}');

    expect(createChat).toHaveBeenCalledWith('Bob');
    expect(await screen.findByRole('heading', { name: 'Chatting as Bob' })).toBeInTheDocument();
    expect(localStorage.getItem(CHAT_ID_KEY)).toBe('new-chat');
  });

  it('shows the stored chat and sends messages as the client', async () => {
    localStorage.setItem(CHAT_ID_KEY, 'chat-1');
    mockApi({ chat: makeChat(), messages: { 'chat-1': [makeMessage({ content: 'Earlier message' })] } });
    const { user } = renderApp('/client');

    expect(screen.getByText('Earlier message')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Message'), 'Hi there{Enter}');

    expect(sendMessage).toHaveBeenCalledWith('chat-1', 'Hi there', 'client');
  });

  it('offers a new chat when the stored one no longer exists', async () => {
    localStorage.setItem(CHAT_ID_KEY, 'deleted');
    mockApi({ chat: null });
    const { user } = renderApp('/client');

    expect(screen.getByText('Your previous chat no longer exists.')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Your name'), 'Carol{Enter}');
    expect(localStorage.getItem(CHAT_ID_KEY)).toBe('new-chat');
  });

  it('leaves the current chat', async () => {
    localStorage.setItem(CHAT_ID_KEY, 'chat-1');
    mockApi({ chat: makeChat() });
    const { user } = renderApp('/client');

    await user.click(screen.getByRole('button', { name: 'New chat' }));

    expect(screen.getByRole('heading', { name: 'Start a chat' })).toBeInTheDocument();
    expect(localStorage.getItem(CHAT_ID_KEY)).toBeNull();
  });

  it('shows loading and connection errors', () => {
    localStorage.setItem(CHAT_ID_KEY, 'chat-1');
    mockApi({ error: new Error('Missing or insufficient permissions.') });
    renderApp('/client');

    expect(screen.getByRole('alert')).toHaveTextContent('Missing or insufficient permissions.');
  });

  it('shows a loader until the chat arrives', () => {
    localStorage.setItem(CHAT_ID_KEY, 'chat-1');
    mockApi();
    renderApp('/client');

    expect(screen.getByRole('status')).toHaveTextContent('Loading...');
  });
});

describe('Host view', () => {
  it('shows an empty state', () => {
    mockApi({ chats: [] });
    renderApp('/host');
    expect(screen.getByText(/No chats yet/)).toBeInTheDocument();
  });

  it('lists every chat and answers as the host', async () => {
    mockApi({
      chats: [makeChat({ id: 'a', name: 'Alice' }), makeChat({ id: 'b', name: 'Bob' })],
      messages: { b: [makeMessage({ content: 'Need help' })] },
    });
    const { user } = renderApp('/host');

    expect(screen.getByRole('region', { name: 'Alice' })).toBeInTheDocument();
    const bob = screen.getByRole('region', { name: 'Bob' });
    expect(within(bob).getByText('Need help')).toBeInTheDocument();

    await user.type(within(bob).getByLabelText('Message'), 'On it{Enter}');
    expect(sendMessage).toHaveBeenCalledWith('b', 'On it', 'host');
  });

  it('shows subscription errors', () => {
    mockApi({ error: new Error('Offline') });
    renderApp('/host');
    expect(screen.getByRole('alert')).toHaveTextContent('Offline');
  });
});
