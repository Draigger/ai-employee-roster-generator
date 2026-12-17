import { handleReview } from '../../server/review';

declare const Netlify: { env: { get(name: string): string | undefined } };

export default (request: Request) =>
  handleReview(request, {
    GEMINI_API_KEY: Netlify.env.get('GEMINI_API_KEY'),
    GEMINI_MODEL: Netlify.env.get('GEMINI_MODEL'),
  });

export const config = {
  path: '/api/review',
  // Protects the Gemini quota, because the site is public
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
