import CloseIcon from '@mui/icons-material/Close';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import PublicIcon from '@mui/icons-material/Public';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Button,
  Divider,
  IconButton,
  InputBase,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';
import UserAvatar from '../common/UserAvatar';

/**
 * Sticky TaskPlanet-inspired top header with bold "Social" title,
 * pill search bar + blue search icon button, light/dark toggle, and user menu.
 */
export default function TopBar({ searchValue = '', onSearchChange, showSearch = true }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const [menuAnchor, setMenuAnchor] = useState(null);

  const handleLogout = () => {
    setMenuAnchor(null);
    logout();
    navigate('/login');
  };

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        bgcolor: 'background.paper',
        borderBottom: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <Box
        sx={{
          maxWidth: 1220,
          mx: 'auto',
          px: { xs: 1.5, md: 2.5 },
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: { xs: 1, sm: 2 },
        }}
      >
        {/* Left: Brand & "Social" title */}
        <Stack
          component={Link}
          to="/"
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ flexShrink: 0 }}
        >
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: '10px',
              background: 'var(--brand-gradient)',
              display: { xs: 'grid', sm: 'grid' },
              placeItems: 'center',
              color: '#fff',
              boxShadow: '0 4px 12px rgba(10, 116, 255, 0.25)',
            }}
          >
            <PublicIcon sx={{ fontSize: 20 }} />
          </Box>
          <Typography
            variant="h5"
            sx={{
              fontSize: { xs: '1.2rem', sm: '1.4rem' },
              letterSpacing: '-0.02em',
              color: 'text.primary',
            }}
          >
            Social
          </Typography>
        </Stack>

        {/* Center: Search bar + bright blue icon button (hidden on narrow auth pages) */}
        {showSearch && (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{
              flex: 1,
              maxWidth: 460,
              display: { xs: 'none', sm: 'flex' },
            }}
          >
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'var(--bg-muted)',
                borderRadius: 999,
                px: 2,
                py: 0.65,
                border: '1px solid transparent',
                transition: 'border-color 0.2s',
                '&:focus-within': {
                  borderColor: 'primary.main',
                  bgcolor: 'background.paper',
                },
              }}
            >
              <InputBase
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search posts, users..."
                fullWidth
                sx={{ fontSize: '0.92rem' }}
                inputProps={{ 'aria-label': 'Search posts and users' }}
              />
              {searchValue && (
                <IconButton
                  size="small"
                  onClick={() => onSearchChange?.('')}
                  aria-label="Clear search"
                  sx={{ p: 0.35 }}
                >
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              )}
            </Box>
            <IconButton
              aria-label="Search"
              sx={{
                bgcolor: 'primary.main',
                color: '#fff',
                borderRadius: '12px',
                width: 40,
                height: 40,
                flexShrink: 0,
                '&:hover': { bgcolor: 'primary.dark' },
              }}
            >
              <SearchIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Stack>
        )}

        {/* Right: Theme toggle & Auth / Avatar menu */}
        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
          <Tooltip title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
            <IconButton
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              sx={{
                color: isDark ? '#FBBF24' : 'primary.main',
                bgcolor: 'var(--bg-muted)',
                width: 38,
                height: 38,
                '&:hover': { bgcolor: 'var(--brand-blue-soft)' },
              }}
            >
              {isDark ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          {isAuthenticated ? (
            <>
              <Tooltip title={`@${user.username}`}>
                <IconButton
                  onClick={(e) => setMenuAnchor(e.currentTarget)}
                  sx={{ p: 0.25, border: '2px solid', borderColor: 'primary.main' }}
                  aria-label="Open account menu"
                >
                  <UserAvatar
                    name={user.name}
                    username={user.username}
                    color={user.avatarColor}
                    size={34}
                  />
                </IconButton>
              </Tooltip>

              <Menu
                anchorEl={menuAnchor}
                open={Boolean(menuAnchor)}
                onClose={() => setMenuAnchor(null)}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                PaperProps={{
                  sx: {
                    mt: 1,
                    minWidth: 210,
                    borderRadius: 3,
                    border: '1px solid var(--border-subtle)',
                    boxShadow: 'var(--shadow-card-hover)',
                  },
                }}
              >
                <Box sx={{ px: 2, py: 1.25 }}>
                  <Typography variant="subtitle2" fontWeight={700} noWrap>
                    {user.name || user.username}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    @{user.username}
                  </Typography>
                </Box>
                <Divider />
                <MenuItem
                  onClick={() => {
                    setMenuAnchor(null);
                    navigate('/profile');
                  }}
                >
                  <ListItemIcon>
                    <PersonOutlineIcon fontSize="small" />
                  </ListItemIcon>
                  My Profile
                </MenuItem>
                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" color="error" />
                  </ListItemIcon>
                  Sign Out
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Stack direction="row" spacing={1}>
              <Button
                component={Link}
                to="/login"
                variant="outlined"
                size="small"
                startIcon={<LoginIcon sx={{ fontSize: 16 }} />}
                sx={{ px: 1.75, py: 0.65, display: { xs: 'none', sm: 'inline-flex' } }}
              >
                Sign In
              </Button>
              <Button
                component={Link}
                to="/signup"
                variant="contained"
                size="small"
                sx={{ px: { xs: 1.75, sm: 2.25 }, py: 0.65 }}
              >
                Join Free
              </Button>
            </Stack>
          )}
        </Stack>
      </Box>

      {/* Mobile inline search bar */}
      {showSearch && (
        <Box sx={{ px: 1.5, pb: 1.25, display: { xs: 'block', sm: 'none' } }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'var(--bg-muted)',
                borderRadius: 999,
                px: 1.75,
                py: 0.5,
              }}
            >
              <InputBase
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search posts, users..."
                fullWidth
                sx={{ fontSize: '0.88rem' }}
                inputProps={{ 'aria-label': 'Search posts and users' }}
              />
              {searchValue && (
                <IconButton size="small" onClick={() => onSearchChange?.('')} sx={{ p: 0.25 }}>
                  <CloseIcon sx={{ fontSize: 16 }} />
                </IconButton>
              )}
            </Box>
            <IconButton
              aria-label="Search"
              sx={{
                bgcolor: 'primary.main',
                color: '#fff',
                borderRadius: '11px',
                width: 36,
                height: 36,
              }}
            >
              <SearchIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Stack>
        </Box>
      )}
    </Box>
  );
}
