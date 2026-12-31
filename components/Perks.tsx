'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Group } from 'three';

const gold = <meshStandardMaterial color="#d9b676" metalness={0.65} roughness={0.28} />;
function Spin({ x, children }: { x: number; children: React.ReactNode }) {
  const g = useRef<Group>(null);
  useFrame(({ clock, viewport }) => {
    if (!g.current) return;
    g.current.position.x = x * viewport.width / 3;
    g.current.scale.setScalar(Math.min(1, viewport.width / 5));
    g.current.rotation.y = clock.elapsedTime * 0.6 + x;
  });
  return <group ref={g}>{children}</group>;
}
export default function Perks() {
  return (
    <section className="rise py-8 text-center">
      <h2 className="text-2xl font-bold">لماذا نيو مودل</h2>
      <div className="h-36" dir="ltr">
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4], fov: 40 }} style={{ touchAction: 'pan-y' }}>
          <ambientLight intensity={1.4} /><directionalLight position={[2, 3, 4]} intensity={3} />
          <Spin x={1}>{[0, 1, 2].map(i => <mesh key={i} rotation={[0, i * Math.PI / 3, 0]}><torusGeometry args={[0.65, 0.03, 10, 64]} />{gold}</mesh>)}<mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.65, 0.03, 10, 64]} />{gold}</mesh></Spin>
          <Spin x={0}><mesh scale={[1, 0.85, 1]}><octahedronGeometry args={[0.75]} /><meshStandardMaterial color="#d9b676" metalness={0.65} roughness={0.2} flatShading /></mesh></Spin>
          <Spin x={-1}><mesh><torusKnotGeometry args={[0.42, 0.11, 100, 12]} />{gold}</mesh></Spin>
        </Canvas>
      </div>
      <div className="grid grid-cols-3 px-2 text-sm font-bold"><span>خدمة بالعربية</span><span>خامات منتقاة</span><span>طلب سهل وسريع</span></div>
    </section>
  );
}
