import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import PostAddIcon from '@mui/icons-material/PostAdd';
import { Box, Button, Chip, CircularProgress, Stack, Typography } from '@mui/material';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import PostSkeleton from '../components/common/PostSkeleton';
import UserAvatar from '../components/common/UserAvatar';
import AppLayout from '../components/layout/AppLayout';
import PostCard from '../components/posts/PostCard';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../hooks/usePosts';

/**
 * Authenticated user profile page displaying account details,
 * personal engagement totals, and all posts authored by the user.
 */
export default function ProfilePage() {
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  const {
    posts,
    stats,
    pagination,
    loading,
    loadingMore,
    loadMore,
    editPost,
    removePost,
    toggleLike,
    addComment,
    removeComment,
  } = usePosts({
    filterTab: 'mine',
    fixedAuthor: user?.username || '',
  });

  if (authLoading || !user) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  const totalLikesOnLoaded = posts.reduce((acc, p) => acc + (p.likesCount || 0), 0);
  const totalCommentsOnLoaded = posts.reduce((acc, p) => acc + (p.commentsCount || 0), 0);
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Recent';

  return (
    <AppLayout stats={stats} showSearch={false}>
      {/* Profile Hero Card */}
      <Box className="tp-card" sx={{ overflow: 'hidden', mb: 2.5 }}>
        <Box sx={{ height: 92, background: 'var(--brand-gradient)' }} />

        <Box sx={{ px: { xs: 2, sm: 3 }, pb: 2.5 }}>
          <Stack
            direction="row"
            alignItems="flex-end"
            justifyContent="space-between"
            sx={{ mt: -4.5, mb: 1.5 }}
          >
            <Box
              sx={{
                p: 0.5,
                borderRadius: '50%',
                bgcolor: 'background.paper',
                display: 'inline-flex',
              }}
            >
              <UserAvatar
                name={user.name}
                username={user.username}
                color={user.avatarColor}
                size={76}
              />
            </Box>

            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<LogoutIcon fontSize="small" />}
              onClick={() => {
                logout();
                navigate('/login');
              }}
              sx={{ px: 2 }}
            >
              Sign Out
            </Button>
          </Stack>

          <Typography variant="h5" sx={{ fontSize: '1.35rem' }}>
            {user.name || user.username}
          </Typography>
          <Typography variant="body2" color="text.secondary" fontWeight={600}>
            @{user.username}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
            <CalendarTodayOutlinedIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
            <Typography variant="caption" color="text.secondary">
              Joined {memberSince} · {user.email}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1.25} flexWrap="wrap" sx={{ mt: 2 }}>
            <Chip label={`${pagination.totalPosts} Posts`} color="primary" sx={{ fontWeight: 700 }} />
            <Chip label={`${totalLikesOnLoaded} Likes`} variant="outlined" sx={{ fontWeight: 600 }} />
            <Chip label={`${totalCommentsOnLoaded} Comments`} variant="outlined" sx={{ fontWeight: 600 }} />
          </Stack>
        </Box>
      </Box>

      {/* Section Title */}
      <Typography variant="h6" sx={{ mb: 1.5, px: 0.5 }}>
        Your Posts
      </Typography>

      {loading ? (
        <Stack spacing={2}>
          <PostSkeleton />
          <PostSkeleton />
        </Stack>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={<PostAddIcon sx={{ fontSize: 28 }} />}
          title="No posts published yet"
          description="Share your first text update or photo with the community from the Social feed."
          actionLabel="Go to Social Feed"
          onAction={() => navigate('/')}
        />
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

          {pagination.hasNextPage && (
            <Box sx={{ textAlign: 'center', pt: 1 }}>
              <Button variant="outlined" onClick={loadMore} disabled={loadingMore} sx={{ px: 3.5 }}>
                {loadingMore ? 'Loading...' : 'Load More Posts'}
              </Button>
            </Box>
          )}
        </Stack>
      )}
    </AppLayout>
  );
}
