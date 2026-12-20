import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import PostSkeleton from '../components/common/PostSkeleton';
import AppLayout from '../components/layout/AppLayout';
import CreatePostCard from '../components/posts/CreatePostCard';
import FilterPills from '../components/posts/FilterPills';
import PostCard from '../components/posts/PostCard';
import StatsBanner from '../components/posts/StatsBanner';
import { useAuth } from '../context/AuthContext';
import { useDebounce } from '../hooks/useDebounce';
import { usePosts } from '../hooks/usePosts';

/**
 * Primary public Social Feed page inspired by TaskPlanet's Social tab.
 * Features live stats banner, Create Post composer, filter pills, debounced search,
 * instant optimistic likes/comments, and efficient server-side pagination.
 */
export default function FeedPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const composerRef = useRef(null);
  const sentinelRef = useRef(null);

  const [filterTab, setFilterTab] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput.trim(), 350);

  const {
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
  } = usePosts({ filterTab, search: debouncedSearch });

  // Automatic infinite scroll when sentinel enters viewport
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !pagination.hasNextPage || loading || loadingMore) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: '240px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, loading, loadingMore, pagination.hasNextPage]);

  const handleFocusComposer = () => {
    composerRef.current?.focusInput();
  };

  return (
    <AppLayout
      stats={stats}
      searchValue={searchInput}
      onSearchChange={setSearchInput}
      activeFilter={filterTab}
      onSelectFilter={setFilterTab}
      onFocusComposer={handleFocusComposer}
    >
      <StatsBanner stats={stats} />

      <CreatePostCard ref={composerRef} onCreatePost={createPost} />

      <FilterPills activeFilter={filterTab} onChange={setFilterTab} />

      {/* Active search indicator */}
      {debouncedSearch && (
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5, px: 0.5 }}>
          <Typography variant="body2" color="text.secondary">
            Showing results for <strong>&ldquo;{debouncedSearch}&rdquo;</strong> ({pagination.totalPosts})
          </Typography>
          <Button size="small" onClick={() => setSearchInput('')}>
            Clear
          </Button>
        </Stack>
      )}

      {/* Error state */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2, borderRadius: 3 }}
          action={
            <Button color="inherit" size="small" startIcon={<RefreshIcon />} onClick={refresh}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Feed Content */}
      {loading ? (
        <Stack spacing={2}>
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </Stack>
      ) : filterTab === 'mine' && !isAuthenticated ? (
        <EmptyState
          icon={<LockOutlinedIcon sx={{ fontSize: 28 }} />}
          title="Sign in to view your posts"
          description="Create an account or log in to publish updates and manage all your shared posts in one place."
          actionLabel="Sign In"
          onAction={() => navigate('/login')}
        />
      ) : posts.length === 0 ? (
        debouncedSearch ? (
          <EmptyState
            icon={<SearchOffIcon sx={{ fontSize: 28 }} />}
            title="No matching posts found"
            description="Try a different keyword or username, or clear the search to browse the full feed."
            actionLabel="Clear Search"
            onAction={() => setSearchInput('')}
          />
        ) : (
          <EmptyState
            icon={<DynamicFeedIcon sx={{ fontSize: 28 }} />}
            title={filterTab === 'mine' ? 'You have not posted yet' : 'No posts yet'}
            description={
              isAuthenticated
                ? 'Be the first to share a thought, photo, or both with the community!'
                : 'Sign up in seconds to start sharing text and image posts.'
            }
            actionLabel={isAuthenticated ? 'Create First Post' : 'Create Account'}
            onAction={() => (isAuthenticated ? handleFocusComposer() : navigate('/signup'))}
          />
        )
      ) : (
        <Stack spacing={2}>
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onToggleLike={toggleLike}
              onAddComment={addComment}
              onDeleteComment={removeComment}
              onEditPost={editPost}
              onDeletePost={removePost}
            />
          ))}

          {/* Pagination sentinel + manual Load More fallback */}
          <Box ref={sentinelRef} sx={{ pt: 1, pb: 2, textAlign: 'center' }}>
            {loadingMore ? (
              <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" sx={{ py: 1.5 }}>
                <CircularProgress size={20} />
                <Typography variant="body2" color="text.secondary">
                  Loading more posts...
                </Typography>
              </Stack>
            ) : pagination.hasNextPage ? (
              <Button variant="outlined" onClick={loadMore} sx={{ px: 3.5, py: 0.9 }}>
                Load More Posts ({pagination.totalPosts - posts.length} remaining)
              </Button>
            ) : (
              <Typography variant="caption" color="text.secondary">
                You&apos;re all caught up · {pagination.totalPosts}{' '}
                {pagination.totalPosts === 1 ? 'post' : 'posts'} shown
              </Typography>
            )}
          </Box>
        </Stack>
      )}
    </AppLayout>
  );
}
