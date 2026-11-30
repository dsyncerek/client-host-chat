import { describe, expect, it } from 'vitest';
import { formatMessageTime, toErrorMessage } from './format';

describe('formatMessageTime', () => {
  const now = new Date(2026, 0, 15, 18, 0);

  it('shows only the time for messages from today', () => {
    expect(formatMessageTime(new Date(2026, 0, 15, 9, 5), now, 'en-GB')).toBe('09:05');
  });

  it('shows the date for older messages', () => {
    expect(formatMessageTime(new Date(2026, 0, 14, 9, 5), now, 'en-GB')).toBe('14 Jan 2026, 09:05');
  });
});

describe('toErrorMessage', () => {
  it('uses the error message or a fallback', () => {
    expect(toErrorMessage(new Error('Boom'))).toBe('Boom');
    expect(toErrorMessage('boom')).toBe('Something went wrong.');
  });
});
