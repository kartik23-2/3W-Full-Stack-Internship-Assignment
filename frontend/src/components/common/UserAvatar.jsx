import { Avatar } from '@mui/material';
import { getAvatarGradient, getInitials } from '../../utils/avatarUtils';

/**
 * Reusable circular avatar displaying user initials with a vibrant TaskPlanet gradient.
 */
export default function UserAvatar({ name, username, color, size = 42, sx = {} }) {
  const label = name || username || 'User';

  return (
    <Avatar
      sx={{
        width: size,
        height: size,
        fontSize: Math.max(12, Math.round(size * 0.38)),
        fontWeight: 700,
        color: '#FFFFFF',
        background: getAvatarGradient(color, username || label),
        flexShrink: 0,
        ...sx,
      }}
    >
      {getInitials(label)}
    </Avatar>
  );
}
