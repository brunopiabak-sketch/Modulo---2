import { request } from './api';

export function listComments(postId, { signal } = {}) {
  return request(`/posts/${encodeURIComponent(postId)}/comments`, { signal });
}

export function createComment(postId, data) {
  return request(`/posts/${encodeURIComponent(postId)}/comments`, { method: 'POST', body: data });
}

export function deleteComment(postId, commentId) {
  return request(`/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`, {
    method: 'DELETE',
  });
}
