import { useEffect, useRef } from 'react';
import { Form, Formik, useField } from 'formik';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import * as Yup from 'yup';
import { useAutosize } from '../hooks/useAutosize';
import { media } from '../styles/theme';
import { readingTime, wordCount } from '../utils/format';
import Icon from './Icon';
import Button from './ui/Button';
import { Alert } from './ui/Feedback';
import FocusFirstError from './ui/FocusFirstError';
import { VisuallyHidden } from './ui/Layout';
import { FieldError } from './ui/TextField';

export const postSchema = Yup.object({
  title: Yup.string().trim().required('Dê um título ao post.').max(255, 'Use no máximo 255 caracteres.'),
  author: Yup.string().trim().required('Informe quem assina o post.').max(255, 'Use no máximo 255 caracteres.'),
  content: Yup.string().trim().required('O post precisa de conteúdo.'),
});

const EditorForm = styled(Form)`
  display: flex;
  flex-direction: column;
`;

const TitleArea = styled.textarea`
  width: 100%;
  padding: 0;
  border: none;
  background: transparent;
  resize: none;
  overflow: hidden;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(2rem, 5vw, 2.75rem);
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.015em;

  &::placeholder {
    color: ${({ theme }) => theme.colors.lineStrong};
  }

  &:focus {
    outline: none;
  }
`;

const AuthorRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 1rem 0 0;
  color: ${({ theme }) => theme.colors.muted};

  label {
    font-size: 0.95rem;
  }
`;

const AuthorInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 0.3rem 0.1rem;
  border: none;
  border-bottom: 1px dashed ${({ theme, $invalid }) => ($invalid ? theme.colors.danger : theme.colors.lineStrong)};
  background: transparent;
  color: ${({ theme }) => theme.colors.ink};
  font-weight: 600;

  &:focus {
    outline: none;
    border-bottom-style: solid;
    border-bottom-color: ${({ theme }) => theme.colors.accent};
  }
`;

const Rule = styled.hr`
  margin: 1.75rem 0;
  border: none;
  border-top: 1px solid ${({ theme }) => theme.colors.line};
`;

const BodyArea = styled.textarea`
  width: 100%;
  min-height: 42vh;
  padding: 0;
  border: none;
  background: transparent;
  resize: none;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.ink};
  font-size: 1.125rem;
  line-height: 1.8;

  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
    opacity: 0.7;
  }

  &:focus {
    outline: none;
  }
`;

const ErrorSlot = styled.div`
  margin-top: 0.5rem;
`;

const StatusSlot = styled.div`
  margin-bottom: 1.5rem;
`;

const ActionBar = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  margin-top: 2rem;
  padding: 0.9rem 0 1rem;
  border-top: 1px solid ${({ theme }) => theme.colors.line};
  background: ${({ theme }) => theme.colors.paper};
`;

const Stats = styled.p`
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.875rem;

  kbd {
    display: none;
    margin-left: 0.75rem;
    font-family: inherit;
    font-size: 0.8rem;

    ${media.md} {
      display: inline;
    }
  }
`;

const Buttons = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
`;

function UnsavedChanges({ when }) {
  useEffect(() => {
    if (!when) return undefined;
    function handleBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [when]);

  return null;
}

function errorProps(meta, id) {
  const hasError = Boolean(meta.touched && meta.error);
  return {
    hasError,
    aria: {
      'aria-invalid': hasError || undefined,
      'aria-describedby': hasError ? `${id}-erro` : undefined,
    },
  };
}

function ErrorMessage({ id, meta }) {
  if (!(meta.touched && meta.error)) return null;
  return (
    <ErrorSlot>
      <FieldError id={`${id}-erro`}>
        <Icon name="alert" size={14} />
        {meta.error}
      </FieldError>
    </ErrorSlot>
  );
}

function TitleField() {
  const [field, meta] = useField('title');
  const ref = useRef(null);
  useAutosize(ref, field.value);
  const { aria } = errorProps(meta, 'post-titulo');

  return (
    <div>
      <VisuallyHidden as="label" htmlFor="post-titulo">
        Título
      </VisuallyHidden>
      <TitleArea
        {...field}
        {...aria}
        ref={ref}
        id="post-titulo"
        rows={1}
        maxLength={255}
        placeholder="Título da aula"
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey) {
            event.preventDefault();
            document.getElementById('post-conteudo')?.focus();
          }
        }}
      />
      <ErrorMessage id="post-titulo" meta={meta} />
    </div>
  );
}

function AuthorField() {
  const [field, meta] = useField('author');
  const { hasError, aria } = errorProps(meta, 'post-autor');

  return (
    <div>
      <AuthorRow>
        <label htmlFor="post-autor">Por</label>
        <AuthorInput {...field} {...aria} id="post-autor" maxLength={255} $invalid={hasError} />
      </AuthorRow>
      <ErrorMessage id="post-autor" meta={meta} />
    </div>
  );
}

function ContentField() {
  const [field, meta] = useField('content');
  const ref = useRef(null);
  useAutosize(ref, field.value);
  const { aria } = errorProps(meta, 'post-conteudo');

  return (
    <div>
      <VisuallyHidden as="label" htmlFor="post-conteudo">
        Conteúdo
      </VisuallyHidden>
      <BodyArea
        {...field}
        {...aria}
        ref={ref}
        id="post-conteudo"
        placeholder={'Comece a escrever…\n\nDeixe uma linha em branco para separar os parágrafos.'}
      />
      <ErrorMessage id="post-conteudo" meta={meta} />
    </div>
  );
}

export default function PostEditor({
  initialValues,
  onSubmit,
  submitLabel = 'Salvar',
  submittingLabel = 'Salvando…',
  cancelTo = '/painel',
}) {
  async function handleSubmit(values, { setStatus }) {
    setStatus(null);
    try {
      await onSubmit(postSchema.cast(values));
    } catch (err) {
      setStatus(err.message || 'Não foi possível salvar.');
    }
  }

  return (
    <Formik
      initialValues={{ title: '', author: '', content: '', ...initialValues }}
      validationSchema={postSchema}
      onSubmit={handleSubmit}
    >
      {({ values, dirty, isSubmitting, status, submitForm }) => {
        const words = wordCount(values.content);
        return (
          <EditorForm
            noValidate
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault();
                submitForm();
              }
            }}
          >
            <FocusFirstError />
            <UnsavedChanges when={dirty && !isSubmitting} />
            {status && (
              <StatusSlot>
                <Alert tone="error">{status}</Alert>
              </StatusSlot>
            )}

            <TitleField />
            <AuthorField />
            <Rule />
            <ContentField />

            <ActionBar>
              <Stats>
                {words} {words === 1 ? 'palavra' : 'palavras'}
                {words > 0 && ` · ${readingTime(values.content)} min de leitura`}
                <kbd>Ctrl + Enter salva</kbd>
              </Stats>
              <Buttons>
                <Button as={Link} to={cancelTo} $variant="ghost">
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? submittingLabel : submitLabel}
                </Button>
              </Buttons>
            </ActionBar>
          </EditorForm>
        );
      }}
    </Formik>
  );
}
