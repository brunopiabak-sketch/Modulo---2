import { Link } from 'react-router-dom';
import styled from 'styled-components';
import Button from '../components/ui/Button';
import { Container } from '../components/ui/Layout';
import { usePageTitle } from '../hooks/usePageTitle';

const Box = styled.div`
  padding: 3rem 0;
  text-align: center;

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 5rem;
    font-weight: 500;
    line-height: 1;
    color: ${({ theme }) => theme.colors.lineStrong};
  }

  h1 {
    margin-top: 1rem;
    font-size: 2rem;
  }

  p {
    margin: 0.75rem auto 2rem;
    max-width: 40ch;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export default function NotFoundPage({
  title = 'Página não encontrada',
  message = 'O endereço pode estar errado ou a página mudou de lugar.',
}) {
  usePageTitle(title);

  return (
    <Container $width="text">
      <Box>
        <strong aria-hidden="true">404</strong>
        <h1>{title}</h1>
        <p>{message}</p>
        <Button as={Link} to="/">
          Ver as aulas
        </Button>
      </Box>
    </Container>
  );
}
