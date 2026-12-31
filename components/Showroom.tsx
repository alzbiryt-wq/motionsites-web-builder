'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, useGLTF } from '@react-three/drei';
import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Product } from '@/lib/db';

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas'); el.width = w; el.height = h;
  draw(el.getContext('2d')!);
  const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const marble = () => paint(1024, 1024, c => {
  c.fillStyle = '#eee9e2'; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 28; i++) {
    let x = Math.random() * 1024, y = Math.random() * 1024;
    c.beginPath(); c.moveTo(x, y);
    for (let j = 0; j < 14; j++) { x += 20 + Math.random() * 40; y += Math.random() * 90 - 30; c.lineTo(x, y); }
    c.strokeStyle = `rgba(120,108,96,${Math.random() * 0.22})`; c.lineWidth = Math.random() * 4; c.stroke();
  }
});
const jacket = (color: string) => paint(512, 768, c => {
  const shape = (d: string, fill: string | CanvasGradient) => { c.fillStyle = fill; c.fill(new Path2D(d)); };
  const g = c.createLinearGradient(60, 0, 450, 0);
  g.addColorStop(0, '#0006'); g.addColorStop(0.45, '#fff3'); g.addColorStop(1, '#0008');
  const body = 'M195 80L95 125C70 260 55 430 40 590L105 605L150 300L135 690Q256 725 377 690L362 300L407 605L472 590C457 430 442 260 417 125L317 80Z';
  shape(body, color); shape(body, g);
  shape('M195 80L256 390L317 80Z', '#f5f2ec');
  shape('M195 80L160 170L195 190L172 215L256 400Z', '#0005'); shape('M317 80L352 170L317 190L340 215L256 400Z', '#0005');
  shape('M240 105H272L264 135L282 330L256 370L230 330L248 135Z', '#8a6d3b');
  shape('M250 430h12v12h-12zM250 500h12v12h-12zM155 520h70v10h-70zM287 520h70v10h-70z', '#0009');
});

function Garment({ p, x, phase }: { p: Product; x: number; phase: number }) {
  const fallback = useMemo(() => jacket(p.color), [p.color]);
  const [photo, setPhoto] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    setPhoto(null);
    if (p.image_url) new THREE.TextureLoader().load(p.image_url, t => { t.colorSpace = THREE.SRGBColorSpace; setPhoto(t); });
  }, [p.image_url]);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const m = mesh.current; if (!m) return;
    const t = clock.elapsedTime + phase, pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i), hang = (1.1 - py) / 2.2;
      pos.setZ(i, Math.cos(px * 2) * 0.18 + Math.sin(py * 3 + px * 2 + t * 1.6) * 0.07 * hang);
    }
    pos.needsUpdate = true;
    m.position.y = 0.25 + Math.sin(t * 0.9) * 0.08;
    m.rotation.y = Math.sin(t * 0.45) * 0.35;
    const img = photo?.image as HTMLImageElement | undefined;
    if (img) m.scale.x = Math.min(1.3, (img.width / img.height) / (1.45 / 2.2));
  });
  return (
    <mesh ref={mesh} position={[x, 0.25, 0]}>
      <planeGeometry args={[1.45, 2.2, 24, 32]} />
      <meshBasicMaterial map={photo ?? fallback} transparent alphaTest={0.05} side={THREE.DoubleSide} />
    </mesh>
  );
}

class Safe extends Component<{ children: React.ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? null : this.props.children; }
}
function Model({ url, x }: { url: string; x: number }) {
  const { scene } = useGLTF(url);
  const fit = useMemo(() => {
    const object = scene.clone(true);
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    object.position.sub(c);
    return { object, scale: 2.3 / Math.max(size.y, size.x, 0.001) };
  }, [scene]);
  const g = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (g.current) g.current.rotation.y += d * 0.35; });
  return <group ref={g} position={[x, -0.05, 0]} scale={fit.scale}><primitive object={fit.object} /></group>;
}

