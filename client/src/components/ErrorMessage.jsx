import React from "react";

export default function ErrorMessage({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      id="error-banner"
      className="error-banner animate-fade-in"
      role="alert"
      aria-live="assertive"
    >
      <div className="error-icon-wrapper">
        <svg
          className="error-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <div className="error-content">
        <p className="error-text">{message}</p>
      </div>

      {onDismiss && (
        <button
          id="btn-dismiss-error"
          type="button"
          onClick={onDismiss}
          className="btn-dismiss"
          aria-label="Dismiss error message"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  );
}
