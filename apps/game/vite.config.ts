import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // Nothing is inlined as base64: the content security policy only accepts files.
  build: { assetsInlineLimit: 0, sourcemap: true },
});
