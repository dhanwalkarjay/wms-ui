export type Role = 'admin' | 'auditor' | 'technician';
export interface User { id: number; username: string; role: Role; is_active?: boolean }
export interface PalletMap { id: number; pallet_number: string; item_name: string; quantity: number }
export interface LocationMap {
  code: string; column: string; row: number; is_transfer_point: boolean;
  occupied: boolean; pallet: PalletMap | null;
}
export interface MapData {
  locations: LocationMap[];
  counts: { occupied: number; free: number; total_storage: number };
  server_time: string;
}
