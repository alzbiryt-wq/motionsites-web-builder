'use client';
import { useEffect, useRef, useState } from 'react';
import { money, Product } from '@/lib/db';

export function Garment({ p }: { p: Product }) {
  if (p.image_url) return <img src={p.image_url} alt={p.name} draggable={false} className="h-full w-full object-cover" />;
  const shirt = p.category.includes('قمصان');
  const long = p.category.includes('معاطف');
  return (
    <svg viewBox="0 0 200 280" className="h-full w-full" role="img" aria-label={p.name}>
      <path d="M100 38V24c0-8 14-8 12-18" fill="none" stroke="#C5A46D" strokeWidth="3" />
      <path d={`M72 46L34 66 14 196l26 6 16-90v${long ? 156 : 122}h88V112l16 90 26-6-20-130-38-20-28 22z`} fill={p.color} stroke="#ffffff40" />
      <path d="M72 46l28 22 28-22" fill="#f4f1ec" />
      {shirt ? <path d={`M100 68v166`} stroke="#ffffff90" strokeDasharray="2 20" strokeWidth="5" />
        : <><path d="M72 46l-8 40 36 62 36-62-8-40-28 22z" fill="#00000040" /><path d="M94 70h12l6 58-12 16-12-16z" fill="#C5A46D" /></>}
    </svg>
  );
}

export default function Ring({ items, currency, onAdd }: { items: Product[]; currency: string; onAdd: (p: Product) => void }) {
  const cards = Array.from({ length: Math.max(6, items.length) }, (_, i) => items[i % items.length]);
  const step = 360 / cards.length;
  const radius = Math.round(100 / Math.tan(Math.PI / cards.length)) + 30;
  const ring = useRef<HTMLDivElement>(null);
  const s = useRef({ angle: 0, v: 0, x: null as number | null });
  const [front, setFront] = useState(0);
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let id = 0;
    const tick = () => {
      const c = s.current;
      if (c.x === null) { c.angle += c.v + (still ? 0 : 0.12); c.v *= 0.94; }
      if (ring.current) ring.current.style.transform = `translateZ(-${radius}px) rotateY(${c.angle}deg)`;
      setFront(((Math.round(-c.angle / step) % cards.length) + cards.length) % cards.length);
      id = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(id);
  }, [radius, step, cards.length]);
  const end = () => { s.current.x = null; };
  const p = cards[front] ?? cards[0];
  return (
    <div className="w-full text-center">
      <div className="ring-view"
        onPointerDown={e => { s.current.x = e.clientX; s.current.v = 0; }}
        onPointerMove={e => { const c = s.current; if (c.x === null) return; c.v = (e.clientX - c.x) * 0.3; c.angle += c.v; c.x = e.clientX; }}
        onPointerUp={end} onPointerLeave={end} onPointerCancel={end}>
        <div ref={ring} className="ring">
          {cards.map((c, i) => <div key={i} className="card" style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}><Garment p={c} /></div>)}
        </div>
      </div>
      <p className="text-xl font-bold">{p.name}</p>
      <p className="text-[#C5A46D] mb-3">{money(p.price, currency)}</p>
      <button className="rounded-full bg-white text-[#161616] px-6 py-2" onClick={() => onAdd(p)}>أضف إلى السلة</button>
    </div>
  );
}
