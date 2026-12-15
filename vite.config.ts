import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { serviceWorkerPlugin } from './pwa/serviceWorkerPlugin';

export default defineConfig({
  plugins: [react(), serviceWorkerPlugin()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 550,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-icons': ['lucide-react'],
          'cases-arc1-a': [
            './src/data/cases/case01/evidence.ts',
            './src/data/cases/case01/characters.ts',
            './src/data/cases/case01/puzzlesAndResolution.ts',
            './src/data/cases/case02.ts',
          ],
          'cases-arc1-b': [
            './src/data/cases/case03.ts',
            './src/data/cases/case04.ts',
          ],
          'cases-arc2-a': [
            './src/data/cases/case05.ts',
            './src/data/cases/case06.ts',
          ],
          'cases-arc2-b': [
            './src/data/cases/case07.ts',
            './src/data/cases/case08.ts',
          ],
          'cases-arc3-a': [
            './src/data/cases/case09.ts',
            './src/data/cases/case10.ts',
          ],
          'cases-arc3-b': [
            './src/data/cases/case11.ts',
            './src/data/cases/case12.ts',
          ],
        },
      },
    },
  },
});
