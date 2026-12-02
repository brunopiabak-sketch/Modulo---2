import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled, { keyframes } from 'styled-components';
import Icon from '../components/Icon';
import { media } from '../styles/theme';

const ToastContext = createContext(() => {});

const enter = keyframes`
  from { opacity: 0; transform: translateY(10px) scale(0.98); }
  to { opacity: 1; transform: none; }
`;

const Region = styled.div`
  position: fixed;
  z-index: 100;
  left: 1rem;
  right: 1rem;
  bottom: 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  pointer-events: none;

  ${media.sm} {
    left: auto;
    right: 1.5rem;
    bottom: 1.5rem;
    align-items: flex-end;
  }
`;

const Toast = styled.div`
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  max-width: 420px;
  padding: 0.7rem 0.6rem 0.7rem 1rem;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.ink};
  color: #fff;
  font-size: 0.925rem;
  box-shadow: ${({ theme }) => theme.shadow.pop};
  animation: ${enter} 0.28s ${({ theme }) => theme.ease};

  > svg {
    color: ${({ $tone, theme }) => ($tone === 'error' ? '#ffb4ab' : theme.colors.marker)};
  }
`;

const Close = styled.button`
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  margin-left: 0.25rem;
  border: none;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: transparent;
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
  }
`;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
  }, []);

  const show = useCallback(
    (message, { tone = 'success', duration = 4000 } = {}) => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((current) => [...current.slice(-2), { id, message, tone }]);
      timers.current.set(id, setTimeout(() => dismiss(id), duration));
    },
    [dismiss],
  );

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {createPortal(
        <Region role="status" aria-live="polite">
          {toasts.map((toast) => (
            <Toast key={toast.id} $tone={toast.tone}>
              <Icon name={toast.tone === 'error' ? 'alert' : 'check'} />
              <span>{toast.message}</span>
              <Close type="button" onClick={() => dismiss(toast.id)} aria-label="Fechar aviso">
                <Icon name="close" size={16} />
              </Close>
            </Toast>
          ))}
        </Region>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
