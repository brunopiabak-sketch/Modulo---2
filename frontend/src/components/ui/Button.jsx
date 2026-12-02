import styled, { css } from 'styled-components';

const variants = {
  primary: css`
    background: ${({ theme }) => theme.colors.accent};
    color: #fff;

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.accentHover};
      color: #fff;
    }
  `,
  secondary: css`
    background: ${({ theme }) => theme.colors.surface};
    border-color: ${({ theme }) => theme.colors.lineStrong};
    color: ${({ theme }) => theme.colors.ink};

    &:hover:not(:disabled) {
      border-color: ${({ theme }) => theme.colors.ink};
    }
  `,
  ghost: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.inkSoft};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.sunken};
      color: ${({ theme }) => theme.colors.ink};
    }
  `,
  danger: css`
    background: ${({ theme }) => theme.colors.danger};
    color: #fff;

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.dangerHover};
    }
  `,
  dangerGhost: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.danger};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.dangerSoft};
    }
  `,
};

const Button = styled.button.attrs((props) => ({
  type: props.as ? undefined : props.type || 'button',
}))`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  height: ${({ $size }) => ($size === 'sm' ? '36px' : '44px')};
  width: ${({ $block, $icon, $size }) => ($block ? '100%' : $icon ? ($size === 'sm' ? '36px' : '44px') : 'auto')};
  padding: ${({ $icon, $size }) => ($icon ? '0' : $size === 'sm' ? '0 0.8rem' : '0 1.15rem')};
  border: 1px solid transparent;
  border-radius: ${({ $size }) => ($size === 'sm' ? '10px' : '12px')};
  font-size: ${({ $size }) => ($size === 'sm' ? '0.875rem' : '0.95rem')};
  font-weight: 600;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    color 0.18s ease,
    transform 0.12s ease;

  &:active:not(:disabled) {
    transform: scale(0.97);
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  svg {
    flex-shrink: 0;
  }

  ${({ $variant = 'primary' }) => variants[$variant]}
`;

export default Button;
