import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config
export default defineConfig({
  define: {
    'process.env.dynamo_TUNNEL': JSON.stringify(process.env.dynamo_TUNNEL !== 'no' && process.env.dynamo_TUNNEL !== 'none'),
  },

  plugins: [tailwindcss()],

  build: {
    target: 'esnext'
  },
});

