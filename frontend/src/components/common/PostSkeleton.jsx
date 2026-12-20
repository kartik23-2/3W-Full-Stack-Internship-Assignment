import { Box, Skeleton, Stack } from '@mui/material';

/**
 * Skeleton placeholder matching PostCard geometry while the feed loads.
 */
export default function PostSkeleton() {
  return (
    <Box className="tp-card" sx={{ p: 2.25 }}>
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.75 }}>
        <Skeleton variant="circular" width={44} height={44} />
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="text" width="38%" height={20} />
          <Skeleton variant="text" width="24%" height={16} />
          <Skeleton variant="text" width="44%" height={14} />
        </Box>
      </Stack>

      <Skeleton variant="text" width="95%" height={18} />
      <Skeleton variant="text" width="76%" height={18} sx={{ mb: 1.5 }} />
      <Skeleton variant="rounded" width="100%" height={190} sx={{ borderRadius: 3, mb: 1.5 }} />

      <Stack direction="row" spacing={3} sx={{ pt: 0.75 }}>
        <Skeleton variant="rounded" width={62} height={26} sx={{ borderRadius: 999 }} />
        <Skeleton variant="rounded" width={62} height={26} sx={{ borderRadius: 999 }} />
        <Skeleton variant="rounded" width={54} height={26} sx={{ borderRadius: 999 }} />
      </Stack>
    </Box>
  );
}
