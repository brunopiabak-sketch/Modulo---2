import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { media } from '../styles/theme';
import Header from './Header';
import { Container } from './ui/Layout';

const SkipLink = styled.a`
  position: absolute;
  left: 1rem;
  top: -100px;
  z-index: 50;
  padding: 0.7rem 1rem;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.colors.ink};
  color: #fff;
  font-weight: 600;
  text-decoration: none;

  &:focus {
    top: 0.75rem;
  }
`;

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
`;

const Main = styled.main`
  flex: 1;
  padding: 2rem 0 5rem;

  &:focus {
    outline: none;
  }

  ${media.md} {
    padding-top: 3rem;
  }
`;

const Page = styled.div`
  animation: ${fadeIn} 0.35s ${({ theme }) => theme.ease};
`;

const Footer = styled.footer`
  padding: 2rem 0;
  border-top: 1px solid ${({ theme }) => theme.colors.line};
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.875rem;
`;

const FooterInner = styled(Container)`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 2rem;

  strong {
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 600;
    color: ${({ theme }) => theme.colors.ink};
  }
`;

export default function SiteLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <SkipLink href="#conteudo">Pular para o conteúdo</SkipLink>
      <Header />
      <Main id="conteudo" tabIndex={-1}>
        <Page key={pathname}>
          <Outlet />
        </Page>
      </Main>
      <Footer>
        <FooterInner>
          <span>
            <strong>Blog dos Professores</strong> · aulas da rede pública em um só lugar
          </span>
          <span>Tech Challenge · Fase 3</span>
        </FooterInner>
      </Footer>
    </>
  );
}
