import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import Avatar from '../components/Avatar';
import ConfirmDialog from '../components/ConfirmDialog';
import Highlight from '../components/Highlight';
import Icon from '../components/Icon';
import SearchField from '../components/SearchField';
import Button from '../components/ui/Button';
import { EmptyState, ErrorState, Skeleton, SkeletonLine } from '../components/ui/Feedback';
import { Container } from '../components/ui/Layout';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useApi } from '../hooks/useApi';
import { usePageTitle } from '../hooks/usePageTitle';
import { deletePost, listPosts } from '../services/posts';
import { media } from '../styles/theme';
import { fold, formatShortDate, wasEdited } from '../utils/format';

const Top = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.25rem;
  margin-bottom: 2rem;

  h1 {
    font-size: clamp(2.25rem, 5vw, 2.75rem);
  }

  p {
    margin-top: 0.35rem;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const Toolbar = styled.div`
  max-width: 420px;
  margin-bottom: 1.25rem;
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
`;

const Row = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  padding: 1rem 1.1rem;
  border: 1px solid ${({ theme }) => theme.colors.line};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
  transition: border-color 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.lineStrong};
  }

  ${media.md} {
    padding: 1.1rem 1.4rem;
  }
`;

const RowMain = styled.div`
  flex: 1 1 320px;
  min-width: 0;
`;

const RowTitle = styled(Link)`
  display: block;
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.2rem;
  font-weight: 560;
  line-height: 1.3;
  color: ${({ theme }) => theme.colors.ink};
  text-decoration: none;
  overflow-wrap: anywhere;

  &:hover {
    color: ${({ theme }) => theme.colors.accent};
  }
`;

const RowMeta = styled.p`
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin-top: 0.4rem;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.875rem;
`;

const Edited = styled.span`
  padding: 0.05rem 0.45rem;
  border-radius: ${({ theme }) => theme.radius.full};
  background: ${({ theme }) => theme.colors.sunken};
  font-size: 0.78rem;
`;

const RowActions = styled.div`
  display: flex;
  gap: 0.35rem;
`;

const NoMatch = styled.p`
  padding: 2rem 0;
  color: ${({ theme }) => theme.colors.muted};
  text-align: center;
`;

export default function DashboardPage() {
  usePageTitle('Painel');
  const { user } = useAuth();
  const toast = useToast();
  const { status, data: posts, error, reload, setData } = useApi((signal) => listPosts({ signal }), []);
  const [filter, setFilter] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const visiblePosts = useMemo(() => {
    if (!posts) return [];
    const needle = fold(filter.trim());
    if (!needle) return posts;
    return posts.filter((post) => fold(`${post.title} ${post.author}`).includes(needle));
  }, [posts, filter]);

  async function confirmDelete() {
    const post = pendingDelete;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deletePost(post.id);
      setData((current) => current.filter((item) => item.id !== post.id));
      setPendingDelete(null);
      toast(`“${post.title}” foi excluído.`);
    } catch (err) {
      if (err.status === 404) {
        setData((current) => current.filter((item) => item.id !== post.id));
        setPendingDelete(null);
      } else {
        setDeleteError(err.message);
      }
    } finally {
      setDeleting(false);
    }
  }

  const firstName = user?.name?.replace(/^profa?\.\s+/i, '').split(' ')[0];

  return (
    <Container>
      <Top>
        <div>
          <h1>Painel</h1>
          <p>
            {firstName ? `Olá, ${firstName}. ` : ''}
            {posts ? `${posts.length} ${posts.length === 1 ? 'post publicado' : 'posts publicados'} no blog.` : ' '}
          </p>
        </div>
        <Button as={Link} to="/painel/novo">
          <Icon name="plus" size={18} /> Escrever post
        </Button>
      </Top>

      {posts && posts.length > 0 && (
        <Toolbar>
          <SearchField
            value={filter}
            onChange={setFilter}
            label="Filtrar posts"
            placeholder="Filtrar por título ou autor"
          />
        </Toolbar>
      )}

      {status === 'loading' && !posts && (
        <Skeleton label="Carregando posts…" gap="0.6rem">
          {[0, 1, 2, 3].map((key) => (
            <SkeletonLine key={key} $h="72px" $r="12px" />
          ))}
        </Skeleton>
      )}

      {status === 'error' && <ErrorState message={error?.message} onRetry={reload} />}

      {posts && posts.length === 0 && (
        <EmptyState
          title="Nenhum post ainda"
          action={
            <Button as={Link} to="/painel/novo">
              <Icon name="plus" size={18} /> Escrever o primeiro
            </Button>
          }
        >
          Que tal publicar a primeira aula da turma?
        </EmptyState>
      )}

      {posts && posts.length > 0 && (
        <>
          <List aria-label="Posts publicados">
            {visiblePosts.map((post) => (
              <Row key={post.id}>
                <RowMain>
                  <RowTitle to={`/posts/${post.id}`}>
                    <Highlight text={post.title} query={filter} />
                  </RowTitle>
                  <RowMeta>
                    <Avatar name={post.author} size={20} />
                    <span>
                      <Highlight text={post.author} query={filter} /> · {formatShortDate(post.created_at)}
                    </span>
                    {wasEdited(post) && <Edited>editado</Edited>}
                  </RowMeta>
                </RowMain>
                <RowActions>
                  <Button
                    as={Link}
                    to={`/painel/editar/${post.id}`}
                    $variant="secondary"
                    $size="sm"
                    aria-label={`Editar “${post.title}”`}
                  >
                    <Icon name="edit" size={16} /> Editar
                  </Button>
                  <Button
                    $variant="dangerGhost"
                    $size="sm"
                    $icon
                    title="Excluir"
                    aria-label={`Excluir “${post.title}”`}
                    onClick={() => {
                      setDeleteError(null);
                      setPendingDelete(post);
                    }}
                  >
                    <Icon name="trash" size={17} />
                  </Button>
                </RowActions>
              </Row>
            ))}
          </List>
          {visiblePosts.length === 0 && <NoMatch>Nenhum post com “{filter}”.</NoMatch>}
        </>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Excluir este post?"
        description={
          pendingDelete ? `“${pendingDelete.title}” e os comentários dele saem do ar. Não dá para desfazer.` : ''
        }
        confirmLabel="Excluir"
        busyLabel="Excluindo…"
        busy={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </Container>
  );
}
