import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Card, CardContent, CircularProgress, Alert, Grid, TextField, Table, TableHead, TableRow, TableCell, TableBody, Typography } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { apiFetch } from '../api/client';

export function DashboardPage() {
  const [search, setSearch] = useState('');
  const summary = useQuery({ queryKey: ['summary'], queryFn: () => apiFetch<any>('/api/dashboard/summary/') });
  const history = useQuery({ queryKey: ['history'], queryFn: () => apiFetch<any[]>('/api/dashboard/history/?days=7') });
  const pallets = useQuery({ queryKey: ['pallets', search], queryFn: () => apiFetch<any[]>(`/api/pallets/?search=${encodeURIComponent(search)}`) });
  const events = useQuery({ queryKey: ['events'], queryFn: () => apiFetch<any[]>('/api/dashboard/events/?limit=20') });
  if (summary.isLoading || history.isLoading) return <CircularProgress sx={{ m: 3 }} />;
  if (summary.isError || history.isError) return <Alert severity="error" sx={{ m: 3 }}>Unable to load dashboard.</Alert>;
  const s = summary.data!;
  const cards = [
    ['Occupied', s.occupied], ['Free', s.free], ['Utilisation', `${s.utilisation_percent}%`],
    ['Total quantity', s.total_quantity], ['Oldest pallet', s.oldest_pallet?.pallet_number || 'None'],
  ];
  return (
    <Box sx={{ p: { xs: 1.5, md: 3 } }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Auditor dashboard</Typography>
      <Grid container spacing={2}>
        {cards.map(([label, value]) => (
          <Grid size={{ xs: 6, sm: 4, md: 2.4 }} key={label as string}>
            <Card><CardContent><Typography color="text.secondary">{label}</Typography><Typography variant="h5">{value}</Typography></CardContent></Card>
          </Grid>
        ))}
      </Grid>
      <Card sx={{ mt: 2, p: 2 }}>
        <Typography variant="h6">Occupancy over 7 days</Typography>
        <Typography variant="caption">End-of-day occupied/free counts. Today is live; earlier points are synthetic sample history.</Typography>
        <Box sx={{ height: { xs: 240, sm: 300 }, mt: 1, minWidth: 0 }} data-testid="occupancy-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={history.data}>
              <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis domain={[0,24]} />
              <Tooltip /><Legend /><Bar dataKey="occupied" stackId="a" fill="#ef4444" /><Bar dataKey="free" stackId="a" fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Card>
      <Card sx={{ mt: 2, p: 2 }}>
        <TextField size="small" label="Search pallets" value={search} onChange={e => setSearch(e.target.value)} sx={{ mb: 1 }} />
        <Box sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead><TableRow><TableCell>Pallet</TableCell><TableCell>Barcode</TableCell><TableCell>Item</TableCell><TableCell>Qty</TableCell><TableCell>Location</TableCell><TableCell>Loaded at</TableCell></TableRow></TableHead>
            <TableBody>{pallets.data?.map(p => <TableRow key={p.id}><TableCell>{p.pallet_number}</TableCell><TableCell>{p.barcode}</TableCell><TableCell>{p.item_name}</TableCell><TableCell>{p.quantity}</TableCell><TableCell>{p.location}</TableCell><TableCell>{new Date(p.loaded_at).toLocaleString()}</TableCell></TableRow>)}</TableBody>
          </Table>
        </Box>
      </Card>
      <Card sx={{ mt: 2, p: 2 }}>
        <Typography variant="h6">Recent events</Typography>
        {events.data?.map(e => <Typography key={e.id} sx={{ py: 0.5 }}>{e.event_type} · {e.pallet_number} · {e.location_code} · {e.performed_by}</Typography>)}
      </Card>
    </Box>
  );
}
