import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth, RequireRole } from './auth/RequireRole';
import { AppShell } from './components/AppShell';
import { LoginPage } from './pages/LoginPage';
import { MapPage } from './pages/MapPage';
import { ShuttlePage } from './pages/ShuttlePage';
import { DashboardPage } from './pages/DashboardPage';
import { UsersPage } from './pages/UsersPage';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } });
const theme = createTheme({ palette: { primary: { main: '#17324d' } } });

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<RequireAuth />}>
                <Route element={<AppShell />}>
                  <Route path="/map" element={<MapPage />} />
                  <Route path="/shuttle" element={<ShuttlePage />} />
                  <Route element={<RequireRole roles={['auditor','admin']} />}>
                    <Route path="/dashboard" element={<DashboardPage />} />
                  </Route>
                  <Route element={<RequireRole roles={['admin']} />}>
                    <Route path="/users" element={<UsersPage />} />
                  </Route>
                </Route>
              </Route>
              <Route path="/" element={<Navigate to="/map" replace />} />
              <Route path="*" element={<Navigate to="/map" replace />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
