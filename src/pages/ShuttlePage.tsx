import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, Chip, LinearProgress, Typography, Box, CircularProgress, Alert } from '@mui/material';
import { apiFetch } from '../api/client';

export function ShuttlePage() {
  const query = useQuery({ queryKey: ['shuttle'], queryFn: () => apiFetch<{identifier:string;status:string;battery_percent:number;updated_at:string}>('/api/shuttle/') });
  if (query.isLoading) return <CircularProgress sx={{ m: 3 }} />;
  if (query.isError) return <Alert severity="error" sx={{ m: 3 }}>Unable to load shuttle status.</Alert>;
  const shuttle = query.data!;
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Shuttle status</Typography>
      <Card sx={{ maxWidth: 420 }}>
        <CardContent>
          <Typography variant="h6">{shuttle.identifier}</Typography>
          <Chip label={shuttle.status} sx={{ my: 1 }} />
          <Typography>Battery: {shuttle.battery_percent}%</Typography>
          <LinearProgress variant="determinate" value={shuttle.battery_percent} sx={{ height: 12, borderRadius: 6, my: 1 }} />
        </CardContent>
      </Card>
    </Box>
  );
}
