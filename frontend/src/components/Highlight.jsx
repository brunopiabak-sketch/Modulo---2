import { findMatches } from '../utils/format';

export default function Highlight({ text, query }) {
  const ranges = findMatches(text, query);
  if (ranges.length === 0) return text;

  const parts = [];
  let last = 0;
  ranges.forEach(([start, end]) => {
    if (start > last) parts.push(text.slice(last, start));
    parts.push(<mark key={start}>{text.slice(start, end)}</mark>);
    last = end;
  });
  if (last < text.length) parts.push(text.slice(last));

  return <>{parts}</>;
}
