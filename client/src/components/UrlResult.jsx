import React, { useState, useEffect, useRef } from "react";
import { getUrlInfo } from "../services/api";

export default function UrlResult({ result, onUpdateResult, onNotify }) {
  const [copied, setCopied] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [autoSync, setAutoSync] = useState(false);
  const syncTimerRef = useRef(null);

  const shortCode = result?.shortCode;

  // Auto-sync polling every 5 seconds when enabled
  useEffect(() => {
    if (autoSync && shortCode) {
      syncTimerRef.current = setInterval(async () => {
        try {
          const updated = await getUrlInfo(shortCode);
          if (onUpdateResult) {
            onUpdateResult(updated);
          }
        } catch (err) {
          console.warn("Auto-sync error:", err);
        }
      }, 5000);
    }

    return () => {
      if (syncTimerRef.current) {
        clearInterval(syncTimerRef.current);
        syncTimerRef.current = null;
      }
    };
  }, [autoSync, shortCode, onUpdateResult]);

  if (!result) return null;

  const { shortUrl, originalUrl, clicks, createdAt } = result;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      if (onNotify) onNotify("Copied short link to clipboard!", "success");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shortUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      if (onNotify) onNotify("Copied short link to clipboard!", "success");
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
      if (onNotify) onNotify("Click analytics refreshed!", "info");
    } catch (err) {
      console.error("Failed to refresh stats:", err);
      if (onNotify) onNotify("Failed to refresh statistics", "error");
    } finally {
      setIsRefreshing(false);
    }
  };

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=10&data=${encodeURIComponent(
    shortUrl
  )}`;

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
          <span>Short Link Active</span>
        </div>

        {formattedDate && (
          <span className="created-date" title="Creation Date">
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

          <button
            id="btn-toggle-qr"
            type="button"
            className={`btn-qr ${showQR ? "active" : ""}`}
            onClick={() => setShowQR((prev) => !prev)}
            title="Toggle QR Code"
            aria-label="Toggle QR code"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>QR Code</span>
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

      {/* QR Code Expansion Panel */}
      {showQR && (
        <div className="qr-panel animate-fade-in">
          <div className="qr-image-wrapper">
            <img src={qrImageUrl} alt={`QR Code for ${shortUrl}`} className="qr-image" />
          </div>
          <div className="qr-info">
            <h4>Scan to open link</h4>
            <p>Point your mobile camera at this QR code to visit the destination instantly.</p>
            <a
              href={qrImageUrl}
              download={`qr-${shortCode}.png`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-download-qr"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Download QR</span>
            </a>
          </div>
        </div>
      )}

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

          <label className="auto-sync-toggle" title="Auto-refresh click counts every 5 seconds">
            <input
              type="checkbox"
              checked={autoSync}
              onChange={(e) => {
                setAutoSync(e.target.checked);
                if (onNotify) {
                  onNotify(
                    e.target.checked
                      ? "Auto-sync enabled (updating every 5s)"
                      : "Auto-sync disabled",
                    "info"
                  );
                }
              }}
            />
            <span className="toggle-slider"></span>
            <span className="toggle-label">Live</span>
          </label>
        </div>
      </div>
    </div>
  );
}
