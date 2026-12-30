'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, useGLTF } from '@react-three/drei';
import { Suspense, useRef } from 'react';
import type { Group } from 'three';

function Model({ url }: { url: string }) { return <primitive object={useGLTF(url).scene} />; }

function Turn({ url, color }: { url?: string | null; color: string }) {
  const g = useRef<Group>(null);
  useFrame((s, d) => { if (g.current) { g.current.rotation.y += d * 0.25; g.current.position.x = s.pointer.x * 0.15; } });
  return (
    <group ref={g}>
      <Float speed={1.5} floatIntensity={0.4} rotationIntensity={0}>
        {url ? <Model url={url} /> : (
          <mesh><cylinderGeometry args={[0.35, 0.85, 2, 48, 1, true]} /><meshStandardMaterial color={color} side={2} roughness={0.55} /></mesh>
        )}
      </Float>
    </group>
  );
}

export default function Stage({ url, color }: { url?: string | null; color: string }) {
  return (
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.4, 4.5], fov: 40 }} fallback={<p>العرض ثلاثي الأبعاد غير متاح على جهازك.</p>}>
      <ambientLight intensity={1.2} /><directionalLight position={[3, 5, 4]} intensity={2} />
      <Suspense fallback={null}><Turn url={url} color={color} /></Suspense>
      <mesh position={[0, -1.35, 0]}><cylinderGeometry args={[1.4, 1.45, 0.2, 64]} /><meshStandardMaterial color="#EAE4DA" roughness={0.3} /></mesh>
      <ContactShadows position={[0, -1.24, 0]} opacity={0.45} blur={2.5} scale={4} />
    </Canvas>
  );
}
