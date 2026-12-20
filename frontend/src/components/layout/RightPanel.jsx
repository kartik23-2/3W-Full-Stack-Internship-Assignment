import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import PostAddIcon from '@mui/icons-material/PostAdd';
import { Box, Chip, Divider, Stack, Typography } from '@mui/material';
import UserAvatar from '../common/UserAvatar';

/**
 * Desktop right column displaying live community stats & top contributors
 * computed purely via MongoDB aggregation on the `users` and `posts` collections.
 */
export default function RightPanel({ stats }) {
  const {
    totalUsers = 0,
    totalPosts = 0,
    totalLikes = 0,
    totalComments = 0,
    topContributors = [],
  } = stats || {};

  const metricRows = [
    { label: 'Members', value: totalUsers, icon: <GroupOutlinedIcon fontSize="small" color="primary" /> },
    { label: 'Posts Shared', value: totalPosts, icon: <PostAddIcon fontSize="small" color="primary" /> },
    { label: 'Total Likes', value: totalLikes, icon: <FavoriteBorderIcon fontSize="small" sx={{ color: '#EF4444' }} /> },
    { label: 'Comments', value: totalComments, icon: <ChatBubbleOutlineIcon fontSize="small" color="secondary" /> },
  ];

  return (
    <Box
      className="right-panel-col"
      sx={{
        position: 'sticky',
        top: 88,
        alignSelf: 'start',
      }}
    >
      {/* Live Community Stats Card */}
      <Box className="tp-card" sx={{ p: 2 }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 1.5 }}>
          Community Pulse
        </Typography>
        <Stack spacing={1.25}>
          {metricRows.map((item) => (
            <Stack
              key={item.label}
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                px: 1.5,
                py: 1,
                borderRadius: 3,
                bgcolor: 'var(--bg-muted)',
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                {item.icon}
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                  {item.label}
                </Typography>
              </Stack>
              <Typography variant="subtitle2" fontWeight={800}>
                {item.value}
              </Typography>
            </Stack>
          ))}
        </Stack>
      </Box>

      {/* Top Contributors Card */}
      {topContributors.length > 0 && (
        <Box className="tp-card" sx={{ mt: 2, p: 2 }}>
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.5 }}>
            <EmojiEventsOutlinedIcon sx={{ color: '#F59E0B', fontSize: 20 }} />
            <Typography variant="subtitle1" fontWeight={700}>
              Top Contributors
            </Typography>
          </Stack>
          <Stack divider={<Divider flexItem />} spacing={1.25}>
            {topContributors.map((creator, idx) => (
              <Stack
                key={creator._id || creator.username}
                direction="row"
                alignItems="center"
                spacing={1.25}
              >
                <Typography
                  variant="caption"
                  fontWeight={800}
                  sx={{ width: 16, color: idx === 0 ? '#F59E0B' : 'text.secondary' }}
                >
                  {idx + 1}
                </Typography>
                <UserAvatar
                  name={creator.name}
                  username={creator.username}
                  color={creator.avatarColor}
                  size={34}
                />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} noWrap>
                    {creator.name || creator.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    @{creator.username}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={`${creator.postsCount} ${creator.postsCount === 1 ? 'post' : 'posts'}`}
                  sx={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    bgcolor: 'var(--brand-blue-soft)',
                    color: 'primary.main',
                  }}
                />
              </Stack>
            ))}
          </Stack>
        </Box>
      )}

      {/* Subtle footer credit */}
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', textAlign: 'center', mt: 2, px: 1 }}
      >
        3W Mini Social Post App · Built with React, MUI, Express & MongoDB
      </Typography>
    </Box>
  );
}
