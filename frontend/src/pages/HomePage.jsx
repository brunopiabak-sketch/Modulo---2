import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import PostItem from '../components/PostItem';
import SearchField from '../components/SearchField';
import Button from '../components/ui/Button';
import { EmptyState, ErrorState, Skeleton, SkeletonLine } from '../components/ui/Feedback';
import { Container } from '../components/ui/Layout';
import { useApi } from '../hooks/useApi';
import { useDebounce } from '../hooks/useDebounce';
import { usePageTitle } from '../hooks/usePageTitle';
import { listPosts, searchPosts } from '../services/posts';
import { media } from '../styles/theme';

const Layout = styled.div`
  display: grid;
  gap: 2.5rem;

  ${media.lg} {
    grid-template-columns: 300px 1fr;
    gap: 5rem;
    align-items: start;
  }
`;

const Aside = styled.aside`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;

  ${media.lg} {
    position: sticky;
    top: 108px;
  }

  h1 {
    font-size: clamp(2.25rem, 6vw, 3rem);
  }
`;

const Lead = styled.p`
  color: ${({ theme }) => theme.colors.inkSoft};
  font-size: 1.075rem;
  max-width: 46ch;
`;

const Summary = styled.p`
  min-height: 1.5em;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.9rem;
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  transition: opacity 0.2s ease;
  opacity: ${({ $stale }) => ($stale ? 0.5 : 1)};

  li + li {
    border-top: 1px solid ${({ theme }) => theme.colors.line};
  }
`;

const SkeletonItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1.75rem 0;

  > :nth-child(2) {
    margin: 0.4rem 0;
  }

  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.line};
  }
`;

function summaryFor(count, query) {
  if (query) {
    if (count === 0) return '';
    return `${count} ${count === 1 ? 'resultado' : 'resultados'} para “${query}”`;
  }
  return `${count} ${count === 1 ? 'aula publicada' : 'aulas publicadas'}`;
}

function ListSkeleton() {
  return (
    <Skeleton label="Carregando aulas…" gap="0">
      {[0, 1, 2].map((key) => (
        <SkeletonItem key={key}>
          <SkeletonLine $w="35%" $h="0.8rem" />
          <SkeletonLine $w="70%" $h="1.6rem" />
          <SkeletonLine $w="95%" />
          <SkeletonLine $w="80%" />
        </SkeletonItem>
      ))}
    </Skeleton>
  );
}

export default function HomePage() {
  usePageTitle('Aulas');

  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [term, setTerm] = useState(urlQuery);
  const debouncedTerm = useDebounce(term, 300);

  useEffect(() => {
    setTerm(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (debouncedTerm === urlQuery) return;
    setSearchParams(debouncedTerm.trim() ? { q: debouncedTerm } : {}, { replace: true });
  }, [debouncedTerm]);

  const query = urlQuery.trim();
  const { status, data: posts, error, reload } = useApi(
    (signal) => (query ? searchPosts(query, { signal }) : listPosts({ signal })),
    [query],
  );

  function applySearch(value) {
    setSearchParams(value.trim() ? { q: value } : {}, { replace: true });
  }

  return (
    <Container>
      <Layout>
        <Aside>
          <h1>Aulas publicadas</h1>
          <Lead>
            Conteúdos dos professores da rede pública. Leia no seu ritmo e deixe suas dúvidas nos comentários.
          </Lead>
          <SearchField value={term} onChange={setTerm} onSubmit={applySearch} />
          <Summary aria-live="polite">{status === 'success' && summaryFor(posts.length, query)}</Summary>
        </Aside>

        <section aria-label={query ? 'Resultados da busca' : 'Lista de aulas'}>
          {status === 'loading' && !posts && <ListSkeleton />}

          {status === 'error' && <ErrorState message={error?.message} onRetry={reload} />}

          {posts && posts.length === 0 && (
            <EmptyState
              title={query ? `Nada encontrado para “${query}”` : 'Ainda não há aulas por aqui'}
              action={
                query && (
                  <Button $variant="secondary" onClick={() => applySearch('')}>
                    Limpar busca
                  </Button>
                )
              }
            >
              {query
                ? 'Tente outra palavra ou confira se o termo está escrito certinho.'
                : 'Quando os professores publicarem, as aulas aparecem aqui.'}
            </EmptyState>
          )}

          {posts && posts.length > 0 && (
            <List $stale={status === 'loading'} aria-busy={status === 'loading'}>
              {posts.map((post, index) => (
                <li key={post.id}>
                  <PostItem post={post} query={query} featured={!query && index === 0} />
                </li>
              ))}
            </List>
          )}
        </section>
      </Layout>
    </Container>
  );
}
