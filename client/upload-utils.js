import { uploadPolicy, UPLOAD_TYPES } from '../lib/files.js';

const TYPES = { mp4: 'video/mp4', m4v: 'video/mp4', mkv: 'video/x-matroska', avi: 'video/x-msvideo', mpeg: 'video/mpeg', mpg: 'video/mpeg', flac: 'audio/flac', aac: 'audio/aac', opus: 'audio/ogg', oga: 'audio/ogg', ogv: 'video/ogg', webm: 'video/webm', mov: 'video/quicktime', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', vtt: 'text/vtt', srt: 'text/plain', pdf: 'application/pdf', epub: 'application/epub+zip', azw3: 'application/vnd.amazon.mobi8-ebook', mobi: 'application/x-mobipocket-ebook' };
export const fileType = file => (!file.type || ['application/octet-stream', 'application/x-subrip'].includes(file.type))
  ? TYPES[file.name?.split('.').pop().toLowerCase()] || file.type || ''
  : file.type;
export function validateUpload(file, contentType = fileType(file)) {
  if (!file.size) throw new Error('O arquivo está vazio.');
  const limit = uploadPolicy(contentType).maximumSizeInBytes;
  if (file.size > limit) throw new Error(`O limite é de ${limit / 1024 ** 3} GB por arquivo.`);
  if (!UPLOAD_TYPES.some(type => type.endsWith('/*') ? contentType.startsWith(type.slice(0, -1)) : contentType === type)) {
    throw new Error('Formato não aceito. Use imagem, vídeo, áudio, documento, livro ou legenda SRT/VTT.');
  }
  return contentType;
}
export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
  return `${(bytes / 1073741824).toFixed(2)} GB`;
}
export function mergeFiles(current, incoming) {
  const files = [...current];
  for (const file of incoming) {
    if (!files.some(other => other.name === file.name && other.size === file.size && other.lastModified === file.lastModified)) files.push(file);
  }
  return files;
}
