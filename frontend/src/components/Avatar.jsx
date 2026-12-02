import styled from 'styled-components';
import { initials } from '../utils/format';

const palette = [
  ['#dfeadb', '#2c4a29'],
  ['#f3e4cf', '#6b4519'],
  ['#dde7f1', '#26405c'],
  ['#f0dfe4', '#6a2d42'],
  ['#e7e1f1', '#45366b'],
  ['#f5eac2', '#5b480c'],
];

function pick(name) {
  let hash = 0;
  for (const char of String(name ?? '')) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length];
}

const Circle = styled.span`
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 50%;
  background: ${({ $bg }) => $bg};
  color: ${({ $fg }) => $fg};
  font-size: ${({ $size }) => Math.round($size * 0.38)}px;
  font-weight: 650;
  letter-spacing: 0.02em;
  user-select: none;
`;

export default function Avatar({ name, size = 32 }) {
  const [bg, fg] = pick(name);
  return (
    <Circle aria-hidden="true" $size={size} $bg={bg} $fg={fg}>
      {initials(name)}
    </Circle>
  );
}
