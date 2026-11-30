import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TextForm } from './TextForm';

const renderForm = (onSubmit: (value: string) => Promise<void>) => {
  render(
    <TextForm
      name="message"
      label="Message"
      placeholder="Type"
      submitLabel="Send"
      maxLength={10}
      onSubmit={onSubmit}
    />,
  );
  return { user: userEvent.setup(), input: screen.getByLabelText('Message'), button: screen.getByRole('button') };
};

describe('TextForm', () => {
  it('submits the trimmed value and clears the input', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { user, input } = renderForm(onSubmit);

    await user.type(input, '  hello {Enter}');

    expect(onSubmit).toHaveBeenCalledWith('hello');
    expect(input).toHaveValue('');
  });

  it('does not submit whitespace-only values', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { user, input, button } = renderForm(onSubmit);

    await user.type(input, '   {Enter}');

    expect(button).toBeDisabled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('ignores repeated submits while the first one is pending', async () => {
    let resolve: () => void = () => undefined;
    const onSubmit = vi.fn(() => new Promise<void>(r => (resolve = r)));
    const { user, input, button } = renderForm(onSubmit);

    await user.type(input, 'hello{Enter}{Enter}');
    expect(button).toBeDisabled();
    expect(onSubmit).toHaveBeenCalledTimes(1);

    resolve();
    await vi.waitFor(() => {
      expect(input).toHaveValue('');
    });
  });

  it('keeps the value and shows the error when submitting fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Network down'));
    const { user, input } = renderForm(onSubmit);

    await user.type(input, 'hello{Enter}');

    expect(await screen.findByRole('alert')).toHaveTextContent('Network down');
    expect(input).toHaveValue('hello');
  });

  it('limits the input length', () => {
    renderForm(vi.fn());
    expect(screen.getByLabelText('Message')).toHaveAttribute('maxLength', '10');
  });
});
