import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import PostEditor from '../components/PostEditor';
import { ErrorState, Skeleton, SkeletonLine } from '../components/ui/Feedback';
import { BackLink, Container } from '../components/ui/Layout';
import { useToast } from '../contexts/ToastContext';
import { useApi } from '../hooks/useApi';
import { usePageTitle } from '../hooks/usePageTitle';
import { getPost, updatePost } from '../services/posts';
import { EditorTop } from './NewPostPage';
import NotFoundPage from './NotFoundPage';

export default function EditPostPage() {
  usePageTitle('Editar post');
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const { status, data: post, error, reload } = useApi((signal) => getPost(id, { signal }), [id]);

  async function handleSubmit(values) {
    await updatePost(id, values);
    toast('Alterações salvas.');
    navigate(`/posts/${id}`);
  }

  if (status === 'error' && error?.status === 404) {
    return <NotFoundPage title="Esse post não existe" message="Ele pode ter sido excluído." />;
  }

  return (
    <Container $width="form">
      <EditorTop>
        <BackLink as={Link} to="/painel">
          <Icon name="arrowLeft" size={16} /> Painel
        </BackLink>
        <h1>Editando post</h1>
      </EditorTop>

      {status === 'error' && <ErrorState message={error?.message} onRetry={reload} />}

      {!post && status === 'loading' && (
        <Skeleton label="Carregando post…" gap="1rem">
          <SkeletonLine $w="75%" $h="2.5rem" />
          <SkeletonLine $w="30%" />
          <SkeletonLine $w="100%" $h="12rem" $r="12px" />
        </Skeleton>
      )}

      {post && (
        <PostEditor
          initialValues={{ title: post.title, author: post.author, content: post.content }}
          onSubmit={handleSubmit}
          submitLabel="Salvar alterações"
        />
      )}
    </Container>
  );
}
