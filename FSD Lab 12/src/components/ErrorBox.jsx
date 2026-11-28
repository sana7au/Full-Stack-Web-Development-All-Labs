function ErrorBox({ message, onRetry }) {
  return (
    <div className="state-box">
      <h2>Something went wrong</h2>
      <p>{message}</p>
      {onRetry && <button onClick={onRetry}>Try Again</button>}
    </div>
  );
}

export default ErrorBox;
