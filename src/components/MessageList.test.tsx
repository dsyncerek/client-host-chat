import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makeMessage } from '../test/fixtures';
import { MessageList } from './MessageList';

describe('MessageList', () => {
  it('shows an empty state', () => {
    render(<MessageList messages={[]} viewer="client" />);
    expect(screen.getByText('No messages yet.')).toBeInTheDocument();
  });

  it('aligns messages by owner from the viewer perspective', () => {
    const messages = [
      makeMessage({ id: '1', content: 'From client', owner: 'client' }),
      makeMessage({ id: '2', content: 'From host', owner: 'host' }),
    ];
    render(<MessageList messages={messages} viewer="host" />);

    expect(screen.getByText('From host').parentElement).toHaveClass('align-self-end');
    expect(screen.getByText('From client').parentElement).toHaveClass('align-self-start');
    expect(screen.getAllByRole('time')[0]).toHaveAttribute('dateTime', messages[0]?.createdAt.toISOString());
  });
});
