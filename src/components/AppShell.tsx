import { useState } from 'react';
import { AppBar, Box, Drawer, IconButton, List, ListItemButton, ListItemText, Toolbar, Typography, Button, useMediaQuery } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import MapIcon from '@mui/icons-material/GridView';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import BarChartIcon from '@mui/icons-material/BarChart';
import PeopleIcon from '@mui/icons-material/People';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

const drawerWidth = 220;

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const mobile = useMediaQuery('(max-width:900px)');
  const [open, setOpen] = useState(false);
  const nav = [
    { label: 'Warehouse map', path: '/map', icon: <MapIcon />, roles: ['admin','auditor','technician'] },
    { label: 'Shuttle', path: '/shuttle', icon: <LocalShippingIcon />, roles: ['admin','auditor','technician'] },
    { label: 'Dashboard', path: '/dashboard', icon: <BarChartIcon />, roles: ['admin','auditor'] },
    { label: 'Users', path: '/users', icon: <PeopleIcon />, roles: ['admin'] },
  ].filter(item => user && item.roles.includes(user.role));

  const drawer = (
    <List>
      {nav.map(item => (
        <ListItemButton key={item.path} onClick={() => { navigate(item.path); setOpen(false); }}>
          <Box sx={{ mr: 1, display: 'flex' }}>{item.icon}</Box>
          <ListItemText primary={item.label} />
        </ListItemButton>
      ))}
    </List>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {mobile ? (
        <Drawer open={open} onClose={() => setOpen(false)}>{drawer}</Drawer>
      ) : (
        <Drawer variant="permanent" sx={{ width: drawerWidth, '& .MuiDrawer-paper': { width: drawerWidth } }}>{drawer}</Drawer>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <AppBar position="sticky" sx={{ bgcolor: '#17324d' }}>
          <Toolbar sx={{ px: { xs: 1, sm: 2 }, minHeight: { xs: 56, sm: 64 }, gap: { xs: 0.5, sm: 1 } }}>
            {mobile && <IconButton color="inherit" onClick={() => setOpen(true)} aria-label="Open navigation"><MenuIcon /></IconButton>}
            <Typography variant="h6" noWrap sx={{ flexGrow: 1, minWidth: 0, fontSize: { xs: '1rem', sm: '1.25rem' } }}>Warehouse Management</Typography>
            <Typography sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>{user?.username} · {user?.role}</Typography>
            <Button color="inherit" onClick={() => { void logout(); navigate('/login'); }}>Logout</Button>
          </Toolbar>
        </AppBar>
        <Outlet />
      </Box>
    </Box>
  );
}
