import type { ReactNode } from "react";
import { ErrorBoundary as ReactErrorBoundary } from "react-error-boundary";

type Props = {
  className?: string;
  children: ReactNode;
};

const ErrorBoundary = ({ className, children }: Props) => {
  return (
    <ReactErrorBoundary
      onError={(error) => {
        if (import.meta.env.DEV) console.error(error);
      }}
      fallback={
        <div className={className} role="alert">
          <h1>Something went wrong</h1>
          <p>Please reload the page and try again.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      }
    >
      {children}
    </ReactErrorBoundary>
  );
};

export default ErrorBoundary;
