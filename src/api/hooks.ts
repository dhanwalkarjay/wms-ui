import { useQuery } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { MapData } from './types';

export function useMap() {
  return useQuery<MapData>({
    queryKey: ['warehouse-map'],
    queryFn: () => apiFetch('/api/warehouse/map/'),
    refetchInterval: 3000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
}
