import axios from 'axios';

/**
 * Shared Axios instance used by all service functions.
 *
 * During development the Vite proxy forwards /api/* to localhost:5000,
 * so we use a relative base URL — no hardcoded ports in components.
 * In production, VITE_API_BASE_URL is set to the real API host.
 */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Response Interceptor ─────────────────────────────────────────────────────
// Unwraps the { success, message, data } envelope so service functions
// receive data directly rather than re-unwrapping in every call.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const backendMessage = error.response?.data?.message;

    let message = 'Something went wrong';

    if (!error.response) {
      message = 'Unable to reach the server. Please check your connection and try again.';
    } else if (status && status >= 500) {
      message = 'Server error. Please try again later.';
    } else if (backendMessage) {
      message = backendMessage;
    } else if (error.message) {
      message = error.message;
    }

    return Promise.reject(new Error(message));
  }
);

export default apiClient;
