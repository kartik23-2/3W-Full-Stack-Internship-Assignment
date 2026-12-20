import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Blue gradient community hero banner inspired directly by TaskPlanet's
 * top Social Rewards card — powered strictly by real live MongoDB counts.
 */
export default function StatsBanner({ stats }) {
  const { isAuthenticated, user } = useAuth();
  const totalPosts = stats?.totalPosts || 0;
  const totalUsers = stats?.totalUsers || 0;
  const totalLikes = stats?.totalLikes || 0;

  return (
    <Box
      sx={{
        borderRadius: '18px',
        background: 'var(--brand-gradient)',
        color: '#FFFFFF',
        p: { xs: 2, sm: 2.5 },
        boxShadow: '0 8px 24px rgba(27, 79, 216, 0.24)',
        mb: 2,
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.75}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #FDE047 0%, #F59E0B 100%)',
              color: '#78350F',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.35)',
            }}
          >
            <AutoAwesomeIcon sx={{ fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.25 }}>
              {isAuthenticated
                ? `Welcome back, ${user?.name || user?.username}!`
                : 'Community Social Feed'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.88)', fontSize: '0.8rem' }}>
              Share moments with text, photos, or both — like & comment instantly
            </Typography>
          </Box>
        </Stack>

        {isAuthenticated ? (
          <Chip
            label={`${totalPosts} ${totalPosts === 1 ? 'Post' : 'Posts'} Live`}
            sx={{
              bgcolor: '#16A34A',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.78rem',
              px: 0.75,
              flexShrink: 0,
            }}
          />
        ) : (
          <Button
            component={Link}
            to="/signup"
            size="small"
            sx={{
              bgcolor: '#16A34A',
              color: '#FFFFFF',
              px: 2.25,
              py: 0.75,
              fontWeight: 700,
              flexShrink: 0,
              '&:hover': { bgcolor: '#15803D' },
            }}
          >
            Create Account
          </Button>
        )}
      </Stack>

      {/* Compact real-time community counters strip */}
      <Stack
        direction="row"
        spacing={1.25}
        sx={{
          mt: 1.75,
          pt: 1.5,
          borderTop: '1px solid rgba(255,255,255,0.2)',
        }}
      >
        {[
          { label: 'Members', value: totalUsers },
          { label: 'Posts', value: totalPosts },
          { label: 'Likes', value: totalLikes },
        ].map((metric) => (
          <Box
            key={metric.label}
            sx={{
              flex: 1,
              bgcolor: 'rgba(255,255,255,0.14)',
              borderRadius: 2.5,
              py: 0.75,
              px: 1.25,
              textAlign: 'center',
            }}
          >
            <Typography variant="subtitle2" fontWeight={800} sx={{ lineHeight: 1.1 }}>
              {metric.value}
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.72rem' }}>
              {metric.label}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}