function Silk({ i }: { i: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const a = (i / 9) * Math.PI * 2;
  useFrame(({ clock }) => {
    const m = mesh.current; if (!m) return;
    const t = clock.elapsedTime + i, spread = 1 + Math.min(window.scrollY / window.innerHeight, 1) * 0.8;
    const pos = m.geometry.attributes.position;
    for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(pos.getX(k) * 9 + t * 2) * 0.08);
    pos.needsUpdate = true;
    m.position.set(Math.cos(a) * 1.7 * spread, Math.sin(a) * 1.4 * spread + Math.sin(t * 0.7) * 0.15, -0.6 + Math.sin(a * 3) * 0.7);
    m.rotation.set(Math.sin(t * 0.5), t * 0.3, a);
  });
  return (
    <mesh ref={mesh}>
      <planeGeometry args={[0.5, 0.32, 12, 6]} />
      <meshStandardMaterial color={['#7b2632', '#1f3558', '#e6d8c3'][i % 3]} side={THREE.DoubleSide} metalness={0.25} roughness={0.35} />
    </mesh>
  );
}

function Scene({ items, bare }: { items: Product[]; bare: boolean }) {
  const wall = useMemo(marble, []);
  useFrame(({ camera, pointer, size }) => {
    const narrow = size.width < 600;
    const scroll = Math.min(window.scrollY / window.innerHeight, 1);
    camera.position.x += (pointer.x * 0.6 - camera.position.x) * 0.04;
    camera.position.y += (0.3 + scroll * 0.7 - camera.position.y) * 0.05;
    camera.position.z += ((narrow ? 6.2 : 5) - scroll * 1.2 - camera.position.z) * 0.05;
    camera.lookAt(0, 0, 0);
  });
  return (
    <>
      <ambientLight intensity={1.1} /><spotLight position={[0, 5, 3]} intensity={60} angle={0.6} penumbra={1} color="#ffe6bd" />
      {!bare && <>
      <mesh position={[0, 1, 2]}><cylinderGeometry args={[5, 5, 7, 64, 1, true, Math.PI * 0.65, Math.PI * 0.7]} /><meshBasicMaterial map={wall} side={THREE.BackSide} /></mesh>
      {[-1.9, 1.9].map(x => <mesh key={x} position={[x, 0.9, -2.5]}><boxGeometry args={[0.07, 4.6, 0.05]} /><meshBasicMaterial color="#ffd48a" /></mesh>)}
      <mesh position={[0, 2.35, -1]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.5, 0.04, 8, 96]} /><meshBasicMaterial color="#fff1cf" /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.56, 0]}><circleGeometry args={[7, 64]} /><meshStandardMaterial color="#cfc6b9" roughness={0.2} /></mesh>
      <mesh position={[0, -1.47, 0]}><cylinderGeometry args={[1.95, 2, 0.1, 96]} /><meshStandardMaterial color="#c5a46d" metalness={0.5} roughness={0.3} /></mesh>
      <mesh position={[0, -1.33, 0]}><cylinderGeometry args={[1.6, 1.65, 0.18, 96]} /><meshStandardMaterial map={wall} roughness={0.25} /></mesh>
      </>}
      {[...items].sort((a, b) => Number(!!(b.model_url || b.image_url)) - Number(!!(a.model_url || a.image_url))).slice(0, 2).map((p, i, all) => {
        const x = all.length < 2 ? 0 : i ? -0.75 : 0.75;
        return p.model_url
          ? <Safe key={p.id}><Suspense fallback={null}><Model url={p.model_url} x={x} /></Suspense></Safe>
          : <Garment key={p.id} p={p} x={x} phase={i * 2.3} />;
      })}
      {Array.from({ length: 9 }, (_, i) => <Silk key={i} i={i} />)}
      <ContactShadows position={[0, -1.23, 0]} opacity={0.5} blur={2.4} scale={4} />
    </>
  );
}

export default function Showroom({ items, bare = false }: { items: Product[]; bare?: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.3, 6], fov: 45 }} style={{ touchAction: 'pan-y' }} fallback={<p>العرض ثلاثي الأبعاد غير متاح على جهازك.</p>}>
      <Scene items={items} bare={bare} />
    </Canvas>
  );
}
