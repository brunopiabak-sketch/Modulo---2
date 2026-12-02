import { useRef, useState } from 'react';
import { Form, Formik, useField } from 'formik';
import styled, { css, keyframes } from 'styled-components';
import * as Yup from 'yup';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useApi } from '../hooks/useApi';
import { useAutosize } from '../hooks/useAutosize';
import { createComment, deleteComment, listComments } from '../services/comments';
import { formatDateTime, formatRelative } from '../utils/format';
import Avatar from './Avatar';
import ConfirmDialog from './ConfirmDialog';
import Icon from './Icon';
import Button from './ui/Button';
import { Alert, ErrorState, Skeleton, SkeletonLine } from './ui/Feedback';
import FocusFirstError from './ui/FocusFirstError';
import { VisuallyHidden } from './ui/Layout';
import { FieldError, inputStyles } from './ui/TextField';

const NAME_KEY = 'blog.commentAuthor';

const commentSchema = Yup.object({
  author: Yup.string().trim().required('Diga seu nome.').max(255, 'Use no máximo 255 caracteres.'),
  content: Yup.string().trim().required('Escreva seu comentário.').max(2000, 'Use no máximo 2000 caracteres.'),
});

function savedName() {
  try {
    return window.localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

function rememberName(name) {
  try {
    window.localStorage.setItem(NAME_KEY, name);
  } catch {}
}

const Section = styled.section`
  margin-top: 4rem;
  padding-top: 2.5rem;
  border-top: 1px solid ${({ theme }) => theme.colors.line};
`;

const Heading = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 1.5rem;

  h2 {
    font-size: 1.6rem;
  }
`;

const Count = styled.span`
  display: inline-grid;
  place-items: center;
  min-width: 28px;
  height: 24px;
  padding: 0 0.5rem;
  border-radius: ${({ theme }) => theme.radius.full};
  background: ${({ theme }) => theme.colors.sunken};
  color: ${({ theme }) => theme.colors.inkSoft};
  font-size: 0.85rem;
  font-weight: 600;
`;

const reveal = keyframes`
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: none; }
`;

const ComposerForm = styled(Form)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 2rem;
`;

const ContentBox = styled.textarea`
  ${inputStyles}
  resize: none;
  overflow: hidden;
  line-height: 1.6;
  min-height: ${({ $expanded }) => ($expanded ? '104px' : '50px')};
  transition:
    min-height 0.25s ${({ theme }) => theme.ease},
    border-color 0.15s ease,
    box-shadow 0.15s ease;
`;

const ComposerRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 0.6rem;
  animation: ${reveal} 0.22s ${({ theme }) => theme.ease};

  > div {
    flex: 1 1 220px;
  }
`;

const NameInput = styled.input`
  ${inputStyles}
`;

const List = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const flash = keyframes`
  from { background: #fff4c4; }
  to { background: transparent; }
`;

const RemoveButton = styled(Button)`
  height: 30px;
  margin: -0.35rem -0.5rem -0.35rem auto;
  padding: 0 0.6rem;
  opacity: 0;
  transition: opacity 0.15s ease;

  @media (hover: none) {
    opacity: 1;
  }
`;

const CommentItem = styled.li`
  display: flex;
  gap: 0.85rem;
  padding: 1rem 0.75rem;
  margin: 0 -0.75rem;
  border-radius: ${({ theme }) => theme.radius.md};

  ${({ $fresh }) =>
    $fresh &&
    css`
      animation: ${flash} 2.4s ease-out;
    `}

  &:hover ${RemoveButton}, &:focus-within ${RemoveButton} {
    opacity: 1;
  }
`;

const CommentBody = styled.div`
  flex: 1;
  min-width: 0;
`;

const CommentTop = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.2rem 0.6rem;
  margin-bottom: 0.2rem;

  strong {
    font-weight: 600;
  }

  time {
    color: ${({ theme }) => theme.colors.muted};
    font-size: 0.85rem;
  }

  ${RemoveButton} {
    align-self: center;
  }
`;

const CommentText = styled.p`
  color: ${({ theme }) => theme.colors.inkSoft};
  white-space: pre-line;
  overflow-wrap: anywhere;
`;

const Empty = styled.p`
  color: ${({ theme }) => theme.colors.muted};
`;

function ContentField({ expanded }) {
  const [field, meta] = useField('content');
  const ref = useRef(null);
  useAutosize(ref, field.value);
  const hasError = Boolean(meta.touched && meta.error);

  return (
    <div>
      <VisuallyHidden as="label" htmlFor="comentario-texto">
        Comentário
      </VisuallyHidden>
      <ContentBox
        {...field}
        ref={ref}
        id="comentario-texto"
        rows={1}
        maxLength={2000}
        placeholder="Escreva uma dúvida ou comentário…"
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? 'comentario-texto-erro' : undefined}
        $invalid={hasError}
        $expanded={expanded}
      />
      {hasError && (
        <FieldError id="comentario-texto-erro">
          <Icon name="alert" size={14} />
          {meta.error}
        </FieldError>
      )}
    </div>
  );
}

function NameField() {
  const [field, meta] = useField('author');
  const hasError = Boolean(meta.touched && meta.error);

  return (
    <div>
      <VisuallyHidden as="label" htmlFor="comentario-autor">
        Seu nome
      </VisuallyHidden>
      <NameInput
        {...field}
        id="comentario-autor"
        maxLength={255}
        autoComplete="name"
        placeholder="Seu nome (ex.: Ana, 7º ano)"
        aria-invalid={hasError || undefined}
        aria-describedby={hasError ? 'comentario-autor-erro' : undefined}
        $invalid={hasError}
      />
      {hasError && (
        <FieldError id="comentario-autor-erro">
          <Icon name="alert" size={14} />
          {meta.error}
        </FieldError>
      )}
    </div>
  );
}

function Composer({ onSubmit }) {
  const [focused, setFocused] = useState(false);

  return (
    <Formik initialValues={{ author: savedName(), content: '' }} validationSchema={commentSchema} onSubmit={onSubmit}>
      {({ values, errors, submitCount, isSubmitting, status }) => {
        const expanded =
          focused || values.content.trim() !== '' || (submitCount > 0 && Object.keys(errors).length > 0);

        return (
          <ComposerForm
            noValidate
            aria-label="Novo comentário"
            onFocus={() => setFocused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
            }}
          >
            <FocusFirstError />
            {status && <Alert tone="error">{status}</Alert>}
            <ContentField expanded={expanded} />
            {expanded && (
              <ComposerRow>
                <NameField />
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Publicando…' : 'Publicar'}
                </Button>
              </ComposerRow>
            )}
          </ComposerForm>
        );
      }}
    </Formik>
  );
}

