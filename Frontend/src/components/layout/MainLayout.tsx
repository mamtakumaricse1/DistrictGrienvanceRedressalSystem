import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Box, Drawer, IconButton, List, ListItemButton, ListItemIcon,
  ListItemText, Toolbar, Typography, Avatar, Menu, MenuItem, Divider, Badge,
} from '@mui/material';
import {
  Menu as MenuIcon, Dashboard, Assignment, AddCircle, Search, People,
  Business, Assessment, Settings, Logout, Notifications, TrackChanges,
} from '@mui/icons-material';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch';
import { logout } from '../../store/slices/authSlice';
import { UserRole } from '../../types';
import { authService } from '../../services/authService';
import { PORTAL_NAME, PORTAL_SHORT_NAME } from '../../constants/branding';

const DRAWER_WIDTH = 260;

const citizenMenu = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { text: 'Submit Grievance', icon: <AddCircle />, path: '/submit-grievance' },
  { text: 'My Grievances', icon: <Assignment />, path: '/my-grievances' },
  { text: 'Track Grievance', icon: <TrackChanges />, path: '/track-grievance' },
];

const officerMenu = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { text: 'Assigned Cases', icon: <Assignment />, path: '/my-grievances' },
  { text: 'Reports', icon: <Assessment />, path: '/reports' },
];

const nodalMenu = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { text: 'All Grievances', icon: <Assignment />, path: '/grievances' },
  { text: 'Reports', icon: <Assessment />, path: '/reports' },
];

const adminMenu = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
  { text: 'Grievances', icon: <Assignment />, path: '/grievances' },
  { text: 'User Management', icon: <People />, path: '/users' },
  { text: 'Departments', icon: <Business />, path: '/departments' },
  { text: 'Reports', icon: <Assessment />, path: '/reports' },
  { text: 'Settings', icon: <Settings />, path: '/settings' },
];

function getMenuForRole(role: UserRole) {
  switch (role) {
    case UserRole.CITIZEN: return citizenMenu;
    case UserRole.DEPARTMENT_OFFICER: return officerMenu;
    case UserRole.NODAL_OFFICER: return nodalMenu;
    case UserRole.DISTRICT_ADMIN: return adminMenu;
    default: return citizenMenu;
  }
}

export default function MainLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((s) => s.auth);

  const menuItems = user ? getMenuForRole(user.role) : [];

  const handleLogout = async () => {
    try { await authService.logout(); } catch { /* ignore */ }
    dispatch(logout());
    navigate('/login');
  };

  const drawer = (
    <Box>
      <Toolbar sx={{ bgcolor: 'primary.main', color: 'white' }}>
        <Typography variant="h6" noWrap fontWeight={700}>{PORTAL_SHORT_NAME}</Typography>
      </Toolbar>
      <Divider />
      <List>
        {menuItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={location.pathname === item.path}
            onClick={() => { navigate(item.path); setMobileOpen(false); }}
          >
            <ListItemIcon sx={{ color: location.pathname === item.path ? 'primary.main' : 'inherit' }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => setMobileOpen(!mobileOpen)} sx={{ mr: 2, display: { sm: 'none' } }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
            {PORTAL_NAME}
          </Typography>
          <IconButton color="inherit" sx={{ mr: 1 }}>
            <Badge badgeContent={0} color="error"><Notifications /></Badge>
          </IconButton>
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)}>
            <Avatar sx={{ width: 36, height: 36, bgcolor: 'secondary.main' }}>
              {user?.fullName?.charAt(0)}
            </Avatar>
          </IconButton>
          <Menu anchorEl={anchorEl} open={!!anchorEl} onClose={() => setAnchorEl(null)}>
            <MenuItem disabled><Typography variant="body2">{user?.fullName}</Typography></MenuItem>
            <MenuItem disabled><Typography variant="caption" color="text.secondary">{user?.role?.replace(/_/g, ' ')}</Typography></MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}><Logout fontSize="small" sx={{ mr: 1 }} /> Logout</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { sm: DRAWER_WIDTH }, flexShrink: { sm: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }} open>
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: 3, width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` }, mt: 8 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
