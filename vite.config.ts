import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleReview } from './server/review';

/** Serves /api/review during development, as the Netlify function does in production */
function reviewApi(env: Record<string, string>): Plugin {
  return {
    name: 'review-api',
    configureServer(server) {
      server.middlewares.use('/api/review', async (req, res, next) => {
        try {
          let body = '';
          req.setEncoding('utf8');
          for await (const chunk of req) body += chunk;
          const request = new Request('http://localhost/api/review', {
            method: req.method,
            body: req.method === 'POST' ? body : undefined,
          });
          const response = await handleReview(request, env);
          res.statusCode = response.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(await response.text());
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // Keys without the VITE_ prefix are only used here, never bundled into the site
  plugins: [react(), reviewApi(loadEnv(mode, '.', 'GEMINI_'))],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
}));
