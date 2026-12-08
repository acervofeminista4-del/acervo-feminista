import { next } from '@vercel/functions';

// Previews must stay on their deployment so changes can be verified before release.
// Production keeps the previous canonical redirect, including path and query string.
export default function middleware(request) {
  const url = new URL(request.url);
  if (process.env.VERCEL_ENV === 'production' && url.hostname.endsWith('.vercel.app')) {
    url.protocol = 'https:';
    url.host = 'acervofeminista.org';
    url.port = '';
    return Response.redirect(url, 308);
  }
  return next();
}
