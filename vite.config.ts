import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Port 5173 is pinned (strictPort) because the API's CORS allow-list names it
// exactly: if Vite silently fell back to 5174, every request would fail with a
// CORS error that looks like the backend being down.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
});
