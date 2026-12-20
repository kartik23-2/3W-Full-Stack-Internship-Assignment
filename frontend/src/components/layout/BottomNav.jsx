import AddCircleIcon from '@mui/icons-material/AddCircle';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import LoginIcon from '@mui/icons-material/Login';
import PersonIcon from '@mui/icons-material/Person';
import PublicIcon from '@mui/icons-material/Public';
import { Box, ButtonBase, Typography } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Fixed vibrant-blue mobile bottom navigation bar inspired directly
 * by the TaskPlanet reference screenshot.
 */
export default function BottomNav({ activeFilter = 'all', onSelectFilter, onFocusComposer }) {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isOnProfile = location.pathname === '/profile';

  const items = [
    {
      label: 'Social',
      icon: <PublicIcon sx={{ fontSize: 22 }} />,
      active: !isOnProfile && activeFilter !== 'mine',
      onClick: () => {
        if (isOnProfile) navigate('/');
        onSelectFilter?.('all');
      },
    },
    {
      label: 'Create',
      icon: <AddCircleIcon sx={{ fontSize: 23 }} />,
      active: false,
      onClick: () => {
        if (!isAuthenticated) {
          navigate('/login');
          return;
        }
        if (isOnProfile) {
          navigate('/');
          return;
        }
        onFocusComposer?.();
      },
    },
    {
      label: 'My Posts',
      icon: <BookmarkBorderIcon sx={{ fontSize: 22 }} />,
      active: !isOnProfile && activeFilter === 'mine',
      onClick: () => {
        if (!isAuthenticated) {
          navigate('/login');
          return;
        }
        if (isOnProfile) navigate('/');
        onSelectFilter?.('mine');
      },
    },
    {
      label: isAuthenticated ? 'Profile' : 'Sign In',
      icon: isAuthenticated ? <PersonIcon sx={{ fontSize: 22 }} /> : <LoginIcon sx={{ fontSize: 22 }} />,
      active: isOnProfile,
      onClick: () => navigate(isAuthenticated ? '/profile' : '/login'),
    },
  ];

  return (
    <Box
      component="nav"
      aria-label="Mobile Navigation"
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1150,
        height: 'var(--bottom-nav-height)',
        background: 'var(--brand-gradient)',
        display: { xs: 'flex', md: 'none' },
        alignItems: 'center',
        justifyContent: 'space-around',
        px: 1,
        boxShadow: '0 -4px 18px rgba(10, 116, 255, 0.25)',
      }}
    >
      {items.map((item) => (
        <ButtonBase
          key={item.label}
          onClick={item.onClick}
          sx={{
            flex: 1,
            py: 0.75,
            borderRadius: 2.5,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 0.35,
            color: item.active ? '#FFFFFF' : 'rgba(255, 255, 255, 0.78)',
            bgcolor: item.active ? 'rgba(255, 255, 255, 0.16)' : 'transparent',
            transition: 'background-color 0.2s, color 0.2s',
          }}
        >
          {item.icon}
          <Typography
            variant="caption"
            sx={{
              fontSize: '0.68rem',
              fontWeight: item.active ? 700 : 500,
              lineHeight: 1,
            }}
          >
            {item.label}
          </Typography>
        </ButtonBase>
      ))}
    </Box>
  );
}
