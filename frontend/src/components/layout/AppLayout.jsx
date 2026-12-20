import { Box } from '@mui/material';
import BottomNav from './BottomNav';
import RightPanel from './RightPanel';
import SidebarNav from './SidebarNav';
import TopBar from './TopBar';

/**
 * Main responsive 3-column social layout shell:
 * - Desktop: Left sidebar + Center feed + Right community panel
 * - Tablet: Left sidebar + Center feed
 * - Mobile: Full-width feed + fixed TaskPlanet blue bottom navigation bar
 */
export default function AppLayout({
  children,
  stats,
  searchValue = '',
  onSearchChange,
  activeFilter = 'all',
  onSelectFilter,
  onFocusComposer,
  showSearch = true,
}) {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <TopBar
        searchValue={searchValue}
        onSearchChange={onSearchChange}
        showSearch={showSearch}
      />

      <Box className="app-shell-grid">
        <SidebarNav
          activeFilter={activeFilter}
          onSelectFilter={onSelectFilter}
          onFocusComposer={onFocusComposer}
        />

        <Box component="main" sx={{ minWidth: 0 }}>
          {children}
        </Box>

        <RightPanel stats={stats} />
      </Box>

      <BottomNav
        activeFilter={activeFilter}
        onSelectFilter={onSelectFilter}
        onFocusComposer={onFocusComposer}
      />
    </Box>
  );
}
