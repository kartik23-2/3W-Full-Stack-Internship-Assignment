import { useCallback, useEffect, useRef, useState } from 'react';
import { getApiErrorMessage } from '../api/client';
import {
  addCommentApi,
  createPostApi,
  deleteCommentApi,
  deletePostApi,
  fetchPostsApi,
  fetchStatsApi,
  toggleLikeApi,
  updatePostApi,
} from '../api/postApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PAGE_SIZE = 10;

/**
 * Central hook managing feed state, filtering, search, pagination,
 * live community stats, and instant optimistic like/comment updates.
 */
export function usePosts({ filterTab = 'all', search = '', fixedAuthor = '' } = {}) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPosts: 0,
    totalLikes: 0,
    totalComments: 0,
    topContributors: [],
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    totalPosts: 0,
    totalPages: 1,
    hasNextPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  // Track latest request ID to discard stale responses when switching tabs quickly
  const requestSeqRef = useRef(0);

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchStatsApi();
      setStats(data);
    } catch {
      // Non-blocking decorative stats
    }
  }, []);

  const buildQueryParams = useCallback(
    (pageNumber) => {
      let sort = 'latest';
      let author = fixedAuthor || '';

      if (!fixedAuthor) {
        if (filterTab === 'liked') sort = 'liked';
        else if (filterTab === 'commented') sort = 'commented';
        else if (filterTab === 'mine') author = 'me';
      }

      return { page: pageNumber, limit: PAGE_SIZE, sort, author, search };
    },
    [filterTab, fixedAuthor, search]
  );

  const loadPosts = useCallback(
    async ({ pageNumber = 1, append = false } = {}) => {
      if (filterTab === 'mine' && !fixedAuthor && !isAuthenticated) {
        setPosts([]);
        setPagination({ page: 1, limit: PAGE_SIZE, totalPosts: 0, totalPages: 1, hasNextPage: false });
        setLoading(false);
        setLoadingMore(false);
        setError('');
        return;
      }

      const seq = (requestSeqRef.current += 1);
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const data = await fetchPostsApi(buildQueryParams(pageNumber));
        if (seq !== requestSeqRef.current) return;

        setPosts((prev) => {
          if (!append) return data.posts;
          const seen = new Set(prev.map((p) => p._id));
          const uniqueNext = data.posts.filter((p) => !seen.has(p._id));
          return [...prev, ...uniqueNext];
        });
        setPagination(data.pagination);
      } catch (err) {
        if (seq !== requestSeqRef.current) return;
        const msg = getApiErrorMessage(err, 'Could not load posts.');
        setError(msg);
      } finally {
        if (seq === requestSeqRef.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [buildQueryParams, filterTab, fixedAuthor, isAuthenticated]
  );

  // Refetch from page 1 whenever filter, search, or auth state changes
  useEffect(() => {
    loadPosts({ pageNumber: 1, append: false });
  }, [loadPosts]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const loadMore = useCallback(() => {
    if (loadingMore || loading || !pagination.hasNextPage) return;
    loadPosts({ pageNumber: pagination.page + 1, append: true });
  }, [loadMoreFlag(loadingMore, loading), pagination.hasNextPage, pagination.page, loadPosts]);

  const refresh = useCallback(() => {
    loadPosts({ pageNumber: 1, append: false });
    loadStats();
  }, [loadPosts, loadStats]);

  // Create a new post and prepend immediately to the feed
  const createPost = useCallback(
    async ({ text, imageFile, imageUrl }) => {
      const data = await createPostApi({ text, imageFile, imageUrl });
      const created = data.post;

      setPosts((prev) => [created, ...prev]);
      setPagination((prev) => ({ ...prev, totalPosts: prev.totalPosts + 1 }));
      setStats((prev) => ({ ...prev, totalPosts: prev.totalPosts + 1 }));
      showToast('Post published!', 'success');
      return created;
    },
    [showToast]
  );

  // Edit own post text
  const editPost = useCallback(
    async (postId, text) => {
      const data = await updatePostApi(postId, text);
      setPosts((prev) => prev.map((post) => (post._id === postId ? data.post : post)));
      showToast('Post updated.', 'success');
      return data.post;
    },
    [showToast]
  );

  // Delete own post with instant UI update + rollback on failure
  const removePost = useCallback(
    async (postId) => {
      const previousPosts = posts;
      const target = posts.find((p) => p._id === postId);

      setPosts((prev) => prev.filter((p) => p._id !== postId));
      setPagination((prev) => ({ ...prev, totalPosts: Math.max(0, prev.totalPosts - 1) }));

      try {
        await deletePostApi(postId);
        setStats((prev) => ({
          ...prev,
          totalPosts: Math.max(0, prev.totalPosts - 1),
          totalLikes: Math.max(0, prev.totalLikes - (target?.likesCount || 0)),
          totalComments: Math.max(0, prev.totalComments - (target?.commentsCount || 0)),
        }));
        showToast('Post deleted.', 'info');
      } catch (err) {
        setPosts(previousPosts);
        setPagination((prev) => ({ ...prev, totalPosts: prev.totalPosts + 1 }));
        showToast(getApiErrorMessage(err, 'Failed to delete post.'), 'error');
        throw err;
      }
    },
    [posts, showToast]
  );

  // Optimistic like toggle — reflects instantaneously in UI, reconciles with server, rolls back on error
  const toggleLike = useCallback(
    async (postId) => {
      if (!isAuthenticated || !user) {
        showToast('Please sign in to like posts.', 'info');
        return false;
      }

      const target = posts.find((p) => p._id === postId);
      if (!target) return false;

      const wasLiked = Boolean(target.isLiked);
      const nextLiked = !wasLiked;

      // Apply optimistic update immediately
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          const filteredLikes = (post.likes || []).filter(
            (entry) => String(entry.user) !== String(user._id)
          );
          const nextLikes = nextLiked
            ? [...filteredLikes, { user: user._id, username: user.username, likedAt: new Date().toISOString() }]
            : filteredLikes;

          return {
            ...post,
            isLiked: nextLiked,
            likes: nextLikes,
            likesCount: Math.max(0, nextLikes.length),
          };
        })
      );

      setStats((prev) => ({
        ...prev,
        totalLikes: Math.max(0, prev.totalLikes + (nextLiked ? 1 : -1)),
      }));

      try {
        const result = await toggleLikeApi(postId);
        // Reconcile with authoritative server response
        setPosts((prev) =>
          prev.map((post) =>
            post._id === postId
              ? {
                  ...post,
                  isLiked: result.liked,
                  likes: result.likes,
                  likesCount: result.likesCount,
                }
              : post
          )
        );
        return true;
      } catch (err) {
        // Roll back optimistic state on error
        setPosts((prev) => prev.map((post) => (post._id === postId ? target : post)));
        setStats((prev) => ({
          ...prev,
          totalLikes: Math.max(0, prev.totalLikes + (wasLiked ? 1 : -1)),
        }));
        showToast(getApiErrorMessage(err, 'Could not update like.'), 'error');
        return false;
      }
    },
    [isAuthenticated, posts, showToast, user]
  );

  // Optimistic comment creation — immediately visible in UI with temp ID, replaced on save
  const addComment = useCallback(
    async (postId, text) => {
      if (!isAuthenticated || !user) {
        showToast('Please sign in to comment on posts.', 'info');
        return null;
      }

      const trimmed = text.trim();
      if (!trimmed) return null;

      const tempId = `temp-${Date.now()}`;
      const optimisticComment = {
        _id: tempId,
        user: user._id,
        username: user.username,
        name: user.name || user.username,
        avatarColor: user.avatarColor,
        text: trimmed,
        createdAt: new Date().toISOString(),
        pending: true,
      };

      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? {
                ...post,
                comments: [...(post.comments || []), optimisticComment],
                commentsCount: (post.commentsCount || 0) + 1,
              }
            : post
        )
      );
      setStats((prev) => ({ ...prev, totalComments: prev.totalComments + 1 }));

      try {
        const result = await addCommentApi(postId, trimmed);
        setPosts((prev) =>
          prev.map((post) => {
            if (post._id !== postId) return post;
            return {
              ...post,
              comments: (post.comments || []).map((c) => (c._id === tempId ? result.comment : c)),
              commentsCount: result.commentsCount,
            };
          })
        );
        return result.comment;
      } catch (err) {
        // Roll back optimistic comment
        setPosts((prev) =>
          prev.map((post) => {
            if (post._id !== postId) return post;
            return {
              ...post,
              comments: (post.comments || []).filter((c) => c._id !== tempId),
              commentsCount: Math.max(0, (post.commentsCount || 1) - 1),
            };
          })
        );
        setStats((prev) => ({ ...prev, totalComments: Math.max(0, prev.totalComments - 1) }));
        showToast(getApiErrorMessage(err, 'Could not post comment.'), 'error');
        throw err;
      }
    },
    [isAuthenticated, showToast, user]
  );

  // Optimistic comment deletion
  const removeComment = useCallback(
    async (postId, commentId) => {
      const targetPost = posts.find((p) => p._id === postId);
      if (!targetPost) return;

      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          const nextComments = (post.comments || []).filter((c) => c._id !== commentId);
          return {
            ...post,
            comments: nextComments,
            commentsCount: nextComments.length,
          };
        })
      );

      try {
        const result = await deleteCommentApi(postId, commentId);
        setPosts((prev) =>
          prev.map((post) =>
            post._id === postId ? { ...post, commentsCount: result.commentsCount } : post
          )
        );
        setStats((prev) => ({ ...prev, totalComments: Math.max(0, prev.totalComments - 1) }));
        showToast('Comment removed.', 'info');
      } catch (err) {
        setPosts((prev) => prev.map((post) => (post._id === postId ? targetPost : post)));
        showToast(getApiErrorMessage(err, 'Could not delete comment.'), 'error');
      }
    },
    [posts, showToast]
  );

  return {
    posts,
    stats,
    pagination,
    loading,
    loadingMore,
    error,
    refresh,
    loadMore,
    createPost,
    editPost,
    removePost,
    toggleLike,
    addComment,
    removeComment,
  };
}

function loadMoreFlag(loadingMore, loading) {
  return loadingMore || loading;
}
