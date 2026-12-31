import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const db = url && key ? createClient(url, key) : null;
export type Product = { id: string; name: string; price: number; category: string; color: string; model_url?: string | null; image_url?: string | null; published?: boolean };
export const demo: Product[] = [
  { id: '1', name: 'بدلة رسمية', price: 890, category: 'بدلات', color: '#2b2b2b' },
  { id: '2', name: 'قميص كلاسيكي', price: 1250, category: 'قمصان', color: '#6b7c93' },
  { id: '3', name: 'معطف صوف', price: 1600, category: 'معاطف', color: '#c9b79c' },
];
export const money = (n: number, currency = 'SAR') => new Intl.NumberFormat('ar-SA', { style: 'currency', currency }).format(n);
