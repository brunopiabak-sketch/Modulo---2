import { Link, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import Icon from '../components/Icon';
import PostEditor from '../components/PostEditor';
import { BackLink, Container } from '../components/ui/Layout';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { usePageTitle } from '../hooks/usePageTitle';
import { createPost } from '../services/posts';

export const EditorTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;

  a {
    margin-bottom: 0;
  }

  h1 {
    font-family: ${({ theme }) => theme.fonts.body};
    font-size: 0.9rem;
    font-weight: 600;
    letter-spacing: 0;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export default function NewPostPage() {
  usePageTitle('Novo post');
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  async function handleSubmit(values) {
    const post = await createPost(values);
    toast('Post publicado. Já está visível para os alunos.');
    navigate(`/posts/${post.id}`);
  }

  return (
    <Container $width="form">
      <EditorTop>
        <BackLink as={Link} to="/painel">
          <Icon name="arrowLeft" size={16} /> Painel
        </BackLink>
        <h1>Novo post</h1>
      </EditorTop>
      <PostEditor
        initialValues={{ author: user?.name ?? '' }}
        onSubmit={handleSubmit}
        submitLabel="Publicar"
        submittingLabel="Publicando…"
      />
    </Container>
  );
}
