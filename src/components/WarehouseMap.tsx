import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Paper, TextField, Alert, CircularProgress, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { apiFetch, APIError } from '../api/client';
import type { LocationMap, MapData } from '../api/types';
import { useAuth } from '../auth/AuthContext';

interface Props { data: MapData }

export function WarehouseMap({ data }: Props) {
  const theme = useTheme();
  const smallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<LocationMap | null>(null);
  const [loadOpen, setLoadOpen] = useState(false);
  const [destination, setDestination] = useState('');
  const [form, setForm] = useState({ pallet_number: '', barcode: '', item_name: '', quantity: '1' });
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);
  const [unloadOpen, setUnloadOpen] = useState(false);
  const canOperate = user?.role === 'admin' || user?.role === 'technician';

  const openLoad = (code = '') => {
    setDestination(code);
    setForm({ pallet_number: '', barcode: '', item_name: '', quantity: '1' });
    setError('');
    setFields({});
    setLoadOpen(true);
  };

  const submitLoad = async () => {
    setSubmitting(true);
    setError('');
    setFields({});
    try {
      await apiFetch('/api/pallets/load/', { method: 'POST', body: JSON.stringify({ ...form, quantity: Number(form.quantity), destination }) });
      setLoadOpen(false);
      setForm({ pallet_number: '', barcode: '', item_name: '', quantity: '1' });
      await queryClient.invalidateQueries({ queryKey: ['warehouse-map'] });
    } catch (e) {
      if (e instanceof APIError) {
        setError(e.body.message || 'Load failed');
        setFields(e.body.fields || {});
        await queryClient.invalidateQueries({ queryKey: ['warehouse-map'] });
      } else setError('Load failed');
    } finally { setSubmitting(false); }
  };

  const unload = async () => {
    if (!selected) return;
    try {
      await apiFetch(`/api/locations/${selected.code}/unload/`, { method: 'POST' });
      setUnloadOpen(false);
      setSelected({ ...selected, occupied: false, pallet: null });
      await queryClient.invalidateQueries({ queryKey: ['warehouse-map'] });
    } catch (e) {
      setError(e instanceof APIError ? e.body.message || 'Unload failed' : 'Unload failed');
      await queryClient.invalidateQueries({ queryKey: ['warehouse-map'] });
    }
  };

  const freeLocations = data.locations.filter(location => !location.is_transfer_point && !location.occupied);
  const rowLocations = (row: number) => data.locations.filter(location => location.row === row).sort((a, b) => a.column.localeCompare(b.column));

  return (
    <Box sx={{ p: { xs: 1.5, md: 3 } }}>
      {error && !loadOpen && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2, alignItems: 'center' }}>
        {canOperate && <Button variant="contained" onClick={() => openLoad()} data-testid="open-load">Load pallet</Button>}
        <Chip label={`${data.counts.occupied} occupied`} color="error" variant="outlined" />
        <Chip label={`${data.counts.free} free`} color="success" variant="outlined" />
        <Box sx={{ ml: { xs: 0, sm: 'auto' }, width: { xs: '100%', sm: 'auto' }, display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
          <Chip size="small" label="Transfer point" sx={{ bgcolor: '#dbeafe', color: '#1d4ed8' }} />
          <Chip size="small" label="Free" sx={{ bgcolor: '#dcfce7', color: '#166534' }} />
          <Chip size="small" label="Occupied" sx={{ bgcolor: '#fee2e2', color: '#991b1b' }} />
        </Box>
      </Box>
      <Box sx={{
        display: 'grid',
        width: '100%',
        maxWidth: 780,
        mx: 'auto',
        gridTemplateColumns: { xs: '22px repeat(5, minmax(0, 1fr))', sm: '34px repeat(5, minmax(0, 1fr))' },
        gap: { xs: 0.35, sm: 1 },
      }}>
        <Box />
        {'ABCDE'.split('').map(column => <Typography align="center" key={column} fontWeight={700}>{column}</Typography>)}
        {[1,2,3,4,5].map(row => (
          <Box key={row} sx={{ display: 'contents' }}>
            <Typography sx={{ display: 'flex', alignItems: 'center' }} fontWeight={700}>{row}</Typography>
            {rowLocations(row).map(location => (
              <Button
                key={location.code}
                data-testid={`cell-${location.code}`}
                onClick={() => setSelected(location)}
                sx={{
                  minWidth: 0, minHeight: { xs: 56, sm: 76 }, height: '100%', p: { xs: 0.25, sm: 0.75 }, flexDirection: 'column',
                  justifyContent: 'center', gap: 0.25, overflow: 'hidden', textTransform: 'none',
                  fontSize: { xs: '0.67rem', sm: '0.8rem' }, lineHeight: 1.15,
                  borderRadius: { xs: 1, sm: 1.5 }, boxShadow: '0 1px 3px rgba(15, 23, 42, 0.08)',
                  color: location.is_transfer_point ? '#1d4ed8' : location.occupied ? '#991b1b' : '#166534',
                  bgcolor: location.is_transfer_point ? '#dbeafe' : location.occupied ? '#fee2e2' : '#dcfce7',
                  border: '1px solid', borderColor: location.is_transfer_point ? '#60a5fa' : location.occupied ? '#f87171' : '#4ade80',
                  '&:hover': { bgcolor: location.is_transfer_point ? '#bfdbfe' : location.occupied ? '#fecaca' : '#bbf7d0' },
                }}
              >
                <Box component="strong" sx={{ fontSize: { xs: '0.75rem', sm: '0.9rem' } }}>{location.code}</Box>
                <Box component="span" sx={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {location.is_transfer_point ? 'Transfer' : location.occupied ? 'Occupied' : 'Free'}
                </Box>
                {location.occupied && location.pallet && (
                  <Box component="span" sx={{ maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: { xs: '0.58rem', sm: '0.7rem' } }}>
                    {location.pallet.pallet_number}
                  </Box>
                )}
              </Button>
            ))}
          </Box>
        ))}
      </Box>

      {selected && (
        <Paper sx={{ position: 'static', width: '100%', maxWidth: 780, mx: 'auto', mt: 2, p: { xs: 1.5, sm: 2 } }} data-testid="pallet-details">
          <Typography variant="h6">{selected.code} details</Typography>
          {selected.is_transfer_point ? <Typography>Transfer point — pallets do not remain here.</Typography> :
            selected.occupied && selected.pallet ? (
              <>
                <Typography>Pallet: {selected.pallet.pallet_number}</Typography>
                <Typography>Item: {selected.pallet.item_name}</Typography>
                <Typography>Quantity: {selected.pallet.quantity}</Typography>
                {canOperate && <Button color="error" sx={{ mt: 1 }} onClick={() => setUnloadOpen(true)} data-testid="open-unload">Unload pallet</Button>}
              </>
            ) : <Typography>Free location</Typography>}
        </Paper>
      )}

      <Dialog open={loadOpen} onClose={() => !submitting && setLoadOpen(false)} fullWidth maxWidth="sm" fullScreen={smallScreen}>
        <DialogTitle>Load pallet</DialogTitle>
        <DialogContent sx={{ pt: 2, display: 'grid', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}
          {[
            ['pallet_number','Pallet number'],
            ['barcode','Barcode'],
            ['item_name','Item/product name'],
          ].map(([key, label]) => (
            <TextField key={key} label={label} value={(form as Record<string,string>)[key]}
              error={Boolean(fields[key]?.length)} helperText={fields[key]?.[0]}
              onChange={e => setForm({ ...form, [key]: e.target.value })} />
          ))}
          <TextField label="Quantity" type="number" inputProps={{ min: 1 }} value={form.quantity}
            error={Boolean(fields.quantity?.length)} helperText={fields.quantity?.[0]}
            onChange={e => setForm({ ...form, quantity: e.target.value })} />
          <TextField select label="Destination" value={destination} onChange={e => setDestination(e.target.value)}
            error={Boolean(fields.destination?.length)} helperText={fields.destination?.[0]}
            SelectProps={{ native: true }} inputProps={{ 'aria-label': 'Destination' }}>
            <option value="">Select free location</option>
            {freeLocations.map(location => <option key={location.code} value={location.code}>{location.code}</option>)}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLoadOpen(false)} disabled={submitting}>Cancel</Button>
          <Button variant="contained" onClick={submitLoad} disabled={submitting || !destination}
            data-testid="submit-load">{submitting ? <CircularProgress size={20} /> : 'Load pallet'}</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={unloadOpen} onClose={() => setUnloadOpen(false)} fullScreen={smallScreen}>
        <DialogTitle>Unload pallet?</DialogTitle>
        <DialogContent>
          <Typography>Unload pallet {selected?.pallet?.pallet_number} from {selected?.code}? It will leave warehouse stock.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUnloadOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={unload} data-testid="confirm-unload">Unload</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
