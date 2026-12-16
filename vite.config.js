import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: { dedupe: ['@firebase/app', '@firebase/util', '@firebase/component', '@firebase/logger'] },
  test: {
    include: ['tests/**/*.test.{js,jsx}'],
    exclude: ['tests/rules/**', 'node_modules/**'],
    coverage: { include: ['src/domain/**', 'src/services/repository.js', 'src/components/**', 'src/Planner.jsx'] },
  },
});
