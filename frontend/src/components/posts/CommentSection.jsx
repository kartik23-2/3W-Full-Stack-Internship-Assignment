import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputBase,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatRelativeTime } from '../../utils/formatDate';
import UserAvatar from '../common/UserAvatar';

/**
 * Expandable inline comment thread displaying saved usernames, timestamps,
 * delete option for own comments (or post owner), and instant optimistic composer.
 */
export default function CommentSection({
  postId,
  postAuthorId,
  comments = [],
  onAddComment,
  onDeleteComment,
}) {
  const { user, isAuthenticated } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setCommentText('');
    try {
      await onAddComment(postId, trimmed);
    } catch {
      // Restore text if optimistic save failed
      setCommentText(trimmed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        mt: 1.5,
        pt: 1.5,
        borderTop: '1px solid var(--border-subtle)',
      }}
    >
      {/* Add comment box */}
      {isAuthenticated ? (
        <Stack
          component="form"
          onSubmit={handleSubmit}
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: comments.length > 0 ? 1.75 : 0.5 }}
        >
          <UserAvatar
            name={user?.name}
            username={user?.username}
            color={user?.avatarColor}
            size={34}
          />
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              bgcolor: 'var(--bg-muted)',
              borderRadius: 999,
              pl: 1.75,
              pr: 0.5,
              py: 0.35,
              border: '1px solid transparent',
              '&:focus-within': {
                borderColor: 'primary.main',
                bgcolor: 'background.paper',
              },
            }}
          >
            <InputBase
              value={commentText}
              onChange={(e) => setCommentText(e.target.value.slice(0, 500))}
              placeholder="Write a comment..."
              fullWidth
              sx={{ fontSize: '0.88rem' }}
              inputProps={{ 'aria-label': 'Write a comment' }}
            />
            <IconButton
              type="submit"
              color="primary"
              size="small"
              disabled={!commentText.trim() || submitting}
              aria-label="Send comment"
            >
              {submitting ? <CircularProgress size={16} /> : <SendRoundedIcon fontSize="small" />}
            </IconButton>
          </Box>
        </Stack>
      ) : (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{
            px: 1.75,
            py: 1,
            mb: comments.length > 0 ? 1.5 : 0.5,
            borderRadius: 2.5,
            bgcolor: 'var(--bg-muted)',
          }}
        >
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            Sign in to add your comment.
          </Typography>
          <Button component={Link} to="/login" size="small" variant="contained" sx={{ px: 2, py: 0.3 }}>
            Sign In
          </Button>
        </Stack>
      )}

      {/* Existing comments list */}
      {comments.length === 0 ? (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', py: 1, pl: 0.5 }}>
          No comments yet — start the conversation!
        </Typography>
      ) : (
        <Stack spacing={1.25}>
          {comments.map((comment) => {
            const canDelete =
              isAuthenticated &&
              user &&
              (String(comment.user) === String(user._id) ||
                String(postAuthorId) === String(user._id));

            return (
              <Stack
                key={comment._id}
                className="fade-slide-in"
                direction="row"
                spacing={1}
                alignItems="flex-start"
                sx={{ opacity: comment.pending ? 0.68 : 1 }}
              >
                <UserAvatar
                  name={comment.name || comment.username}
                  username={comment.username}
                  color={comment.avatarColor}
                  size={30}
                  sx={{ mt: 0.25 }}
                />
                <Box
                  sx={{
                    flex: 1,
                    bgcolor: 'var(--bg-muted)',
                    borderRadius: '12px',
                    px: 1.5,
                    py: 1,
                    minWidth: 0,
                  }}
                >
                  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                    <Stack direction="row" spacing={0.75} alignItems="baseline" sx={{ minWidth: 0 }}>
                      <Typography variant="caption" fontWeight={700} noWrap>
                        @{comment.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                        {comment.pending ? 'Sending...' : formatRelativeTime(comment.createdAt)}
                      </Typography>
                    </Stack>
                    {canDelete && !comment.pending && (
                      <Tooltip title="Delete comment">
                        <IconButton
                          size="small"
                          onClick={() => onDeleteComment?.(postId, comment._id)}
                          aria-label="Delete comment"
                          sx={{ p: 0.25, color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                        >
                          <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Stack>
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 0.3,
                      fontSize: '0.88rem',
                      lineHeight: 1.45,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {comment.text}
                  </Typography>
                </Box>
              </Stack>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
