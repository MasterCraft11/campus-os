"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

export interface HeroPolyhedronProps {
  animationsEnabled: boolean;
  onFaceHoverChange: (hovering: boolean) => void;
  onRoleCycle: (roleIdx: number) => void;
  onFaceClick: () => void;
}

/**
 * Generates a lightweight CanvasTexture representing the live Priority panel
 * mapped onto one featured face of the wireframe polyhedron.
 */
function createPriorityFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#304FBB";
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = "#0D0D0D";
    ctx.fillRect(48, 48, 416, 416);

    ctx.strokeStyle = "#6795FF";
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 416, 416);

    ctx.textAlign = "center";

    ctx.fillStyle = "#EE3834";
    ctx.fillRect(156, 92, 200, 34);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 18px monospace";
    ctx.fillText("HIGH // 18H", 256, 115);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText("PRIORITY ENGINE", 256, 174);

    ctx.fillStyle = "#9CA3AF";
    ctx.font = "19px monospace";
    ctx.fillText("01 CS501 OS LAB", 256, 224);
    ctx.fillText("02 ATTENDANCE 68%", 256, 260);
    ctx.fillText("03 DBMS EXAM 5D", 256, 296);

    ctx.fillStyle = "#EE3834";
    ctx.fillRect(116, 336, 280, 54);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 19px monospace";
    ctx.fillText(">> VIEW PRIORITIES", 256, 369);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function PolyhedronMesh({
  animationsEnabled,
  onFaceHoverChange,
  onRoleCycle,
  onFaceClick,
}: HeroPolyhedronProps) {
  const groupRef = useRef<THREE.Group>(null);
  const velocityRef = useRef({ x: 0.002, y: 0.004 });
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const lastSegmentRef = useRef(0);

  const { edgesGeo, blackVertices, redVertices, faceTexture } = useMemo(() => {
    const base = new THREE.IcosahedronGeometry(2.05, 1);
    const edges = new THREE.EdgesGeometry(base, 1);

    const posAttr = base.getAttribute("position");
    const unique = new Map<string, THREE.Vector3>();
    for (let i = 0; i < posAttr.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
      const key = `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`;
      if (!unique.has(key)) unique.set(key, v);
    }

    const pts = Array.from(unique.values());
    const black: THREE.Vector3[] = [];
    const red: THREE.Vector3[] = [];
    pts.forEach((p, idx) => {
      if (idx % 6 === 0) red.push(p);
      else black.push(p);
    });

    base.dispose();
    return {
      edgesGeo: edges,
      blackVertices: black,
      redVertices: red,
      faceTexture: createPriorityFaceTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      edgesGeo.dispose();
      faceTexture.dispose();
    };
  }, [edgesGeo, faceTexture]);

  useFrame((_, delta) => {
    const grp = groupRef.current;
    if (!grp) return;

    if (!dragRef.current.active) {
      const targetIdleY = animationsEnabled ? 0.0035 : 0;
      const targetIdleX = animationsEnabled ? 0.001 : 0;
      velocityRef.current.x = THREE.MathUtils.lerp(velocityRef.current.x, targetIdleX, 0.05);
      velocityRef.current.y = THREE.MathUtils.lerp(velocityRef.current.y, targetIdleY, 0.05);

      const scale = Math.min(delta * 60, 2);
      grp.rotation.x += velocityRef.current.x * scale;
      grp.rotation.y += velocityRef.current.y * scale;
    }

    const normalizedY = ((grp.rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const segment = Math.floor((normalizedY / (Math.PI * 2)) * 3) % 3;
    if (segment !== lastSegmentRef.current) {
      lastSegmentRef.current = segment;
      onRoleCycle(segment);
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    (e.target as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
  };

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!dragRef.current.active || !groupRef.current) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;

      groupRef.current.rotation.y += dx * 0.008;
      groupRef.current.rotation.x += dy * 0.008;
      velocityRef.current = { x: dy * 0.005, y: dx * 0.005 };
    };

    const handleUp = () => {
      dragRef.current.active = false;
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, []);

  return (
    <group
      ref={groupRef}
      onPointerDown={handlePointerDown}
      rotation={[0.25, -0.4, 0]}
    >
      {/* Invisible drag sphere */}
      <mesh>
        <sphereGeometry args={[2.05, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Wireframe edges */}
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color="#0D0D0D" transparent opacity={0.78} />
      </lineSegments>

      {/* Black vertices */}
      {blackVertices.map((pos, i) => (
        <mesh key={`b-${i}`} position={pos}>
          <sphereGeometry args={[0.042, 8, 8]} />
          <meshBasicMaterial color="#0D0D0D" />
        </mesh>
      ))}

      {/* Red accent vertices */}
      {redVertices.map((pos, i) => (
        <mesh key={`r-${i}`} position={pos}>
          <sphereGeometry args={[0.056, 8, 8]} />
          <meshBasicMaterial color="#F4382F" />
        </mesh>
      ))}

      {/* Featured textured Priority Engine preview face */}
      <mesh
        position={[0, 0.25, 1.88]}
        rotation={[-0.12, 0, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          onFaceHoverChange(true);
        }}
        onPointerOut={() => onFaceHoverChange(false)}
        onClick={(e) => {
          e.stopPropagation();
          onFaceClick();
        }}
      >
        <circleGeometry args={[0.92, 6]} />
        <meshBasicMaterial map={faceTexture} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function StaticPolyhedronFallback({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open CampusOS Portal"
      className="group relative flex size-72 items-center justify-center md:size-96"
    >
      <svg viewBox="0 0 320 320" fill="none" className="size-full">
        <polygon points="160,24 265,86 285,198 205,286 115,286 35,198 55,86" stroke="#0D0D0D" strokeWidth="1.2" />
        <polygon points="160,64 230,115 210,210 110,210 90,115" stroke="#0D0D0D" strokeWidth="1" />
        <polygon points="160,92 212,130 192,196 128,196 108,130" fill="#304FBB" stroke="#0D0D0D" strokeWidth="1.5" />
        <text x="160" y="152" textAnchor="middle" fill="#FFFFFF" fontFamily="monospace" fontWeight="bold" fontSize="13">
          PRIORITY
        </text>
        <text x="160" y="170" textAnchor="middle" fill="#FA4654" fontFamily="monospace" fontWeight="bold" fontSize="11">
          ENGINE V1
        </text>
        <line x1="160" y1="24" x2="160" y2="64" stroke="#0D0D0D" strokeWidth="1" />
        <line x1="265" y1="86" x2="230" y2="115" stroke="#0D0D0D" strokeWidth="1" />
        <line x1="55" y1="86" x2="90" y2="115" stroke="#0D0D0D" strokeWidth="1" />
        <line x1="205" y1="286" x2="210" y2="210" stroke="#0D0D0D" strokeWidth="1" />
        <line x1="115" y1="286" x2="110" y2="210" stroke="#0D0D0D" strokeWidth="1" />
        <circle cx="160" cy="24" r="4" fill="#0D0D0D" />
        <circle cx="230" cy="115" r="4.5" fill="#F4382F" />
        <circle cx="90" cy="115" r="4.5" fill="#F4382F" />
        <circle cx="210" cy="210" r="4" fill="#0D0D0D" />
        <circle cx="110" cy="210" r="4" fill="#0D0D0D" />
      </svg>
    </button>
  );
}

export default function HeroPolyhedron(props: HeroPolyhedronProps) {
  const [webglOk, setWebglOk] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    try {
      const testCanvas = document.createElement("canvas");
      const gl = testCanvas.getContext("webgl") || testCanvas.getContext("experimental-webgl");
      if (!gl) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  if (!webglOk || isMobile || !props.animationsEnabled) {
    return <StaticPolyhedronFallback onClick={props.onFaceClick} />;
  }

  return (
    <div className="h-[340px] w-full max-w-[460px] cursor-grab active:cursor-grabbing md:h-[430px]">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.4], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <PolyhedronMesh {...props} />
      </Canvas>
    </div>
  );
}
