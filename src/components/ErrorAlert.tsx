interface ErrorAlertProps {
  error: Error;
}

export const ErrorAlert = ({ error }: ErrorAlertProps) => (
  <div className="alert alert-danger" role="alert">
    {error.message}
  </div>
);
