import CloseIcon from '@mui/icons-material/Close';
import FavoriteIcon from '@mui/icons-material/Favorite';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import { formatRelativeTime } from '../../utils/formatDate';
import UserAvatar from '../common/UserAvatar';

/**
 * Modal displaying the saved usernames of everyone who liked a post.
 */
export default function LikesModal({ open, onClose, likes = [] }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1.25,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <FavoriteIcon sx={{ color: '#EF4444', fontSize: 20 }} />
          <Typography variant="subtitle1" fontWeight={700}>
            Liked by ({likes.length})
          </Typography>
        </Stack>
        <IconButton size="small" onClick={onClose} aria-label="Close likes list">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ py: 1.5, maxHeight: 360 }}>
        {likes.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
            Be the first to like this post!
          </Typography>
        ) : (
          <Stack spacing={1.25}>
            {likes.map((entry, idx) => (
              <Stack
                key={`${entry.user || entry.username}-${idx}`}
                direction="row"
                alignItems="center"
                spacing={1.25}
                sx={{
                  px: 1,
                  py: 0.75,
                  borderRadius: 2.5,
                  '&:hover': { bgcolor: 'var(--bg-muted)' },
                }}
              >
                <UserAvatar username={entry.username} name={entry.username} size={36} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} noWrap>
                    @{entry.username}
                  </Typography>
                  {entry.likedAt && (
                    <Typography variant="caption" color="text.secondary">
                      {formatRelativeTime(entry.likedAt)}
                    </Typography>
                  )}
                </Box>
              </Stack>
            ))}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
}
