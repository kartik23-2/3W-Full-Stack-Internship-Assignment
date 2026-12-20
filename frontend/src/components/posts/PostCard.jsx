import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import {
  Box,
  Button,
  ButtonBase,
  Collapse,
  Dialog,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { getApiErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatPostTimestamp } from '../../utils/formatDate';
import ConfirmDialog from '../common/ConfirmDialog';
import UserAvatar from '../common/UserAvatar';
import CommentSection from './CommentSection';
import LikesModal from './LikesModal';

/**
 * Post card inspired directly by TaskPlanet's Social feed design:
 * - Avatar, display name, @username, formatted timestamp, overflow menu
 * - Clean text & optional responsive image (click to open lightbox)
 * - Engagement row: instant like toggle, clickable likes list, inline comments, share
 */
export default function PostCard({
  post,
  onToggleLike,
  onAddComment,
  onDeleteComment,
  onEditPost,
  onDeletePost,
  defaultCommentsOpen = false,
}) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const isOwner = isAuthenticated && user && String(post.author) === String(user._id);

  const [menuAnchor, setMenuAnchor] = useState(null);
  const [commentsOpen, setCommentsOpen] = useState(defaultCommentsOpen);
  const [likesOpen, setLikesOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(post.text || '');
  const [savingEdit, setSavingEdit] = useState(false);
  const [heartPop, setHeartPop] = useState(false);

  const handleLikeClick = async () => {
    setHeartPop(true);
    setTimeout(() => setHeartPop(false), 350);
    await onToggleLike(post._id);
  };

  const handleShare = async () => {
    setMenuAnchor(null);
    const shareUrl = `${window.location.origin}/?post=${post._id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Post link copied to clipboard!', 'success');
    } catch {
      showToast('Share link ready in your address bar.', 'info');
    }
  };

  const handleSaveEdit = async () => {
    const trimmed = editText.trim();
    if (!trimmed && !post.imageUrl) {
      showToast('Post cannot be empty. Keep text or an image.', 'error');
      return;
    }

    setSavingEdit(true);
    try {
      await onEditPost(post._id, trimmed);
      setEditing(false);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not update post.'), 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    setConfirmDeleteOpen(false);
    await onDeletePost(post._id);
  };

  const likesPreviewNames = (post.likes || [])
    .slice(0, 3)
    .map((entry) => `@${entry.username}`)
    .join(', ');

  return (
    <Box component="article" className="tp-card tp-card-hover fade-slide-in" sx={{ p: { xs: 2, sm: 2.25 } }}>
      {/* Header row */}
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <UserAvatar
          name={post.authorName}
          username={post.authorUsername}
          color={post.authorAvatarColor}
          size={44}
        />

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.25 }} noWrap>
            {post.authorName || post.authorUsername}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.84rem', lineHeight: 1.3 }} noWrap>
            @{post.authorUsername}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', display: 'block', mt: 0.2 }}
          >
            {formatPostTimestamp(post.createdAt)}
          </Typography>
        </Box>

        <IconButton
          size="small"
          onClick={(e) => setMenuAnchor(e.currentTarget)}
          aria-label="Post options"
        >
          <MoreVertIcon fontSize="small" />
        </IconButton>

        <Menu
          anchorEl={menuAnchor}
          open={Boolean(menuAnchor)}
          onClose={() => setMenuAnchor(null)}
          PaperProps={{ sx: { borderRadius: 3, minWidth: 165 } }}
        >
          <MenuItem onClick={handleShare}>
            <ListItemIcon>
              <ContentCopyIcon fontSize="small" />
            </ListItemIcon>
            Copy link
          </MenuItem>
          {isOwner && (
            <MenuItem
              onClick={() => {
                setMenuAnchor(null);
                setEditText(post.text || '');
                setEditing(true);
              }}
            >
              <ListItemIcon>
                <EditOutlinedIcon fontSize="small" />
              </ListItemIcon>
              Edit text
            </MenuItem>
          )}
          {isOwner && (
            <MenuItem
              onClick={() => {
                setMenuAnchor(null);
                setConfirmDeleteOpen(true);
              }}
              sx={{ color: 'error.main' }}
            >
              <ListItemIcon>
                <DeleteOutlineIcon fontSize="small" color="error" />
              </ListItemIcon>
              Delete post
            </MenuItem>
          )}
        </Menu>
      </Stack>

      {/* Post content (text or inline edit form) */}
      {editing ? (
        <Box sx={{ mt: 1.5 }}>
          <TextField
            value={editText}
            onChange={(e) => setEditText(e.target.value.slice(0, 1000))}
            multiline
            minRows={2}
            fullWidth
            autoFocus
            placeholder="Update your post text..."
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 1 }}>
            <Button size="small" color="inherit" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button size="small" variant="contained" onClick={handleSaveEdit} disabled={savingEdit}>
              {savingEdit ? 'Saving...' : 'Save'}
            </Button>
          </Stack>
        </Box>
      ) : (
        post.text && (
          <Typography
            variant="body1"
            sx={{
              mt: 1.5,
              fontSize: '0.96rem',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {post.text}
          </Typography>
        )
      )}

      {/* Optional post image */}
      {post.imageUrl && (
        <Box
          onClick={() => setLightboxOpen(true)}
          sx={{
            mt: 1.5,
            borderRadius: '14px',
            overflow: 'hidden',
            border: '1px solid var(--border-subtle)',
            bgcolor: 'var(--bg-muted)',
            cursor: 'zoom-in',
          }}
        >
          <Box
            component="img"
            src={post.imageUrl}
            alt={`Post by @${post.authorUsername}`}
            loading="lazy"
            sx={{
              display: 'block',
              width: '100%',
              maxHeight: 460,
              objectFit: 'cover',
              transition: 'transform 0.25s ease',
              '&:hover': { transform: 'scale(1.01)' },
            }}
          />
        </Box>
      )}

      {/* Liked-by summary strip showing saved usernames */}
      {post.likesCount > 0 && (
        <ButtonBase
          onClick={() => setLikesOpen(true)}
          sx={{
            mt: 1.5,
            px: 1.25,
            py: 0.55,
            borderRadius: 2,
            bgcolor: 'var(--bg-muted)',
            width: '100%',
            justifyContent: 'flex-start',
            textAlign: 'left',
            '&:hover': { bgcolor: 'var(--brand-blue-soft)' },
          }}
        >
          <Typography variant="caption" color="text.secondary" noWrap>
            Liked by <strong>{likesPreviewNames}</strong>
            {post.likesCount > 3 ? ` and ${post.likesCount - 3} more` : ''}
          </Typography>
        </ButtonBase>
      )}

      <Divider sx={{ mt: 1.5, mb: 0.75 }} />

      {/* Engagement action bar matching TaskPlanet layout */}
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Tooltip title={post.isLiked ? 'Unlike' : 'Like'}>
            <IconButton
              onClick={handleLikeClick}
              aria-label={post.isLiked ? 'Unlike post' : 'Like post'}
              className={heartPop ? 'like-pop' : ''}
              sx={{
                color: post.isLiked ? '#EF4444' : 'text.secondary',
                '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.08)' },
              }}
            >
              {post.isLiked ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          <ButtonBase
            onClick={() => setLikesOpen(true)}
            sx={{ px: 0.5, py: 0.25, borderRadius: 1.5 }}
          >
            <Typography
              variant="body2"
              fontWeight={700}
              sx={{ color: post.isLiked ? '#EF4444' : 'text.secondary' }}
            >
              {post.likesCount || 0}
            </Typography>
          </ButtonBase>
        </Stack>

        <Button
          onClick={() => setCommentsOpen((prev) => !prev)}
          startIcon={<ChatBubbleOutlineIcon fontSize="small" />}
          sx={{
            color: commentsOpen ? 'primary.main' : 'text.secondary',
            px: 1.75,
            fontWeight: 700,
            '&:hover': { bgcolor: 'var(--brand-blue-soft)', color: 'primary.main' },
          }}
        >
          {post.commentsCount || 0}
        </Button>

        <Tooltip title="Copy share link">
          <IconButton
            onClick={handleShare}
            aria-label="Share post"
            sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
          >
            <ShareOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>

      {/* Expandable comments section */}
      <Collapse in={commentsOpen} timeout="auto" unmountOnExit>
        <CommentSection
          postId={post._id}
          postAuthorId={post.author}
          comments={post.comments || []}
          onAddComment={onAddComment}
          onDeleteComment={onDeleteComment}
        />
      </Collapse>

      {/* Saved usernames who liked this post */}
      <LikesModal open={likesOpen} onClose={() => setLikesOpen(false)} likes={post.likes || []} />

      {/* Full-size image lightbox */}
      {post.imageUrl && (
        <Dialog
          open={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          maxWidth="md"
          PaperProps={{
            sx: {
              bgcolor: 'transparent',
              boxShadow: 'none',
              position: 'relative',
              overflow: 'visible',
            },
          }}
        >
          <IconButton
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image preview"
            sx={{
              position: 'fixed',
              top: 16,
              right: 16,
              bgcolor: 'rgba(15, 23, 42, 0.78)',
              color: '#fff',
              '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.95)' },
            }}
          >
            <CloseIcon />
          </IconButton>
          <Box
            component="img"
            src={post.imageUrl}
            alt={`Full preview by @${post.authorUsername}`}
            sx={{
              maxWidth: '90vw',
              maxHeight: '85vh',
              borderRadius: 3,
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </Dialog>
      )}

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete this post?"
        description="This action permanently removes the post along with its likes and comments."
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmDeleteOpen(false)}
      />
    </Box>
  );
}
