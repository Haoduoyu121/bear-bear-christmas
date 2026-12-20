import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 使用相对 base，项目既可以部署在域名根目录，也可以放在任意子目录。
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 0,
  },
});
