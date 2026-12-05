"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

function HalfPolyhedronMesh({ animationsEnabled }: { animationsEnabled: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  const { edgesGeo, vertices } = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(2.2, 1);
    const edges = new THREE.EdgesGeometry(base, 1);
    const posAttr = base.getAttribute("position");
    const unique = new Map<string, THREE.Vector3>();
    for (let i = 0; i < posAttr.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
      const key = `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`;
      if (!unique.has(key)) unique.set(key, v);
    }
    base.dispose();
    return { edgesGeo: edges, vertices: Array.from(unique.values()) };
  }, []);

  useEffect(() => {
    return () => edgesGeo.dispose();
  }, [edgesGeo]);

  useFrame((_, delta) => {
    if (!animationsEnabled || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.16;
  });

  return (
    <group ref={groupRef} position={[0, -1.65, 0]} rotation={[0.18, 0.3, 0]}>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color="#0D0D0D" transparent opacity={0.7} />
      </lineSegments>
      {vertices.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[i % 7 === 0 ? 0.05 : 0.036, 8, 8]} />
          <meshBasicMaterial color={i % 7 === 0 ? "#F4382F" : "#0D0D0D"} />
        </mesh>
      ))}
    </group>
  );
}

export default function FooterPolyhedron() {
  const { animationsEnabled } = useAppPreferences();
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  if (!webglOk || !animationsEnabled) {
    return (
      <svg viewBox="0 0 360 160" fill="none" aria-hidden="true" className="h-44 w-80 opacity-85">
        <polygon points="180,14 115,52 95,120 265,120 245,52" stroke="#0D0D0D" strokeWidth="1" />
        <line x1="180" y1="14" x2="180" y2="95" stroke="#0D0D0D" strokeWidth="1" />
        <line x1="115" y1="52" x2="180" y2="95" stroke="#0D0D0D" strokeWidth="1" />
        <line x1="245" y1="52" x2="180" y2="95" stroke="#0D0D0D" strokeWidth="1" />
        <circle cx="180" cy="14" r="3" fill="#0D0D0D" />
        <circle cx="245" cy="52" r="3" fill="#F4382F" />
        <circle cx="180" cy="95" r="3.5" fill="#0D0D0D" />
      </svg>
    );
  }

  return (
    <div className="h-44 w-full max-w-md">
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0.2, 4.2], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <HalfPolyhedronMesh animationsEnabled={animationsEnabled} />
      </Canvas>
    </div>
  );
}
