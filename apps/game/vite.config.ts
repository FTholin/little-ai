import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // Nothing is inlined as base64: the content security policy only accepts files.
  // Compressed sizes are checked by tools/size.mjs. The 3D is one large file, loaded on demand.
  build: { assetsInlineLimit: 0, sourcemap: true, chunkSizeWarningLimit: 700 },
});
