export const PUBLIC_PREFIX = 'media/public/';

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
export const EBOOK_TYPES = {
  pdf: 'application/pdf',
  epub: 'application/epub+zip',
  azw3: 'application/vnd.amazon.mobi8-ebook',
  mobi: 'application/x-mobipocket-ebook',
};
export const SUBTITLE_TYPE = 'text/vtt';

export const UPLOAD_TYPES = [
  'image/*',
  'audio/*',
  'video/*',
  'application/pdf',
  'application/epub+zip',
  'application/vnd.amazon.mobi8-ebook',
  'application/x-mobi8-ebook',
  'application/x-mobipocket-ebook',
  'text/vtt',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.oasis.opendocument.text',
];

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 * 1024;
export const MAX_VIDEO_UPLOAD_BYTES = 15 * 1024 * 1024 * 1024;

// Large-upload tokens must be restricted to video; other formats keep the existing limit.
export function uploadPolicy(contentType = '') {
  const video = typeof contentType === 'string' && contentType.startsWith('video/');
  return {
    allowedContentTypes: video ? ['video/*'] : UPLOAD_TYPES,
    maximumSizeInBytes: video ? MAX_VIDEO_UPLOAD_BYTES : MAX_UPLOAD_BYTES,
  };
}

export function publicKind(contentType = '', filename = '') {
  const ext = String(filename).split('.').pop().toLowerCase();
  if (IMAGE_TYPES.includes(contentType)) return 'image';
  if (contentType === EBOOK_TYPES.pdf) return 'pdf';
  if (contentType === EBOOK_TYPES.epub) return 'epub';
  if (contentType === EBOOK_TYPES.azw3 || contentType === 'application/x-mobi8-ebook' || ext === 'azw3') return 'azw3';
  if (contentType === EBOOK_TYPES.mobi || ext === 'mobi') return 'mobi';
  if (contentType === SUBTITLE_TYPE) return 'subtitle';
  if (contentType.startsWith('audio/')) return 'audio';
  if (contentType.startsWith('video/')) return 'video';
  return null;
}

export const publicUrl = (pathname) => '/api/media?p=' + encodeURIComponent(pathname);

export function isSafeAsset(value) {
  if (!value) return true;
  if (/[\\\u0000-\u001f]/.test(value)) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export const SUBTITLE_LANGS = [
  { code: 'pt', label: 'Português' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'el', label: 'Ελληνικά' },
  { code: 'ru', label: 'Русский' },
  { code: 'ar', label: 'العربية' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
];
