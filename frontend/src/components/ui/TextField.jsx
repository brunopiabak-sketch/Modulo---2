import { useState } from 'react';
import { useField } from 'formik';
import styled, { css } from 'styled-components';
import Icon from '../Icon';
import { VisuallyHidden } from './Layout';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`;

const Label = styled.label`
  font-size: 0.9rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.inkSoft};
`;

const Control = styled.div`
  position: relative;
`;

export const inputStyles = css`
  width: 100%;
  min-height: 46px;
  padding: 0.7rem 0.9rem;
  border: 1px solid ${({ theme, $invalid }) => ($invalid ? theme.colors.danger : theme.colors.lineStrong)};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
    opacity: 0.85;
  }

  &:hover:not(:focus) {
    border-color: ${({ theme, $invalid }) => ($invalid ? theme.colors.danger : theme.colors.muted)};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.accentSoft};
  }
`;

const Input = styled.input`
  ${inputStyles}
  padding-right: ${({ $withToggle }) => ($withToggle ? '3rem' : '0.9rem')};
`;

const TextArea = styled.textarea`
  ${inputStyles}
  resize: vertical;
  line-height: 1.6;
`;

const Toggle = styled.button`
  position: absolute;
  top: 50%;
  right: 0.35rem;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: transparent;
  color: ${({ theme }) => theme.colors.muted};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.sunken};
    color: ${({ theme }) => theme.colors.ink};
  }
`;

export const FieldError = styled.p`
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: ${({ theme }) => theme.colors.danger};
  font-size: 0.85rem;
  font-weight: 500;
`;

export default function TextField({ label, name, multiline = false, hideLabel = false, type = 'text', ...props }) {
  const [field, meta] = useField(name);
  const [showPassword, setShowPassword] = useState(false);
  const id = props.id || `campo-${name}`;
  const errorId = `${id}-erro`;
  const hasError = Boolean(meta.touched && meta.error);
  const isPassword = type === 'password';

  const shared = {
    ...field,
    ...props,
    id,
    'aria-invalid': hasError || undefined,
    'aria-describedby': hasError ? errorId : undefined,
    $invalid: hasError,
  };

  return (
    <Wrapper>
      {hideLabel ? (
        <VisuallyHidden as="label" htmlFor={id}>
          {label}
        </VisuallyHidden>
      ) : (
        <Label htmlFor={id}>{label}</Label>
      )}
      <Control>
        {multiline ? (
          <TextArea {...shared} />
        ) : (
          <Input {...shared} type={isPassword && showPassword ? 'text' : type} $withToggle={isPassword} />
        )}
        {isPassword && (
          <Toggle
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-pressed={showPassword}
            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
          >
            <Icon name={showPassword ? 'eyeOff' : 'eye'} />
          </Toggle>
        )}
      </Control>
      {hasError && (
        <FieldError id={errorId}>
          <Icon name="alert" size={14} />
          {meta.error}
        </FieldError>
      )}
    </Wrapper>
  );
}
