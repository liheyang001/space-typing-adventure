import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/space-typing-adventure/' : '/',
  server: {
    open: true,
  },
}));
