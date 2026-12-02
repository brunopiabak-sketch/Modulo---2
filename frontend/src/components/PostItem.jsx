import { Link } from 'react-router-dom';
import styled, { css } from 'styled-components';
import { excerpt, formatRelative, readingTime } from '../utils/format';
import Avatar from './Avatar';
import Highlight from './Highlight';

const Article = styled.article`
  position: relative;
  padding: ${({ $featured }) => ($featured ? '0.5rem 0 2.25rem' : '1.75rem 0')};
`;

const Meta = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.75rem;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.875rem;

  strong {
    color: ${({ theme }) => theme.colors.ink};
    font-weight: 600;
  }
`;

const Title = styled.h2`
  font-size: ${({ $featured }) => ($featured ? 'clamp(1.75rem, 3.4vw, 2.4rem)' : '1.4rem')};
  font-weight: ${({ $featured }) => ($featured ? 600 : 560)};
  margin-bottom: 0.55rem;
`;

const TitleLink = styled(Link)`
  color: ${({ theme }) => theme.colors.ink};
  text-decoration: underline;
  text-decoration-color: transparent;
  text-decoration-thickness: 1.5px;
  text-underline-offset: 0.18em;
  transition:
    color 0.2s ease,
    text-decoration-color 0.2s ease;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
  }

  ${Article}:hover & {
    color: ${({ theme }) => theme.colors.accent};
    text-decoration-color: currentColor;
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::after {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: 4px;
    border-radius: ${({ theme }) => theme.radius.sm};
  }
`;

const Excerpt = styled.p`
  color: ${({ theme }) => theme.colors.inkSoft};
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;

  ${({ $featured }) =>
    $featured
      ? css`
          font-size: 1.125rem;
          -webkit-line-clamp: 3;
        `
      : css`
          -webkit-line-clamp: 2;
        `}
`;

const Footer = styled.p`
  margin-top: 0.75rem;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 0.85rem;
`;

export default function PostItem({ post, query = '', featured = false }) {
  return (
    <Article $featured={featured}>
      <Meta>
        <Avatar name={post.author} size={28} />
        <span>
          <strong>{post.author}</strong> · <time dateTime={post.created_at}>{formatRelative(post.created_at)}</time>
        </span>
      </Meta>
      <Title $featured={featured}>
        <TitleLink to={`/posts/${post.id}`}>
          <Highlight text={post.title} query={query} />
        </TitleLink>
      </Title>
      <Excerpt $featured={featured}>
        <Highlight text={excerpt(post.content, featured ? 260 : 170, query)} query={query} />
      </Excerpt>
      <Footer>{readingTime(post.content)} min de leitura</Footer>
    </Article>
  );
}
