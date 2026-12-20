import apiClient from './client';

export async function fetchPostsApi({ page = 1, limit = 10, sort = 'latest', author = '', search = '' }) {
  const params = { page, limit, sort };
  if (author) params.author = author;
  if (search) params.search = search;

  const { data } = await apiClient.get('/posts', { params });
  return data;
}

export async function fetchStatsApi() {
  const { data } = await apiClient.get('/posts/stats');
  return data;
}

export async function fetchPostByIdApi(postId) {
  const { data } = await apiClient.get(`/posts/${postId}`);
  return data;
}

export async function createPostApi({ text, imageFile, imageUrl }) {
  if (imageFile) {
    const formData = new FormData();
    formData.append('text', text || '');
    formData.append('image', imageFile);
    const { data } = await apiClient.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  }

  const { data } = await apiClient.post('/posts', {
    text: text || '',
    imageUrl: imageUrl || '',
  });
  return data;
}

export async function updatePostApi(postId, text) {
  const { data } = await apiClient.patch(`/posts/${postId}`, { text });
  return data;
}

export async function deletePostApi(postId) {
  const { data } = await apiClient.delete(`/posts/${postId}`);
  return data;
}

export async function toggleLikeApi(postId) {
  const { data } = await apiClient.post(`/posts/${postId}/like`);
  return data;
}

export async function addCommentApi(postId, text) {
  const { data } = await apiClient.post(`/posts/${postId}/comments`, { text });
  return data;
}

export async function deleteCommentApi(postId, commentId) {
  const { data } = await apiClient.delete(`/posts/${postId}/comments/${commentId}`);
  return data;
}
