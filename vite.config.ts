import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-motion': ['framer-motion'],
          'vendor-icons': ['lucide-react'],
          'case01-content': [
            './src/data/cases/case01/evidence.ts',
            './src/data/cases/case01/characters.ts',
            './src/data/cases/case01/puzzlesAndResolution.ts',
            './src/data/locations/ashfordCity.ts',
          ],
        },
      },
    },
  },
});
