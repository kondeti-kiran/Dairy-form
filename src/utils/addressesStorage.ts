import { CUSTOMER_ADDRESSES } from '../data/mockDairyData';
import type { CustomerAddress } from '../types/dairy';

const ADDRESSES_STORAGE_KEY = 'milkteam_addresses_v1';

export function loadStoredAddresses(): CustomerAddress[] {
  if (typeof window === 'undefined') return CUSTOMER_ADDRESSES;
  try {
    const raw = window.localStorage.getItem(ADDRESSES_STORAGE_KEY);
    if (!raw) return CUSTOMER_ADDRESSES;
    const parsed = JSON.parse(raw) as CustomerAddress[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : CUSTOMER_ADDRESSES;
  } catch {
    return CUSTOMER_ADDRESSES;
  }
}

export function saveStoredAddresses(addresses: CustomerAddress[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ADDRESSES_STORAGE_KEY, JSON.stringify(addresses));
  } catch {
    // Ignore storage quota errors
  }
}
