'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { db, demo, money, Product } from '@/lib/db';
const Stage = dynamic(() => import('@/components/Stage'), { ssr: false, loading: () => <p className="p-10 text-center">جارٍ تجهيز العرض…</p> });

export default function Home() {
  const [items, setItems] = useState(demo);
  const [cart, setCart] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [shop, setShop] = useState({ name: 'نيو مودل', logo_url: '/logo.png', currency: 'SAR' });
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
      <section className="grid md:grid-cols-2 items-center min-h-[85svh] px-6">
        <div><h1 className="text-5xl font-bold leading-snug">نيو مودل<br />أناقة الرجل</h1><p className="my-5">للملابس الرجالية الراقية.</p><a href="#shop" className="btn">تصفّح المجموعة</a></div>
        <div className="h-[60svh]"><Stage url={items[0]?.model_url} color={items[0]?.color} /></div>
      </section>
      <section className="rise grid md:grid-cols-3 gap-4 p-6 text-center">
        {['خامات منتقاة', 'تأكيد الطلب عبر واتساب', 'خدمة بالعربية'].map(t => <div key={t} className="border border-[#C5A46D] rounded-2xl p-6">{t}</div>)}
      </section>
      <section id="shop" className="p-6">
        <input className="field mb-6" placeholder="ابحث باسم القطعة أو التصنيف" value={q} onChange={e => setQ(e.target.value)} />
        <div className="grid md:grid-cols-3 gap-5">
          {items.filter(p => (p.name + p.category).includes(q)).map(p => (
            <article key={p.id} className="rise bg-white rounded-3xl p-5">
              <div className="h-52 rounded-2xl" style={{ background: `linear-gradient(160deg,${p.color},#EAE4DA)` }} />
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
      <footer className="p-8 text-center">© {shop.name}</footer>
    </main>
  );
}
