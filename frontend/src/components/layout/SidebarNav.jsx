import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import DynamicFeedIcon from '@mui/icons-material/DynamicFeed';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import LoginIcon from '@mui/icons-material/Login';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../common/UserAvatar';

/**
 * Desktop left navigation rail styled with TaskPlanet pills and crisp iconography.
 */
export default function SidebarNav({ activeFilter = 'all', onSelectFilter, onFocusComposer }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isOnProfile = location.pathname === '/profile';

  const navItems = [
    {
      label: 'All Posts',
      icon: <DynamicFeedIcon fontSize="small" />,
      active: !isOnProfile && activeFilter === 'all',
      onClick: () => {
        if (isOnProfile) navigate('/');
        onSelectFilter?.('all');
      },
    },
    {
      label: 'Most Liked',
      icon: <FavoriteBorderIcon fontSize="small" />,
      active: !isOnProfile && activeFilter === 'liked',
      onClick: () => {
        if (isOnProfile) navigate('/');
        onSelectFilter?.('liked');
      },
    },
    {
      label: 'My Profile',
      icon: <PersonOutlineIcon fontSize="small" />,
      active: isOnProfile,
      onClick: () => navigate(isAuthenticated ? '/profile' : '/login'),
    },
  ];

  return (
    <Box
      className="sidebar-nav-col"
      sx={{
        position: 'sticky',
        top: 88,
        alignSelf: 'start',
      }}
    >
      <Box className="tp-card" sx={{ p: 1.5 }}>
        <Stack spacing={0.75}>
          {navItems.map((item) => (
            <Button
              key={item.label}
              onClick={item.onClick}
              startIcon={item.icon}
              fullWidth
              sx={{
                justifyContent: 'flex-start',
                px: 2,
                py: 1.15,
                fontSize: '0.94rem',
                fontWeight: item.active ? 700 : 500,
                color: item.active ? '#fff' : 'text.primary',
                bgcolor: item.active ? 'primary.main' : 'transparent',
                '&:hover': {
                  bgcolor: item.active ? 'primary.dark' : 'var(--bg-muted)',
                },
              }}
            >
              {item.label}
            </Button>
          ))}
        </Stack>

        <Button
          variant="contained"
          fullWidth
          startIcon={isAuthenticated ? <AddCircleOutlineIcon /> : <LoginIcon />}
          onClick={() => {
            if (!isAuthenticated) {
              navigate('/login');
              return;
            }
            if (isOnProfile) {
              navigate('/');
              return;
            }
            onFocusComposer?.();
          }}
          sx={{
            mt: 2,
            py: 1.1,
            background: 'var(--brand-gradient)',
            boxShadow: '0 6px 16px rgba(10, 116, 255, 0.28)',
          }}
        >
          {isAuthenticated ? 'Create Post' : 'Sign In to Post'}
        </Button>
      </Box>

      {isAuthenticated && user && (
        <Box
          className="tp-card"
          onClick={() => navigate('/profile')}
          sx={{
            mt: 2,
            p: 1.5,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            cursor: 'pointer',
            '&:hover': { borderColor: 'primary.main' },
          }}
        >
          <UserAvatar name={user.name} username={user.username} color={user.avatarColor} size={38} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle2" fontWeight={700} noWrap>
              {user.name || user.username}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              @{user.username}
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
}
