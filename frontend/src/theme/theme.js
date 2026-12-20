import { createTheme } from '@mui/material/styles';

/**
 * Create a clean TaskPlanet-inspired MUI theme for either light or dark mode.
 */
export function buildAppTheme(mode = 'light') {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? '#3B82F6' : '#0A74FF',
        dark: isDark ? '#2563EB' : '#005AD6',
        light: '#60A5FA',
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: '#16A34A',
        contrastText: '#FFFFFF',
      },
      error: {
        main: '#EF4444',
      },
      warning: {
        main: '#F59E0B',
      },
      background: {
        default: isDark ? '#0B1120' : '#F3F6FA',
        paper: isDark ? '#111827' : '#FFFFFF',
      },
      text: {
        primary: isDark ? '#F1F5F9' : '#0F172A',
        secondary: isDark ? '#94A3B8' : '#64748B',
      },
      divider: isDark ? '#1F2937' : '#E5E9F0',
    },
    shape: {
      borderRadius: 14,
    },
    typography: {
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      h5: {
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        fontWeight: 800,
      },
      h6: {
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        fontWeight: 700,
      },
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 9999,
            boxShadow: 'none',
            '&:hover': {
              boxShadow: 'none',
            },
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 18,
          },
        },
      },
      MuiTextField: {
        defaultProps: {
          size: 'medium',
        },
      },
    },
  });
}
