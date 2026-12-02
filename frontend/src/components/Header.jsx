import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useAuth } from '../contexts/AuthContext';
import { media } from '../styles/theme';
import Icon from './Icon';
import Button from './ui/Button';
import { Container } from './ui/Layout';
import UserMenu from './UserMenu';

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(250, 248, 243, 0.86);
  backdrop-filter: saturate(1.4) blur(10px);
  border-bottom: 1px solid ${({ theme, $scrolled }) => ($scrolled ? theme.colors.line : 'transparent')};
  transition: border-color 0.2s ease;
`;

const Inner = styled(Container)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  height: 68px;
`;

const Brand = styled(Link)`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.2rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.colors.ink};
  text-decoration: none;
  white-space: nowrap;

  span {
    background: linear-gradient(transparent 58%, ${({ theme }) => theme.colors.marker} 58%, ${({ theme }) => theme.colors.marker} 92%, transparent 92%);
    padding: 0 0.1em;
  }
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const PanelLink = styled(NavLink)`
  display: none;
  padding: 0.5rem 0.75rem;
  border-radius: ${({ theme }) => theme.radius.sm};
  color: ${({ theme }) => theme.colors.inkSoft};
  font-size: 0.925rem;
  font-weight: 500;
  text-decoration: none;

  &:hover {
    color: ${({ theme }) => theme.colors.ink};
    background: ${({ theme }) => theme.colors.sunken};
  }

  &.active {
    color: ${({ theme }) => theme.colors.accent};
  }

  ${media.sm} {
    display: inline-block;
  }
`;

const WriteButton = styled(Button)`
  width: 36px;
  padding: 0;

  .label {
    display: none;
  }

  ${media.sm} {
    width: auto;
    padding: 0 0.8rem;

    .label {
      display: inline;
    }
  }
`;

export default function Header() {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <Bar $scrolled={scrolled}>
      <Inner>
        <Brand to="/" aria-label="Blog dos Professores, página inicial">
          Blog dos <span>Professores</span>
        </Brand>

        <Nav aria-label="Principal">
          {isAuthenticated ? (
            <>
              <PanelLink to="/painel" end>
                Painel
              </PanelLink>
              <WriteButton as={Link} to="/painel/novo" $size="sm" aria-label="Escrever post">
                <Icon name="plus" size={16} />
                <span className="label">Escrever</span>
              </WriteButton>
              <UserMenu />
            </>
          ) : (
            pathname !== '/login' && (
              <Button as={Link} to="/login" $variant="secondary" $size="sm">
                Área do professor
              </Button>
            )
          )}
        </Nav>
      </Inner>
    </Bar>
  );
}
