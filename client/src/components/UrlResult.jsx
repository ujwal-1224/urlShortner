import React, { useState } from "react";
import { getUrlInfo } from "../services/api";

export default function UrlResult({ result, onUpdateResult }) {
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!result) return null;

  const { shortUrl, shortCode, originalUrl, clicks, createdAt } = result;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement("textarea");
      textarea.value = shortUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleRefreshClicks = async () => {
    if (!shortCode) return;
    try {
      setIsRefreshing(true);
      const updated = await getUrlInfo(shortCode);
      if (onUpdateResult) {
        onUpdateResult(updated);
      }
    } catch (err) {
      console.error("Failed to refresh stats:", err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <div id="url-result-card" className="url-result-card glass-panel animate-fade-in">
      <div className="result-header">
        <div className="badge-success">
          <span className="dot-pulse" aria-hidden="true" />
          <span>Short Link Ready</span>
        </div>

        {formattedDate && (
          <span className="created-date" title="Created date">
            Created {formattedDate}
          </span>
        )}
      </div>

      <div className="short-url-container">
        <div className="short-url-display">
          <span className="link-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </span>
          <a
            id="short-url-link"
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="short-url-text"
          >
            {shortUrl}
          </a>
        </div>

        <div className="action-buttons">
          <button
            id="btn-copy-url"
            type="button"
            className={`btn-copy ${copied ? "copied" : ""}`}
            onClick={handleCopy}
            title={copied ? "Copied to clipboard" : "Copy to clipboard"}
            aria-label="Copy shortened URL"
          >
            {copied ? (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Copied!</span>
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Copy</span>
              </>
            )}
          </button>

          <a
            id="btn-visit-url"
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-visit"
            title="Open shortened URL in new tab"
            aria-label="Visit shortened URL"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
            <span>Visit</span>
          </a>
        </div>
      </div>

      <div className="result-details">
        <div className="original-url-box">
          <span className="details-label">Original Destination:</span>
          <span className="original-url-text" title={originalUrl}>
            {originalUrl}
          </span>
        </div>

        <div className="analytics-box">
          <div className="clicks-info">
            <span className="clicks-count">{clicks ?? 0}</span>
            <span className="clicks-label">{clicks === 1 ? "click" : "clicks"}</span>
          </div>

          <button
            id="btn-refresh-stats"
            type="button"
            className={`btn-refresh ${isRefreshing ? "refreshing" : ""}`}
            onClick={handleRefreshClicks}
            title="Refresh click statistics"
            aria-label="Refresh clicks"
            disabled={isRefreshing}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M23 4v6h-6" />
              <path d="M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
