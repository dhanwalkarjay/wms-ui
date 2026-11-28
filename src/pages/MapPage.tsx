import { Alert, Box, CircularProgress, Typography } from '@mui/material';
import { useMap } from '../api/hooks';
import { WarehouseMap } from '../components/WarehouseMap';

export function MapPage() {
  const { data, isLoading, isError, isFetching, dataUpdatedAt } = useMap();
  if (isLoading) return <Box sx={{ p: 3 }}><CircularProgress /></Box>;
  if (isError) return <Box sx={{ p: 3 }}><Alert severity="warning">Offline or retrying. Waiting for the warehouse API.</Alert></Box>;
  if (!data) return null;
  const time = new Date(dataUpdatedAt || Date.now()).toLocaleTimeString();
  return (
    <>
      {isError && <Alert severity="warning">Offline or retrying.</Alert>}
      <Box sx={{ px: 3, pt: 2 }}>
        <Typography variant="h5">Warehouse map</Typography>
        <Typography variant="caption">Updated {time}{isFetching ? ' · Refreshing' : ''}</Typography>
      </Box>
      <WarehouseMap data={data} />
    </>
  );
}
