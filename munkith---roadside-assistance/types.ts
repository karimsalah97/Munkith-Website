export type AppView = 'LOGIN' | 'HOME' | 'SELECT_SERVICE' | 'AI_DIAGNOSE' | 'SEARCHING' | 'TRACKING' | 'COMPLETED';

export enum ServiceType {
  TOWING = 'سطحة',
  BATTERY = 'شحن بطارية',
  TIRE = 'بنشر / إطار',
  FUEL = 'بنزين',
  LOCKOUT = 'فتح سيارة',
  OTHER = 'أخرى'
}

export interface ServiceOption {
  id: ServiceType;
  label: string;
  icon: string; // Lucide icon name
  priceEstimate: string;
}

export interface LocationState {
  lat: number | null;
  lng: number | null;
  address: string;
}

export interface Driver {
  name: string;
  vehicle: string;
  plate: string;
  rating: number;
  phone: string;
  lat: number;
  lng: number;
}