export default function CommentSection({ postId }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const { status, data: comments, reload, setData } = useApi(
    (signal) => listComments(postId, { signal }),
    [postId],
  );
  const [freshId, setFreshId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  async function handleCreate(values, { resetForm, setStatus }) {
    setStatus(null);
    try {
      const data = commentSchema.cast(values);
      const created = await createComment(postId, data);
      rememberName(data.author);
      setData((current) => [...(current ?? []), created]);
      setFreshId(created.id);
      resetForm({ values: { author: data.author, content: '' } });
      toast('Comentário publicado.');
    } catch (err) {
      setStatus(err.message);
    }
  }

  async function handleDelete() {
    const comment = pendingDelete;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteComment(postId, comment.id);
      setData((current) => current.filter((item) => item.id !== comment.id));
      setPendingDelete(null);
      toast('Comentário removido.');
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Section aria-labelledby="titulo-comentarios">
      <Heading>
        <h2 id="titulo-comentarios">Comentários</h2>
        {comments && <Count aria-label={`${comments.length} comentários`}>{comments.length}</Count>}
      </Heading>

      <Composer onSubmit={handleCreate} />

      {status === 'loading' && !comments && (
        <Skeleton label="Carregando comentários…" gap="1rem">
          <SkeletonLine $w="40%" />
          <SkeletonLine $w="85%" />
          <SkeletonLine $w="55%" />
        </Skeleton>
      )}

      {status === 'error' && <ErrorState message="Não deu para carregar os comentários." onRetry={reload} />}

      {comments &&
        (comments.length > 0 ? (
          <List>
            {comments.map((comment) => (
              <CommentItem key={comment.id} $fresh={comment.id === freshId}>
                <Avatar name={comment.author} size={36} />
                <CommentBody>
                  <CommentTop>
                    <strong>{comment.author}</strong>
                    <time dateTime={comment.created_at} title={formatDateTime(comment.created_at)}>
                      {formatRelative(comment.created_at)}
                    </time>
                    {isAuthenticated && (
                      <RemoveButton
                        $variant="dangerGhost"
                        $size="sm"
                        aria-label={`Remover comentário de ${comment.author}`}
                        onClick={() => {
                          setDeleteError(null);
                          setPendingDelete(comment);
                        }}
                      >
                        <Icon name="trash" size={15} />
                        Remover
                      </RemoveButton>
                    )}
                  </CommentTop>
                  <CommentText>{comment.content}</CommentText>
                </CommentBody>
              </CommentItem>
            ))}
          </List>
        ) : (
          <Empty>Ninguém comentou ainda. Ficou com alguma dúvida? Pergunte aqui.</Empty>
        ))}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Remover comentário?"
        description={pendingDelete ? `O comentário de ${pendingDelete.author} vai sumir para todos.` : ''}
        confirmLabel="Remover"
        busyLabel="Removendo…"
        busy={deleting}
        error={deleteError}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </Section>
  );
}
