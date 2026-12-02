import { useEffect, useRef } from 'react';
import styled from 'styled-components';
import Icon from './Icon';
import { VisuallyHidden } from './ui/Layout';

const Form = styled.form`
  position: relative;
  display: flex;
  align-items: center;
`;

const SearchIcon = styled.span`
  position: absolute;
  left: 0.95rem;
  display: flex;
  color: ${({ theme }) => theme.colors.muted};
  pointer-events: none;
`;

const Input = styled.input`
  width: 100%;
  height: 50px;
  padding: 0 3rem 0 2.75rem;
  border: 1px solid ${({ theme }) => theme.colors.lineStrong};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  font-size: 1rem;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
  }

  &::-webkit-search-cancel-button {
    display: none;
  }

  &:hover:not(:focus) {
    border-color: ${({ theme }) => theme.colors.muted};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: 0 0 0 4px ${({ theme }) => theme.colors.accentSoft};
  }
`;

const Trailing = styled.span`
  position: absolute;
  right: 0.6rem;
  display: flex;
`;

const Kbd = styled.kbd`
  display: grid;
  place-items: center;
  min-width: 24px;
  height: 24px;
  padding: 0 0.35rem;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-bottom-width: 2px;
  border-radius: 6px;
  color: ${({ theme }) => theme.colors.muted};
  font-family: inherit;
  font-size: 0.8rem;

  @media (hover: none) {
    display: none;
  }
`;

const Clear = styled.button`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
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

export default function SearchField({ value, onChange, onSubmit, placeholder = 'Buscar por assunto…', label = 'Buscar aulas' }) {
  const inputRef = useRef(null);

  useEffect(() => {
    function handleKey(event) {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest?.('input, textarea, [contenteditable="true"]')) return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  function clear() {
    onChange('');
    onSubmit?.('');
    inputRef.current?.focus();
  }

  return (
    <Form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(value);
      }}
    >
      <VisuallyHidden as="label" htmlFor="busca">
        {label}
      </VisuallyHidden>
      <SearchIcon>
        <Icon name="search" />
      </SearchIcon>
      <Input
        ref={inputRef}
        id="busca"
        type="search"
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <Trailing>
        {value ? (
          <Clear type="button" onClick={clear} aria-label="Limpar busca">
            <Icon name="close" size={16} />
          </Clear>
        ) : (
          <Kbd aria-hidden="true" title="Atalho: tecla /">/</Kbd>
        )}
      </Trailing>
    </Form>
  );
}
