import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    build: {
      target: ['es2020', 'chrome87'],
    },
    plugins: [
      react(),
      tailwindcss(),
      // Ensures public/models and any extra legacy model assets (modeller/, varliklar/) are
      // cleanly present in dist/ before mirroring the complete production bundle into www/ for Capacitor APK packaging.
      {
        name: 'sync-models-and-www-capacitor',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const publicModelsDir = path.resolve(rootDir, 'public/models');
          const distModelsDir = path.join(distDir, 'models');
          if (fs.existsSync(distDir) && fs.existsSync(publicModelsDir)) {
            fs.cpSync(publicModelsDir, distModelsDir, {recursive: true, force: true});
          }

          const wwwDir = path.resolve(rootDir, 'www');
          const legacyPreservedFolders = ['modeller', 'varlıklar', 'varliklar'];
          for (const folder of legacyPreservedFolders) {
            const wwwFolder = path.join(wwwDir, folder);
            const distFolder = path.join(distDir, folder);
            if (fs.existsSync(distDir) && fs.existsSync(wwwFolder) && !fs.existsSync(distFolder)) {
              fs.cpSync(wwwFolder, distFolder, {
                recursive: true,
                force: false,
                errorOnExist: false,
              });
            }
          }
          if (fs.existsSync(distDir)) {
            fs.rmSync(wwwDir, {recursive: true, force: true});
            fs.cpSync(distDir, wwwDir, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
