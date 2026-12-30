import './globals.css';
import { Cairo } from 'next/font/google';
const cairo = Cairo({ subsets: ['arabic'], variable: '--font' });
export const metadata = { title: 'نيو مودل | للملابس الرجالية الراقية', description: 'متجر نيو مودل New Model للملابس الرجالية الراقية.' };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ar" dir="rtl" className={cairo.variable}><body>{children}</body></html>;
}
