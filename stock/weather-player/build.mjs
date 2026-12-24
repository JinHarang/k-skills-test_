import { build } from 'esbuild';

await build({
  entryPoints: ['weather-player/main.jsx'],
  outfile: 'public/weather-player.js',
  bundle: true,
  minify: true,
  format: 'esm',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
});
