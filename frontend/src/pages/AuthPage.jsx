import PublicIcon from '@mui/icons-material/Public';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import TopBar from '../components/layout/TopBar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

/**
 * Clean TaskPlanet-styled Sign In / Sign Up page.
 */
export default function AuthPage({ initialMode = 'login' }) {
  const { isAuthenticated, login, signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleModeChange = (_event, nextMode) => {
    setMode(nextMode);
    setError('');
    navigate(nextMode === 'signup' ? '/signup' : '/login', { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (mode === 'signup') {
      const cleanUsername = username.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,24}$/.test(cleanUsername)) {
        setError('Username must be 3-24 characters (lowercase letters, numbers, underscores).');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signup({
          name: name.trim(),
          username: username.trim().toLowerCase(),
          email: email.trim().toLowerCase(),
          password,
        });
        showToast('Welcome aboard! Account created.', 'success');
      } else {
        await login({
          email: email.trim().toLowerCase(),
          password,
        });
        showToast('Signed in successfully!', 'success');
      }
      navigate('/', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Authentication failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex', flexDirection: 'column' }}>
      <TopBar showSearch={false} />

      <Box
        sx={{
          flex: 1,
          display: 'grid',
          placeItems: 'center',
          px: 2,
          py: 4,
        }}
      >
        <Box className="tp-card fade-slide-in" sx={{ width: '100%', maxWidth: 440, overflow: 'hidden' }}>
          {/* Vibrant TaskPlanet gradient header */}
          <Box
            sx={{
              background: 'var(--brand-gradient)',
              color: '#FFFFFF',
              px: 3,
              py: 3,
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '14px',
                bgcolor: 'rgba(255,255,255,0.2)',
                display: 'grid',
                placeItems: 'center',
                mx: 'auto',
                mb: 1.25,
              }}
            >
              <PublicIcon sx={{ fontSize: 26 }} />
            </Box>
            <Typography variant="h5" sx={{ fontSize: '1.35rem' }}>
              {mode === 'signup' ? 'Join the Community' : 'Welcome Back'}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
              {mode === 'signup'
                ? 'Create your account to post text, images, like & comment.'
                : 'Sign in to continue sharing and engaging on the Social feed.'}
            </Typography>
          </Box>

          {/* Switcher Tabs */}
          <Tabs
            value={mode}
            onChange={handleModeChange}
            variant="fullWidth"
            sx={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <Tab value="login" label="Sign In" sx={{ fontWeight: 700, py: 1.5 }} />
            <Tab value="signup" label="Create Account" sx={{ fontWeight: 700, py: 1.5 }} />
          </Tabs>

          {/* Auth Form */}
          <Box component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2.5 }}>
                {error}
              </Alert>
            )}

            <Stack spacing={2}>
              {mode === 'signup' && (
                <>
                  <TextField
                    label="Display Name (optional)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kartik Sharma"
                    fullWidth
                    autoComplete="name"
                  />
                  <TextField
                    label="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                    placeholder="e.g. kartik_dev"
                    required
                    fullWidth
                    helperText="Saved on your posts, likes, and comments"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography color="text.secondary" fontWeight={700}>
                            @
                          </Typography>
                        </InputAdornment>
                      ),
                    }}
                  />
                </>
              )}

              <TextField
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                fullWidth
                autoComplete="email"
              />

              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter your password'}
                required
                fullWidth
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={submitting}
                sx={{
                  py: 1.25,
                  mt: 0.5,
                  fontSize: '0.96rem',
                  background: 'var(--brand-gradient)',
                  boxShadow: '0 6px 16px rgba(10, 116, 255, 0.28)',
                }}
              >
                {submitting ? (
                  <CircularProgress size={22} color="inherit" />
                ) : mode === 'signup' ? (
                  'Create Account'
                ) : (
                  'Sign In'
                )}
              </Button>
            </Stack>

            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 2.5 }}>
              Just browsing?{' '}
              <Box component={Link} to="/" sx={{ color: 'primary.main', fontWeight: 700 }}>
                Explore the public feed
              </Box>
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
