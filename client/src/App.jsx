import React, { useState, useCallback, useRef } from "react";
import ShortenForm from "./components/ShortenForm";
import UrlResult from "./components/UrlResult";
import ErrorMessage from "./components/ErrorMessage";
import Toast from "./components/Toast";
import { shortenUrl } from "./services/api";
import "./App.css";

const STORAGE_KEY = "shortnr_history";

export default function App() {
  const [currentResult, setCurrentResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [toasts, setToasts] = useState([]);
  const toastIdRef = useRef(0);

  // Initialize link history directly from localStorage to prevent unnecessary cascading renders
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      console.warn("Could not load URL history:", err);
      return [];
    }
  });

  // Toast notification helper
  const notify = useCallback((message, type = "info") => {
    toastIdRef.current += 1;
    const id = toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const handleDismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Save history updates
  const saveToHistory = (item) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.shortCode !== item.shortCode);
      const updated = [item, ...filtered].slice(0, 8); // Keep up to 8 recent links
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.warn("Could not save to localStorage:", err);
      }
      return updated;
    });
  };

  const handleDeleteHistoryItem = (e, shortCode) => {
    e.stopPropagation();
    setHistory((prev) => {
      const updated = prev.filter((h) => h.shortCode !== shortCode);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.warn("Could not update localStorage:", err);
      }
      return updated;
    });
    if (currentResult?.shortCode === shortCode) {
      setCurrentResult(null);
    }
    notify("Removed link from history", "info");
  };

  const handleCopyHistoryLink = async (e, shortUrl) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(shortUrl);
      notify("Short link copied to clipboard!", "success");
    } catch {
      notify("Failed to copy link", "error");
    }
  };

  const handleShorten = async (originalUrl) => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await shortenUrl(originalUrl);
      setCurrentResult(data);
      saveToHistory(data);
      notify("Short URL generated successfully!", "success");
    } catch (err) {
      setErrorMessage(err.message || "Failed to shorten URL");
      notify(err.message || "Failed to shorten URL", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateCurrentResult = useCallback((updatedData) => {
    setCurrentResult(updatedData);
    setHistory((prev) => {
      const updated = prev.map((item) =>
        item.shortCode === updatedData.shortCode ? updatedData : item
      );
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.warn("Could not update localStorage:", err);
      }
      return updated;
    });
  }, []);

  return (
    <div className="app-container">
      {/* Toast Notification Container */}
      <Toast toasts={toasts} onDismiss={handleDismissToast} />

      {/* Top Navbar */}
      <header className="navbar">
        <div className="navbar-content">
          <div className="logo-group">
            <div className="logo-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </div>
            <span className="logo-text">
              Shortnr<span className="logo-accent">.</span>
            </span>
          </div>

          <div className="navbar-badge">
            <span className="status-dot" aria-hidden="true" />
            <span>MERN Stack API</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="main-content">
        <section className="hero-section">
          <div className="hero-badge">
            <span className="sparkle" aria-hidden="true">✨</span>
            <span>Lightning Fast • QR Generator • Live Click Tracking</span>
          </div>

          <h1 className="hero-title">
            Shorten Links. <br />
            <span className="gradient-text">Amplify Your Reach.</span>
          </h1>

          <p className="hero-subtitle">
            Transform long, complex URLs into clean, memorable links with instant redirection,
            downloadable QR codes, and real-time click tracking.
          </p>
        </section>

        {/* Shorten Form Card */}
        <section className="form-section glass-panel">
          <ShortenForm onShorten={handleShorten} isLoading={isLoading} />
        </section>

        {/* Error Notification */}
        {errorMessage && (
          <ErrorMessage
            message={errorMessage}
            onDismiss={() => setErrorMessage("")}
          />
        )}

        {/* Current Result Display */}
        {currentResult && (
          <section className="result-section">
            <UrlResult
              result={currentResult}
              onUpdateResult={handleUpdateCurrentResult}
              onNotify={notify}
            />
          </section>
        )}

        {/* Recent Links History */}
        {history.length > 0 && (
          <section className="history-section">
            <div className="history-header">
              <h2>Recent Shortened Links</h2>
              <button
                type="button"
                className="btn-clear-history"
                onClick={() => {
                  setHistory([]);
                  localStorage.removeItem(STORAGE_KEY);
                  notify("History cleared", "info");
                }}
                title="Clear recent history"
              >
                Clear All
              </button>
            </div>

            <div className="history-list">
              {history.map((item) => (
                <div
                  key={item.shortCode}
                  className={`history-card glass-panel ${
                    currentResult?.shortCode === item.shortCode ? "active" : ""
                  }`}
                  onClick={() => setCurrentResult(item)}
                >
                  <div className="history-main">
                    <span className="history-short-url">{item.shortUrl}</span>
                    <span className="history-original-url">{item.originalUrl}</span>
                  </div>

                  <div className="history-actions">
                    <span className="history-clicks-badge" title="Total clicks tracked">
                      {item.clicks || 0} {item.clicks === 1 ? "click" : "clicks"}
                    </span>

                    <button
                      type="button"
                      className="btn-history-action"
                      onClick={(e) => handleCopyHistoryLink(e, item.shortUrl)}
                      title="Copy short link"
                      aria-label="Copy short link"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      className="btn-history-action btn-history-delete"
                      onClick={(e) => handleDeleteHistoryItem(e, item.shortCode)}
                      title="Remove from history"
                      aria-label="Remove link from history"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="footer">
        <p>Built with React, Vite, Express, and MongoDB Atlas.</p>
      </footer>
    </div>
  );
}
