import { useState, type SubmitEvent } from 'react';
import { toErrorMessage } from '../format';

interface TextFormProps {
  name: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  maxLength: number;
  onSubmit: (value: string) => Promise<void>;
}

export const TextForm = ({ name, label, placeholder, submitLabel, maxLength, onSubmit }: TextFormProps) => {
  const [value, setValue] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trimmed = value.trim();

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true);
    setError(null);

    try {
      await onSubmit(trimmed);
      setValue('');
    } catch (submitError) {
      setError(toErrorMessage(submitError));
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={e => void handleSubmit(e)}>
      <div className="input-group">
        <input
          name={name}
          className="form-control"
          placeholder={placeholder}
          aria-label={label}
          maxLength={maxLength}
          value={value}
          onChange={e => {
            setValue(e.target.value);
          }}
        />
        <button type="submit" className="btn btn-primary" disabled={!trimmed || pending}>
          {submitLabel}
        </button>
      </div>
      {error && (
        <div className="text-danger small mt-1" role="alert">
          {error}
        </div>
      )}
    </form>
  );
};
