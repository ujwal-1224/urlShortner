import React, { useState } from "react";

export default function ShortenForm({ onShorten, isLoading }) {
  const [url, setUrl] = useState("");
  const [clientError, setClientError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = url.trim();

    if (!trimmed) {
      setClientError("Please enter a URL to shorten");
      return;
    }

    // Basic protocol check to provide instant feedback if missing
    if (!/^https?:\/\//i.test(trimmed)) {
      setClientError("Please include http:// or https:// at the beginning of the URL");
      return;
    }

    setClientError("");
    onShorten(trimmed);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text);
        setClientError("");
      }
    } catch {
      // Clipboard access denied or unsupported; ignore silently
    }
  };

  return (
    <form id="shorten-form" className="shorten-form" onSubmit={handleSubmit} noValidate>
      <div className="input-group-container">
        <div className="input-wrapper">
          <span className="input-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </span>

          <input
            id="url-input"
            type="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (clientError) setClientError("");
            }}
            placeholder="Paste your long link here (e.g. https://example.com/very/long/path)..."
            disabled={isLoading}
            autoComplete="off"
            spellCheck="false"
            required
            aria-label="URL to shorten"
            aria-invalid={!!clientError}
          />

          {!url && navigator?.clipboard?.readText && (
            <button
              id="btn-paste"
              type="button"
              className="btn-paste"
              onClick={handlePaste}
              title="Paste from clipboard"
              aria-label="Paste URL from clipboard"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
              </svg>
              <span>Paste</span>
            </button>
          )}

          {url && (
            <button
              id="btn-clear"
              type="button"
              className="btn-clear"
              onClick={() => {
                setUrl("");
                setClientError("");
              }}
              title="Clear input"
              aria-label="Clear URL input"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        <button
          id="btn-shorten"
          type="submit"
          className="btn-primary"
          disabled={isLoading}
          aria-busy={isLoading}
        >
          {isLoading ? (
            <span className="btn-spinner-wrapper">
              <span className="spinner" aria-hidden="true" />
              <span>Shortening...</span>
            </span>
          ) : (
            <span className="btn-content">
              <span>Shorten URL</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </span>
          )}
        </button>
      </div>

      {clientError && (
        <div id="client-error-hint" className="client-error-hint animate-fade-in">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{clientError}</span>
        </div>
      )}
    </form>
  );
}
