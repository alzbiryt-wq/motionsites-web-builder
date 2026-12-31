'use client';
import dynamic from 'next/dynamic';
import Perks from '@/components/Perks';
import Ring, { Garment } from '@/components/Ring';
import { useEffect, useState } from 'react';
import { db, demo, money, Product } from '@/lib/db';

const Showroom = dynamic(() => import('@/components/Showroom'), { ssr: false, loading: () => <p className="p-10 text-center">جارٍ تجهيز الصالة…</p> });

export default function Home() {
  const [items, setItems] = useState(demo);
  const [cart, setCart] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [shop, setShop] = useState({ name: 'نيو مودل', logo_url: '/logo.png', bg_url: '', video_url: '', currency: 'SAR' });
  const [note, setNote] = useState('');
  useEffect(() => { db?.from('settings').select('*').single().then(({ data }) => { if (data) setShop(data); }); }, []);
  async function buy(f: FormData) {
    if (!db) return setNote('المتجر غير مربوط بقاعدة البيانات بعد.');
    const { error } = await db.rpc('place_order', { p_contact: String(f.get('contact')).trim(), p_ids: cart.map(p => p.id) });
    if (error) return setNote('تعذّر الطلب. تحقّق من رقمك أو بريدك.');
    setCart([]); setNote('وصلنا طلبك، وسنتواصل معك.');
  }
  useEffect(() => { db?.from('products').select('*').eq('published', true).then(({ data }) => { if (data?.length) setItems(data); }); }, []);
  const total = cart.reduce((s, p) => s + Number(p.price), 0);
  return (
    <main>
      <header className="flex justify-between p-5"><b className="text-xl flex items-center gap-2">{shop.logo_url && <img src={shop.logo_url} alt="" className="h-14 w-14 rounded-xl" />}{shop.name}</b><button onClick={() => setOpen(true)}>السلة ({cart.length.toLocaleString('ar-SA')})</button></header>
      <section className="relative h-[85svh] bg-[#e8e2da]">
        {shop.video_url
          ? <video src={shop.video_url} autoPlay muted loop playsInline className="h-full w-full object-cover" />
          : <div className="h-full bg-cover bg-center" style={shop.bg_url ? { backgroundImage: `url("${shop.bg_url}")` } : undefined}><Showroom items={items} bare={!!shop.bg_url} /></div>}
        <div className="pointer-events-none absolute inset-x-0 top-3 text-center"><h2 className="text-3xl font-bold">{shop.name}</h2><p className="text-[#7a6136]">للملابس الرجالية الراقية</p></div>
        <a href="#shop" className="btn absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap">تصفّح المجموعة</a>
      </section>
      <Perks />
      <section className="hero px-4 py-10 flex flex-col items-center gap-4 text-center">
        <img src="/logo.png" alt="" className="enter w-44 rounded-full" style={{ maskImage: 'radial-gradient(circle,#000 62%,transparent 72%)' }} />
        <h1 className="enter text-3xl font-bold">أناقة الرجل، بتفاصيلها</h1>
        <Ring items={items} currency={shop.currency} onAdd={p => { setCart(c => [...c, p]); setOpen(true); }} />
        <a href="#shop" className="underline text-[#C5A46D]">تصفّح المجموعة</a>
      </section>
      <section id="shop" className="p-6">
        <input className="field mb-6" placeholder="ابحث باسم القطعة أو التصنيف" value={q} onChange={e => setQ(e.target.value)} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {items.filter(p => (p.name + p.category).includes(q)).map(p => (
            <article key={p.id} className="rise bg-white rounded-3xl p-5">
              <div className="h-52 rounded-2xl overflow-hidden bg-[#3a3a3a]"><Garment p={p} /></div>
              <h3 className="mt-3 font-bold">{p.name}</h3><p>{money(p.price, shop.currency)}</p>
              <button className="btn mt-3" onClick={() => setCart([...cart, p])}>أضف إلى السلة</button>
            </article>
          ))}
        </div>
      </section>
      {open && <aside className="fixed inset-y-0 left-0 w-80 bg-white shadow-2xl p-6 overflow-auto">
        <button onClick={() => setOpen(false)}>إغلاق</button>
        {!cart.length && <p className="my-6">سلتك فارغة.</p>}
        {cart.map((p, i) => <div key={i} className="flex justify-between my-3"><span>{p.name}</span><button onClick={() => setCart(cart.filter((_, j) => j !== i))}>حذف</button></div>)}
        <p className="my-4 font-bold">الإجمالي: {money(total, shop.currency)}</p>
        {cart.length > 0 && <form action={buy} className="space-y-3"><input name="contact" required className="field" placeholder="رقم الجوال أو البريد (للشراء)" /><button className="btn">تأكيد الطلب</button></form>}
        <p className="mt-3">{note}</p>
      </aside>}
      <footer className="hero p-8 text-center space-y-3"><img src="/logo.png" alt={shop.name} className="mx-auto h-28 rounded-2xl" /><p>للملابس الرجالية الراقية</p><a href="#shop" className="text-[#C5A46D] underline">المنتجات</a><p className="text-sm">© {shop.name}</p></footer>
    </main>
  );
}
