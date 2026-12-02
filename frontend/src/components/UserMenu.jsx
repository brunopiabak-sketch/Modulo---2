import { startTransition, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import Avatar from './Avatar';
import Icon from './Icon';

const pop = keyframes`
  from { opacity: 0; transform: translateY(-4px) scale(0.98); }
  to { opacity: 1; transform: none; }
`;

const Wrapper = styled.div`
  position: relative;
`;

const Trigger = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  height: 40px;
  padding: 0 0.35rem 0 0.25rem;
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radius.full};
  background: transparent;
  color: ${({ theme }) => theme.colors.muted};
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;

  &:hover,
  &[aria-expanded='true'] {
    background: ${({ theme }) => theme.colors.surface};
    border-color: ${({ theme }) => theme.colors.line};
  }

  svg {
    transition: transform 0.2s ${({ theme }) => theme.ease};
  }

  &[aria-expanded='true'] svg {
    transform: rotate(180deg);
  }
`;

const Panel = styled.div`
  position: absolute;
  right: 0;
  top: calc(100% + 0.5rem);
  z-index: 30;
  width: 240px;
  padding: 0.4rem;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.shadow.pop};
  transform-origin: top right;
  animation: ${pop} 0.18s ${({ theme }) => theme.ease};
`;

const Who = styled.div`
  padding: 0.6rem 0.65rem 0.7rem;
  margin-bottom: 0.3rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};

  strong {
    display: block;
    font-size: 0.925rem;
  }

  span {
    display: block;
    color: ${({ theme }) => theme.colors.muted};
    font-size: 0.825rem;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const itemStyles = `
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  padding: 0.55rem 0.65rem;
  border: none;
  border-radius: 8px;
  background: transparent;
  font-size: 0.925rem;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
`;

const Item = styled(Link)`
  ${itemStyles}
  color: ${({ theme }) => theme.colors.ink};

  &:hover {
    background: ${({ theme }) => theme.colors.sunken};
  }
`;

const ItemButton = styled.button`
  ${itemStyles}
  color: ${({ theme }) => theme.colors.ink};

  &:hover {
    background: ${({ theme }) => theme.colors.sunken};
  }
`;

export default function UserMenu() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    function handlePointer(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    }
    function handleKey(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  function handleLogout() {
    startTransition(() => {
      logout();
      navigate('/');
    });
    toast('Você saiu da sua conta.');
  }

  return (
    <Wrapper ref={wrapperRef}>
      <Trigger
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="menu-conta"
        aria-label={`Conta de ${user?.name ?? 'professor'}`}
        onClick={() => setOpen((value) => !value)}
      >
        <Avatar name={user?.name} size={32} />
        <Icon name="chevronDown" size={16} />
      </Trigger>

      {open && (
        <Panel id="menu-conta">
          <Who>
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </Who>
          <Item to="/painel">
            <Icon name="grid" /> Painel
          </Item>
          <Item to="/painel/novo">
            <Icon name="plus" /> Escrever post
          </Item>
          <ItemButton type="button" onClick={handleLogout}>
            <Icon name="logout" /> Sair
          </ItemButton>
        </Panel>
      )}
    </Wrapper>
  );
}
