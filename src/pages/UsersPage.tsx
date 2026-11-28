import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import { apiFetch, APIError } from '../api/client';
import type { User } from '../api/types';

export function UsersPage() {
  const qc = useQueryClient();
  const users = useQuery({ queryKey: ['users'], queryFn: () => apiFetch<User[]>('/api/users/') });
  const [open, setOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState<User | null>(null);
  const [password, setPassword] = useState('');
  const [form, setForm] = useState({ username: '', password: '', role: 'technician' });
  const [error, setError] = useState('');

  const refresh = () => qc.invalidateQueries({ queryKey: ['users'] });
  const create = async () => {
    setError('');
    try {
      await apiFetch('/api/users/', { method: 'POST', body: JSON.stringify(form) });
      setOpen(false); setForm({ username: '', password: '', role: 'technician' }); await refresh();
    } catch (e) { setError(e instanceof APIError ? e.body.message || 'Create failed' : 'Create failed'); }
  };
  const resetPassword = async () => {
    if (!passwordOpen) return;
    setError('');
    try {
      await apiFetch(`/api/users/${passwordOpen.id}/set-password/`, { method: 'POST', body: JSON.stringify({ password }) });
      setPasswordOpen(null); setPassword('');
    } catch (e) { setError(e instanceof APIError ? e.body.message || 'Reset failed' : 'Reset failed'); }
  };
  const deactivate = async (user: User) => {
    if (!confirm(`Deactivate ${user.username}?`)) return;
    try { await apiFetch(`/api/users/${user.id}/`, { method: 'DELETE' }); await refresh(); }
    catch (e) { setError(e instanceof APIError ? e.body.message || 'Deactivate failed' : 'Deactivate failed'); }
  };
  const changeRole = async (user: User, role: string) => {
    try { await apiFetch(`/api/users/${user.id}/`, { method: 'PATCH', body: JSON.stringify({ role }) }); await refresh(); }
    catch (e) { setError(e instanceof APIError ? e.body.message || 'Update failed' : 'Update failed'); }
  };

  if (users.isLoading) return <Typography sx={{ p: 3 }}>Loading users...</Typography>;
  if (users.isError) return <Alert severity="error" sx={{ m: 3 }}>Unable to load users.</Alert>;
  return (
    <Box sx={{ p: { xs: 1.5, md: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" sx={{ flexGrow: 1 }}>User administration</Typography>
        <Button variant="contained" onClick={() => setOpen(true)}>Create user</Button>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead><TableRow><TableCell>Username</TableCell><TableCell>Role</TableCell><TableCell>Status</TableCell><TableCell>Actions</TableCell></TableRow></TableHead>
          <TableBody>{users.data?.map(user => (
            <TableRow key={user.id}>
              <TableCell>{user.username}</TableCell>
              <TableCell><TextField select size="small" value={user.role} onChange={e => changeRole(user, e.target.value)}>
                <MenuItem value="admin">admin</MenuItem><MenuItem value="auditor">auditor</MenuItem><MenuItem value="technician">technician</MenuItem>
              </TextField></TableCell>
              <TableCell>{user.is_active ? 'Active' : 'Inactive'}</TableCell>
              <TableCell>
                <Button size="small" onClick={() => setPasswordOpen(user)}>Reset password</Button>
                <Button size="small" color="error" disabled={!user.is_active} onClick={() => deactivate(user)}>Deactivate</Button>
              </TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
      </Box>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth>
        <DialogTitle>Create user</DialogTitle>
        <DialogContent sx={{ display: 'grid', gap: 2, pt: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
          <TextField label="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          <TextField select label="Role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
            <MenuItem value="admin">admin</MenuItem><MenuItem value="auditor">auditor</MenuItem><MenuItem value="technician">technician</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" onClick={create}>Create</Button></DialogActions>
      </Dialog>

      <Dialog open={Boolean(passwordOpen)} onClose={() => setPasswordOpen(null)} fullWidth>
        <DialogTitle>Reset password</DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField label="New password" type="password" fullWidth value={password} onChange={e => setPassword(e.target.value)} />
        </DialogContent>
        <DialogActions><Button onClick={() => setPasswordOpen(null)}>Cancel</Button><Button variant="contained" onClick={resetPassword}>Reset</Button></DialogActions>
      </Dialog>
    </Box>
  );
}
