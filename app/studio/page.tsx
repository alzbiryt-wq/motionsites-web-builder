'use client';
import { useEffect, useState } from 'react';
import { db, money, Product } from '@/lib/db';

export default function Studio() {
  const [owner, setOwner] = useState(false), [msg, setMsg] = useState(''), [list, setList] = useState<Product[]>([]);
  const load = async () => {
    const { data } = await db!.rpc('is_owner'); setOwner(!!data);
    if (data) setList((await db!.from('products').select('*')).data ?? []);
  };
  useEffect(() => { if (!db) return; const { data } = db.auth.onAuthStateChange(() => { setTimeout(load); }); return () => data.subscription.unsubscribe(); }, []);
  async function save(f: FormData) {
    const row: Record<string, string> = {};
    for (const k of ['name', 'currency']) { const v = String(f.get(k) ?? '').trim(); if (v) row[k] = v; }
    for (const [field, column] of [['bg', 'bg_url'], ['video', 'video_url']]) {
      const file = f.get(field) as File;
      if (!file.size) { if (f.get(`clear_${field}`)) row[column] = ''; continue; }
      setMsg('جارٍ الرفع…');
      const path = `${field}-${crypto.randomUUID()}`;
      const { error } = await db!.storage.from('models').upload(path, file, { contentType: file.type });
      if (error) return setMsg('فشل الرفع. تأكد من أن الملف أصغر من 50 ميغابايت.');
      row[column] = db!.storage.from('models').getPublicUrl(path).data.publicUrl;
    }
    if (!Object.keys(row).length && !(f.get('logo') as File).size) return setMsg('لا يوجد تغيير.');
    const logo = f.get('logo') as File;
    if (logo.size) {
      const path = `logo-${crypto.randomUUID()}`;
      const { error } = await db!.storage.from('models').upload(path, logo, { contentType: logo.type });
      if (error) return setMsg('فشل رفع الشعار.');
      row.logo_url = db!.storage.from('models').getPublicUrl(path).data.publicUrl;
    }
    const { error } = await db!.from('settings').update(row).eq('id', 1);
    setMsg(error ? 'تعذّر الحفظ.' : 'تم حفظ الإعدادات.');
  }
  async function addOwner(f: FormData) {
    const { error } = await db!.from('owners').insert({ email: String(f.get('email')).trim().toLowerCase() });
    setMsg(error ? 'تعذّرت إضافة المالك.' : 'أُضيف المالك.');
  }
  if (!db) return <p className="p-8">أضف مفاتيح Supabase في ملف البيئة أولاً.</p>;

  async function login(f: FormData) {
    const { error } = await db!.auth.signInWithOtp({ email: String(f.get('email')), options: { emailRedirectTo: location.href } });
    setMsg(error ? 'تعذّر إرسال الرابط.' : 'تحقّق من بريدك.');
  }
  async function add(f: FormData) {
    const file = f.get('model') as File; let model_url = null;
    if (file.size) {
      const path = `${crypto.randomUUID()}.glb`;
      const { error } = await db!.storage.from('models').upload(path, file, { contentType: 'model/gltf-binary' });
      if (error) return setMsg('فشل رفع الموديل.');
      model_url = db!.storage.from('models').getPublicUrl(path).data.publicUrl;
    }
    const photo = f.get('photo') as File; let image_url = null;
    if (photo.size) {
      const path = `photo-${crypto.randomUUID()}`;
      const { error } = await db!.storage.from('models').upload(path, photo, { contentType: photo.type });
      if (error) return setMsg('فشل رفع الصورة.');
      image_url = db!.storage.from('models').getPublicUrl(path).data.publicUrl;
    }
    const { error } = await db!.from('products').insert({ image_url, name: f.get('name'), price: Number(f.get('price')), category: f.get('category'), color: f.get('color'), model_url });
    setMsg(error ? 'تعذّر الحفظ.' : 'تمت الإضافة.'); load();
  }
  return (
    <main className="max-w-md mx-auto p-6 space-y-3">
      <h1 className="text-2xl font-bold">إدارة المتجر</h1><p>{msg}</p>
      {!owner ? <form action={login} className="space-y-3"><input name="email" type="email" required className="field" placeholder="البريد الإلكتروني" /><button className="btn">أرسل رابط الدخول</button></form> : <>
        <form action={save} className="space-y-3">
          <input name="name" className="field" placeholder="اسم المتجر" />
          <select name="currency" className="field"><option value="">العملة: دون تغيير</option><option value="SAR">ريال سعودي</option><option value="YER">ريال يمني</option><option value="USD">دولار</option></select>
          <label className="block">الشعار <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" /></label>
          <label className="block">خلفية الصالة (صورة) <input name="bg" type="file" accept="image/*" /></label>
          <label className="block"><input name="clear_bg" type="checkbox" /> إزالة الخلفية</label>
          <label className="block">فيديو الواجهة <input name="video" type="file" accept="video/mp4,video/webm" /></label>
          <label className="block"><input name="clear_video" type="checkbox" /> إزالة الفيديو</label>
          <button className="btn">حفظ الإعدادات</button>
        </form>
        <form action={addOwner} className="space-y-3"><input name="email" type="email" required className="field" placeholder="بريد مالك إضافي" /><button className="btn">إضافة مالك</button></form>
        <form action={add} className="space-y-3">
          <input name="name" required className="field" placeholder="اسم القطعة" />
          <input name="price" type="number" min="0" required className="field" placeholder="السعر" />
          <input name="category" required className="field" placeholder="التصنيف" />
          <label className="block">اللون <input name="color" type="color" /></label>
          <label className="block">صورة القطعة <input name="photo" type="file" accept="image/png,image/jpeg,image/webp" /></label>
          <label className="block">موديل GLB <input name="model" type="file" accept=".glb" /></label>
          <button className="btn">إضافة</button>
        </form>
        {list.map(p => <div key={p.id} className="flex justify-between"><span>{p.name} — {money(p.price)}</span>
          <button onClick={async () => { await db!.from('products').delete().eq('id', p.id); load(); }}>حذف</button></div>)}
      </>}
    </main>
  );
}
