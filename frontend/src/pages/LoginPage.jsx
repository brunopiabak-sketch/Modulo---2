import { Form, Formik } from 'formik';
import { Link, Navigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import * as Yup from 'yup';
import Icon from '../components/Icon';
import Button from '../components/ui/Button';
import { Alert } from '../components/ui/Feedback';
import FocusFirstError from '../components/ui/FocusFirstError';
import { BackLink, Container } from '../components/ui/Layout';
import TextField from '../components/ui/TextField';
import { useAuth } from '../contexts/AuthContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { media } from '../styles/theme';

const loginSchema = Yup.object({
  email: Yup.string().trim().required('Informe seu e-mail.').email('Esse e-mail parece incompleto.'),
  password: Yup.string().required('Informe sua senha.'),
});

const Wrap = styled.div`
  max-width: 940px;
  margin: 0 auto;
`;

const Card = styled.div`
  display: grid;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.colors.surface};

  ${media.md} {
    grid-template-columns: 5fr 6fr;
    min-height: 540px;
  }
`;

const Notebook = styled.div`
  display: none;
  position: relative;
  padding: 2.5rem;
  background-color: ${({ theme }) => theme.colors.accent};
  background-image:
    linear-gradient(to right, transparent 46px, rgba(255, 226, 122, 0.45) 46px, rgba(255, 226, 122, 0.45) 47px, transparent 47px),
    repeating-linear-gradient(to bottom, transparent 0, transparent 35px, rgba(255, 255, 255, 0.09) 35px, rgba(255, 255, 255, 0.09) 36px);
  color: #fff;

  ${media.md} {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  p {
    padding-left: 1.5rem;
  }
`;

const NotebookTitle = styled.p`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.25rem;
  font-weight: 600;
`;

const Quote = styled.p`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.9rem;
  font-weight: 500;
  line-height: 1.25;
  max-width: 14ch;
`;

const Caption = styled.p`
  color: rgba(255, 255, 255, 0.75);
  font-size: 0.925rem;
  max-width: 32ch;
`;

const FormSide = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 2rem 1.5rem;

  ${media.md} {
    padding: 3rem 3.5rem;
  }
`;

const Intro = styled.div`
  margin-bottom: 1.75rem;

  h1 {
    font-size: 2.1rem;
  }

  p {
    margin-top: 0.4rem;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const Fields = styled(Form)`
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
`;

const Notice = styled.div`
  margin-bottom: 1.25rem;
`;

function redirectTarget(location) {
  const from = location.state?.from;
  if (!from?.pathname || from.pathname === '/login') return '/painel';
  return `${from.pathname}${from.search ?? ''}`;
}

export default function LoginPage() {
  usePageTitle('Entrar');
  const { login, isAuthenticated } = useAuth();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to={redirectTarget(location)} replace />;
  }

  async function handleSubmit(values, { setStatus }) {
    setStatus(null);
    try {
      await login(values.email.trim(), values.password);
    } catch (err) {
      setStatus(err.status === 401 ? 'E-mail ou senha não conferem.' : err.message);
    }
  }

  return (
    <Container>
      <Wrap>
        <BackLink as={Link} to="/">
          <Icon name="arrowLeft" size={16} /> Voltar para as aulas
        </BackLink>

        <Card>
          <Notebook aria-hidden="true">
            <NotebookTitle>Blog dos Professores</NotebookTitle>
            <Quote>Sua aula, ao alcance da turma.</Quote>
            <Caption>Publique conteúdos, faça ajustes quando precisar e acompanhe as dúvidas dos alunos.</Caption>
          </Notebook>

          <FormSide>
            <Intro>
              <h1>Área do professor</h1>
              <p>Entre com o e-mail cadastrado pela escola.</p>
            </Intro>

            {location.state?.from && (
              <Notice>
                <Alert>Entre para continuar de onde parou.</Alert>
              </Notice>
            )}

            <Formik initialValues={{ email: '', password: '' }} validationSchema={loginSchema} onSubmit={handleSubmit}>
              {({ isSubmitting, status }) => (
                <Fields noValidate>
                  <FocusFirstError />
                  {status && <Alert tone="error">{status}</Alert>}
                  <TextField label="E-mail" name="email" type="email" autoComplete="username" inputMode="email" />
                  <TextField label="Senha" name="password" type="password" autoComplete="current-password" />
                  <Button type="submit" $block disabled={isSubmitting}>
                    {isSubmitting ? 'Entrando…' : 'Entrar'}
                  </Button>
                </Fields>
              )}
            </Formik>
          </FormSide>
        </Card>
      </Wrap>
    </Container>
  );
}
