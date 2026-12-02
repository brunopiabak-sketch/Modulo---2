import styled, { keyframes } from 'styled-components';
import Icon from '../Icon';
import Button from './Button';
import { VisuallyHidden } from './Layout';

const AlertBox = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.85rem 1rem;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme, $tone }) => ($tone === 'error' ? theme.colors.dangerSoft : theme.colors.accentSoft)};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 0.925rem;

  > svg {
    margin-top: 0.1rem;
    color: ${({ theme, $tone }) => ($tone === 'error' ? theme.colors.danger : theme.colors.accent)};
  }

  > div {
    flex: 1;
  }
`;

export function Alert({ tone = 'info', children, action }) {
  return (
    <AlertBox $tone={tone} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name="alert" />
      <div>{children}</div>
      {action}
    </AlertBox>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <Alert
      tone="error"
      action={
        onRetry && (
          <Button $variant="secondary" $size="sm" onClick={onRetry}>
            Tentar de novo
          </Button>
        )
      }
    >
      {message || 'Algo deu errado ao carregar.'}
    </Alert>
  );
}

const shimmer = keyframes`
  from { background-position: 150% 0; }
  to { background-position: -50% 0; }
`;

export const SkeletonLine = styled.span`
  display: block;
  height: ${({ $h = '0.9rem' }) => $h};
  width: ${({ $w = '100%' }) => $w};
  border-radius: ${({ $r = '6px' }) => $r};
  background: linear-gradient(
    90deg,
    ${({ theme }) => theme.colors.sunken} 30%,
    #e9e5da 50%,
    ${({ theme }) => theme.colors.sunken} 70%
  );
  background-size: 200% 100%;
  animation: ${shimmer} 1.6s ease-in-out infinite;
`;

const SkeletonGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap = '0.6rem' }) => $gap};
`;

export function Skeleton({ label = 'Carregando…', children, gap }) {
  return (
    <SkeletonGroup role="status" $gap={gap}>
      <VisuallyHidden>{label}</VisuallyHidden>
      {children}
    </SkeletonGroup>
  );
}

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const SpinnerWrap = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 4rem 0;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.925rem;

  span[aria-hidden] {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 2px solid ${({ theme }) => theme.colors.line};
    border-top-color: ${({ theme }) => theme.colors.accent};
    animation: ${spin} 0.7s linear infinite;
  }
`;

export function Spinner({ label }) {
  return (
    <SpinnerWrap role="status">
      <span aria-hidden="true" />
      {label}
    </SpinnerWrap>
  );
}

const EmptyBox = styled.div`
  padding: 3.5rem 1.5rem;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.sunken};
  text-align: center;

  h2 {
    font-size: 1.35rem;
    margin-bottom: 0.4rem;
  }

  p {
    color: ${({ theme }) => theme.colors.muted};
    max-width: 38ch;
    margin: 0 auto;
  }

  > :last-child:not(p) {
    margin-top: 1.25rem;
  }
`;

export function EmptyState({ title, children, action }) {
  return (
    <EmptyBox>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </EmptyBox>
  );
}
