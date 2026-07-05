import { defineConfig } from 'vite';
import path from 'path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '');
        return path.resolve(__dirname, 'src/assets', filename);
      }
    }
  };
}

export default defineConfig({
  // No `base` override — defaults to "/", which is correct for Vercel
  // (serves from the domain root). Only set `base: "/repo-name/"` if you
  // deploy this same build to GitHub Pages as a project site instead.

  plugins: [
    figmaAssetResolver(),
    react(),
    tailwindcss()
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },

  assetsInclude: ['**/*.svg', '**/*.csv']
});