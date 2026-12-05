// Magnet links are allowed only in the audiovisual media field, never in arbitrary asset URLs.
export function torrentMagnet(value) {
  if (typeof value !== 'string' || value.length > 2000 || /[\u0000-\u0020<>"\\]/.test(value)) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'magnet:' || url.pathname || url.host) return '';
    const hashes = url.searchParams.getAll('xt');
    if (!hashes.some(hash => /^urn:btih:(?:[a-f\d]{40}|[a-z2-7]{32})$/i.test(hash))) return '';
    return url.href;
  } catch { return ''; }
}
