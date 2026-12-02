const longDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
const shortDateWithYear = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', year: 'numeric' });
const dateTime = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' });
const relative = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });

function toDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value) {
  const date = toDate(value);
  return date ? longDate.format(date) : '';
}

export function formatDateTime(value) {
  const date = toDate(value);
  return date ? dateTime.format(date) : '';
}

export function formatShortDate(value) {
  const date = toDate(value);
  if (!date) return '';
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return (sameYear ? shortDate : shortDateWithYear).format(date);
}

export function formatRelative(value) {
  const date = toDate(value);
  if (!date) return '';
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 60) return 'agora mesmo';
  if (abs < 3600) return relative.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return relative.format(Math.round(seconds / 3600), 'hour');
  if (abs < 7 * 86400) return relative.format(Math.round(seconds / 86400), 'day');
  return formatShortDate(date);
}

export function wasEdited(post) {
  const created = toDate(post?.created_at);
  const updated = toDate(post?.updated_at);
  return Boolean(created && updated && updated - created > 60_000);
}

export function wordCount(text) {
  return String(text ?? '').trim().split(/\s+/).filter(Boolean).length;
}

export function readingTime(text) {
  return Math.max(1, Math.round(wordCount(text) / 200));
}

export function toParagraphs(text) {
  return String(text ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function fold(text) {
  const source = String(text ?? '');
  let folded = '';
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    const base = char.normalize('NFD')[0].toLowerCase();
    folded += base.length === 1 ? base : char;
  }
  return folded;
}

export function findMatches(text, query) {
  const needle = fold(String(query ?? '').trim());
  if (!needle) return [];
  const haystack = fold(text);
  const ranges = [];
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    ranges.push([index, index + needle.length]);
    index = haystack.indexOf(needle, index + needle.length);
  }
  return ranges;
}

function cutAtWord(text, maxLength) {
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:!?-]+$/, '')}…`;
}

export function excerpt(text, maxLength = 180, query = '') {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  const [match] = findMatches(clean, query);
  if (!match || match[1] <= maxLength - 20) return cutAtWord(clean, maxLength);

  const start = clean.lastIndexOf(' ', Math.max(0, match[0] - 50)) + 1;
  return `…${cutAtWord(clean.slice(start), maxLength)}`;
}

export function initials(name) {
  const parts = String(name ?? '')
    .replace(/^profa?\.\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return `${first}${last}`.toUpperCase();
}
