import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {resolve} from 'node:path';
import {audioExtractionPlugin} from './server/audioExtractionPlugin.ts';
import {cookingGalleryPlugin} from './scripts/prepare-cooking-gallery.mjs';
export default defineConfig({base:'./',plugins:[react(),cookingGalleryPlugin(),audioExtractionPlugin()],build:{rollupOptions:{input:{main:resolve(import.meta.dirname,'index.html'),jobs:resolve(import.meta.dirname,'jobs.html'),portfolio:resolve(import.meta.dirname,'portfolio.html'),hobbies:resolve(import.meta.dirname,'hobbies.html'),photography:resolve(import.meta.dirname,'photography.html'),henna:resolve(import.meta.dirname,'henna.html'),cooking:resolve(import.meta.dirname,'cooking.html'),drawings:resolve(import.meta.dirname,'drawings.html'),about:resolve(import.meta.dirname,'about.html')}}}});
