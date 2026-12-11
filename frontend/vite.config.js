import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Fixed port: the backend's CORS allows http://localhost:5173, so fail loudly if it's taken
  server: { port: 5173, strictPort: true },
});
