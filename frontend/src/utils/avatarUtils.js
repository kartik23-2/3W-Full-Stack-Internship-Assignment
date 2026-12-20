const FALLBACK_COLORS = [
  '#0A74FF',
  '#2563EB',
  '#7C3AED',
  '#DB2777',
  '#EA580C',
  '#0D9488',
  '#16A34A',
];

/**
 * Compute up to two uppercase initials from a display name or username.
 */
export function getInitials(nameOrUsername = 'U') {
  const clean = String(nameOrUsername).trim();
  if (!clean) return 'U';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

/**
 * Build a soft radial/linear avatar background gradient matching TaskPlanet's crisp avatars.
 */
export function getAvatarGradient(color, seed = '') {
  const base = color || FALLBACK_COLORS[Math.abs(seed.length) % FALLBACK_COLORS.length];
  return `linear-gradient(135deg, ${base} 0%, ${base}CC 100%)`;
}
