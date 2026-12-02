import { Link, useParams } from 'react-router-dom';
import styled from 'styled-components';
import Avatar from '../components/Avatar';
import CommentSection from '../components/CommentSection';
import Icon from '../components/Icon';
import ReadingProgress from '../components/ReadingProgress';
import Button from '../components/ui/Button';
import { ErrorState, Skeleton, SkeletonLine } from '../components/ui/Feedback';
import { BackLink, Container } from '../components/ui/Layout';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useApi } from '../hooks/useApi';
import { usePageTitle } from '../hooks/usePageTitle';
import { getPost } from '../services/posts';
import { media } from '../styles/theme';
import { formatDate, readingTime, toParagraphs, wasEdited } from '../utils/format';
import NotFoundPage from './NotFoundPage';

const Header = styled.header`
  margin-bottom: 2.5rem;

  h1 {
    font-size: clamp(2.25rem, 6vw, 3.25rem);
    font-weight: 620;
    line-height: 1.08;
  }
`;

const Byline = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.75rem;
  padding-bottom: 1.75rem;
  border-bottom: 1px solid ${({ theme }) => theme.colors.line};
`;

const Author = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;

  strong {
    display: block;
    font-weight: 600;
  }

  div > span {
    display: block;
    color: ${({ theme }) => theme.colors.muted};
    font-size: 0.875rem;
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 0.4rem;
`;

const Body = styled.div`
  font-size: 1.125rem;
  line-height: 1.8;
  color: #2a2d28;
  overflow-wrap: anywhere;

  p {
    white-space: pre-line;
  }

  p + p {
    margin-top: 1.4em;
  }

  ${media.md} {
    p:first-child {
      font-size: 1.25rem;
      line-height: 1.7;
      color: ${({ theme }) => theme.colors.ink};
    }
  }
`;

function ArticleSkeleton() {
  return (
    <Skeleton label="Carregando aula…" gap="0.9rem">
      <SkeletonLine $w="90%" $h="2.5rem" />
      <SkeletonLine $w="60%" $h="2.5rem" />
      <SkeletonLine $w="40%" $h="0.9rem" />
      <SkeletonLine $w="100%" />
      <SkeletonLine $w="95%" />
      <SkeletonLine $w="88%" />
    </Skeleton>
  );
}

export default function PostPage() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const { status, data: post, error, reload } = useApi((signal) => getPost(id, { signal }), [id]);

  usePageTitle(post?.title ?? (status === 'error' ? 'Aula indisponível' : 'Carregando'));

  if (status === 'error' && error?.status === 404) {
    return <NotFoundPage title="Essa aula não existe" message="Ela pode ter sido removida pelo professor." />;
  }

  async function share() {
    const url = window.location.href;
    const isTouch = window.matchMedia('(hover: none)').matches;
    try {
      if (isTouch && navigator.share) {
        await navigator.share({ title: post.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast('Link copiado. É só colar para os alunos.');
    } catch (err) {
      if (err?.name !== 'AbortError') toast('Não deu para copiar o link.', { tone: 'error' });
    }
  }

  return (
    <>
      <ReadingProgress />
      <Container $width="text">
        <BackLink as={Link} to="/">
          <Icon name="arrowLeft" size={16} /> Todas as aulas
        </BackLink>

        {status === 'error' && <ErrorState message={error?.message} onRetry={reload} />}
        {!post && status === 'loading' && <ArticleSkeleton />}

        {post && (
          <>
            <article>
              <Header>
                <h1>{post.title}</h1>
                <Byline>
                  <Author>
                    <Avatar name={post.author} size={42} />
                    <div>
                      <strong>{post.author}</strong>
                      <span>
                        <time dateTime={post.created_at}>{formatDate(post.created_at)}</time> ·{' '}
                        {readingTime(post.content)} min de leitura
                        {wasEdited(post) && ` · atualizado em ${formatDate(post.updated_at)}`}
                      </span>
                    </div>
                  </Author>
                  <Actions>
                    <Button $variant="ghost" $size="sm" onClick={share}>
                      <Icon name="share" size={16} /> Compartilhar
                    </Button>
                    {isAuthenticated && (
                      <Button as={Link} to={`/painel/editar/${post.id}`} $variant="secondary" $size="sm">
                        <Icon name="edit" size={16} /> Editar
                      </Button>
                    )}
                  </Actions>
                </Byline>
              </Header>

              <Body>
                {toParagraphs(post.content).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </Body>
            </article>

            <CommentSection postId={post.id} />
          </>
        )}
      </Container>
    </>
  );
}
