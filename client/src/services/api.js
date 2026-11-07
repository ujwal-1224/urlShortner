import axios from "axios";

/**
 * Axios instance preconfigured for the URL Shortener API.
 * Uses relative path `/api` so it works with Vite's dev proxy
 * and works automatically when deployed in production.
 */
const api = axios.create({
  baseURL: "/api/url",
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Shorten a long URL.
 * @param {string} originalUrl
 * @returns {Promise<Object>} URL record containing shortUrl, shortCode, etc.
 */
export const shortenUrl = async (originalUrl) => {
  try {
    const response = await api.post("/shorten", { originalUrl });
    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.message ||
      "An unexpected error occurred while shortening the URL";
    throw new Error(message);
  }
};

/**
 * Fetch metadata and click count for a given short code.
 * @param {string} code
 * @returns {Promise<Object>}
 */
export const getUrlInfo = async (code) => {
  try {
    const response = await api.get(`/${code}`);
    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.error ||
      error.message ||
      "Failed to fetch URL information";
    throw new Error(message);
  }
};

export default api;
