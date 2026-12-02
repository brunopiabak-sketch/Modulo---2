import styled from 'styled-components';
import { media } from '../../styles/theme';

export const Container = styled.div`
  width: 100%;
  max-width: ${({ theme, $width = 'page' }) => theme.width[$width]};
  margin: 0 auto;
  padding: 0 1.25rem;

  ${media.md} {
    padding: 0 2rem;
  }
`;

export const VisuallyHidden = styled.span`
  position: absolute !important;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;

export const BackLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-bottom: 2rem;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition: color 0.15s ease;

  svg {
    transition: transform 0.2s ${({ theme }) => theme.ease};
  }

  &:hover {
    color: ${({ theme }) => theme.colors.ink};
  }

  &:hover svg {
    transform: translateX(-3px);
  }
`;
