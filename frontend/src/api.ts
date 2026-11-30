// If VITE_API_URL is provided at build time, use it.
// When deployed on Vercel (window.location.hostname is NOT localhost), default to the live production Render backend.
const isLocalhost = typeof window !== "undefined" && (
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
);

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (isLocalhost ? "http://localhost:8080" : "https://dr-durga-prasad-hospital.onrender.com")
).replace(/\/$/, "");

export default API_BASE_URL;
