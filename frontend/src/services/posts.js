import { request } from './api';

export function listPosts({ signal } = {}) {
  return request('/posts', { signal });
}

export function searchPosts(term, { signal } = {}) {
  return request(`/posts/search?q=${encodeURIComponent(term)}`, { signal });
}

export function getPost(id, { signal } = {}) {
  return request(`/posts/${encodeURIComponent(id)}`, { signal });
}

export function createPost(data) {
  return request('/posts', { method: 'POST', body: data });
}

export function updatePost(id, data) {
  return request(`/posts/${encodeURIComponent(id)}`, { method: 'PUT', body: data });
}

export function deletePost(id) {
  return request(`/posts/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
