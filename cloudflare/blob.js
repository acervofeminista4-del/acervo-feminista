import { env } from 'cloudflare:workers';
import { createStorage } from './storage.js';

// Wrangler aliases @vercel/blob only for the Cloudflare build. Vercel stays intact.
const storage = () => {
  if (!env.MEDIA) throw new Error('Binding R2 MEDIA não configurado.');
  return createStorage(env.MEDIA);
};
export const get = (...args) => storage().get(...args);
export const put = (...args) => storage().put(...args);
export const head = (...args) => storage().head(...args);
export const del = (...args) => storage().del(...args);
export const list = (...args) => storage().list(...args);
