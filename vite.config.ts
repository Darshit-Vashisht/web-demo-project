import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(), 
      tailwindcss(),
      {
        name: 'fullstack-api-router',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url && req.url.startsWith('/api')) {
              let body = {};
              if (req.method === 'POST') {
                body = await new Promise((resolve) => {
                  let totalData = '';
                  req.on('data', (chunk) => { totalData += chunk; });
                  req.on('end', () => {
                    try {
                      resolve(JSON.parse(totalData));
                    } catch (e) {
                      try {
                        const params = new URLSearchParams(totalData);
                        const obj: Record<string, string> = {};
                        for (const [key, value] of params.entries()) {
                          obj[key] = value;
                        }
                        resolve(obj);
                      } catch {
                        resolve({});
                      }
                    }
                  });
                });
              }

              try {
                const apiModule = await server.ssrLoadModule('/api.ts');
                const response = await apiModule.handleRequest(req.url, req.method || 'GET', body);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(response));
              } catch (err: any) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message || 'Server error' }));
              }
            } else {
              next();
            }
          });
        }
      }
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
