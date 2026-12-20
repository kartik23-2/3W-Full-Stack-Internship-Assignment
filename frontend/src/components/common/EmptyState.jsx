import { Box, Button, Typography } from '@mui/material';

/**
 * Clean centered empty state card used for empty feeds, search misses, or auth prompts.
 */
export default function EmptyState({ icon, title, description, actionLabel, onAction }) {
  return (
    <Box
      className="tp-card"
      sx={{
        py: 6,
        px: 3,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1.25,
      }}
    >
      <Box
        sx={{
          width: 60,
          height: 60,
          borderRadius: '50%',
          bgcolor: 'var(--brand-blue-soft)',
          color: 'primary.main',
          display: 'grid',
          placeItems: 'center',
          mb: 0.5,
        }}
      >
        {icon}
      </Box>
      <Typography variant="h6" sx={{ fontSize: '1.05rem', fontWeight: 700 }}>
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 340 }}>
          {description}
        </Typography>
      )}
      {actionLabel && onAction && (
        <Button variant="contained" onClick={onAction} sx={{ mt: 1.25, px: 3 }}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
