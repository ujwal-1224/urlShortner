import React, { useState } from "react";
import ShortenForm from "./components/ShortenForm";
import UrlResult from "./components/UrlResult";
import ErrorMessage from "./components/ErrorMessage";
import { shortenUrl } from "./services/api";
import "./App.css";

const STORAGE_KEY = "shortnr_history";

export default function App() {
  const [currentResult, setCurrentResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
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

  // Save history updates
  const saveToHistory = (item) => {
    setHistory((prev) => {
      // Avoid duplicate cards in recent list
      const filtered = prev.filter((h) => h.shortCode !== item.shortCode);
      const updated = [item, ...filtered].slice(0, 5); // Keep recent 5
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.warn("Could not save to localStorage:", err);
      }
      return updated;
    });
  };

  const handleShorten = async (originalUrl) => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await shortenUrl(originalUrl);
      setCurrentResult(data);
      saveToHistory(data);
    } catch (err) {
      setErrorMessage(err.message || "Failed to shorten URL");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateCurrentResult = (updatedData) => {
    setCurrentResult(updatedData);
    setHistory((prev) =>
      prev.map((item) =>
        item.shortCode === updatedData.shortCode ? updatedData : item
      )
    );
  };

  return (
    <div className="app-container">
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
            <span className="logo-text">Shortnr<span className="logo-accent">.</span></span>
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
            <span>Lightning Fast • Secure • Atomic Clicks</span>
          </div>

          <h1 className="hero-title">
            Shorten Links. <br />
            <span className="gradient-text">Amplify Your Reach.</span>
          </h1>

          <p className="hero-subtitle">
            Transform long, complex URLs into clean, memorable links with instant redirection
            and real-time click tracking.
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
                }}
                title="Clear recent history"
              >
                Clear History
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

                  <div className="history-clicks">
                    <span className="history-clicks-badge">
                      {item.clicks || 0} {item.clicks === 1 ? "click" : "clicks"}
                    </span>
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
