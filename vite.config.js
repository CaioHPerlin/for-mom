import { defineConfig } from 'vite';
import { bundle } from './scripts/bundle.mjs';

// Dev server: serve o mesmo HTML inline do build, montado na hora a cada request,
// e recarrega a página sempre que algo em src/ muda.
const liveGame = {
  name: 'live-game',
  configureServer(server) {
    server.watcher.add('src');
    server.watcher.on('change', (file) => {
      if (/(^|[\\/])src[\\/]/.test(file)) server.ws.send({ type: 'full-reload', path: '*' });
    });
    server.middlewares.use(async (req, res, next) => {
      const url = req.url.split('?')[0];
      if (url !== '/' && url !== '/index.html') return next();
      try {
        const html = await server.transformIndexHtml(url, bundle());
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-store');
        res.end(html);
      } catch (e) {
        next(e);
      }
    });
  },
};

export default defineConfig({
  plugins: [liveGame],
  optimizeDeps: { entries: [] },
  server: { host: true, port: 5173, open: true },
  preview: { host: true, port: 4173 },
});
