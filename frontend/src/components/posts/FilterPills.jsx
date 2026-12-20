import { Button, Stack } from '@mui/material';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Posts' },
  { id: 'mine', label: 'My Posts' },
  { id: 'liked', label: 'Most Liked' },
  { id: 'commented', label: 'Most Commented' },
];

/**
 * Horizontal pill filter strip matching TaskPlanet's Social feed tabs.
 */
export default function FilterPills({ activeFilter, onChange }) {
  return (
    <Stack
      direction="row"
      spacing={1}
      className="no-scrollbar"
      sx={{
        overflowX: 'auto',
        py: 0.5,
        mb: 2,
      }}
    >
      {FILTER_OPTIONS.map((option) => {
        const isActive = activeFilter === option.id;
        return (
          <Button
            key={option.id}
            onClick={() => onChange(option.id)}
            variant={isActive ? 'contained' : 'outlined'}
            size="small"
            sx={{
              px: 2.25,
              py: 0.75,
              flexShrink: 0,
              fontSize: '0.85rem',
              fontWeight: isActive ? 700 : 600,
              borderColor: isActive ? 'primary.main' : 'var(--border-subtle)',
              bgcolor: isActive ? 'primary.main' : 'background.paper',
              color: isActive ? '#FFFFFF' : 'text.secondary',
              '&:hover': {
                bgcolor: isActive ? 'primary.dark' : 'var(--bg-muted)',
                borderColor: isActive ? 'primary.dark' : 'primary.main',
              },
            }}
          >
            {option.label}
          </Button>
        );
      })}
    </Stack>
  );
}
