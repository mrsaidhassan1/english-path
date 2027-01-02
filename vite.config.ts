import { cpSync, existsSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// In the single-file build, embed the favicon and drop the manifest so index.html works on its own.
const inlineIcon = (): Plugin => ({
  name: 'inline-icon',
  transformIndexHtml(html) {
    const icon = `data:image/svg+xml;base64,${readFileSync(new URL('./public/brand/favicon.svg', import.meta.url)).toString('base64')}`;
    return html.replace('./brand/favicon.svg', icon).replace(/\s*<link rel="(manifest|alternate icon|apple-touch-icon)"[^>]*>/g, '');
  },
});

// Link previews (WhatsApp, X …) need a full web address for the picture. Vercel gives its own address; SITE_URL overrides it.
const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE_URL = (process.env.SITE_URL ?? (vercelUrl ? `https://${vercelUrl}` : 'https://mrsaidhassan1.github.io/Sullam-English')).replace(/\/*$/, '/');
const siteUrl = (): Plugin => ({ name: 'site-url', transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', SITE_URL) });

// A live site without these two settings looks fine but saves nothing online, so stop the build instead.
if (process.env.VERCEL_ENV === 'production' && !(process.env.VITE_SUPABASE_URL && process.env.VITE_SUPABASE_ANON_KEY)) {
  throw new Error('Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to the Production environment in Vercel.');
}

// The single-file build keeps the recorded voices in an audio/ folder beside index.html
// (audio files play from a local folder; without the folder the app falls back to the browser voice).
const copyAudio = (): Plugin => ({
  name: 'copy-audio',
  closeBundle() {
    const from = new URL('./public/audio', import.meta.url);
    if (existsSync(from)) cpSync(from, new URL('./dist-single/audio', import.meta.url), { recursive: true });
    const video = new URL('./public/video', import.meta.url);
    if (existsSync(video)) cpSync(video, new URL('./dist-single/video', import.meta.url), { recursive: true });
  },
});

// `npm run build` → dist/ for any static host.
// `npm run build:single` → dist-single/index.html, one file that opens by double-click (no server).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [react(), siteUrl(), viteSingleFile(), inlineIcon(), copyAudio()] : [react(), siteUrl()],
  publicDir: mode === 'single' ? false : 'public',
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    chunkSizeWarningLimit: 2500,
  },
  test: { environment: 'node' },
}));
