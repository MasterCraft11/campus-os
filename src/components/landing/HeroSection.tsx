"use client";

import React, { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Cpu } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { SectionSurface } from "@/components/brand/SectionSurface";
import { BracketLabel } from "@/components/brand/BracketLabel";
import { CornerFrame } from "@/components/brand/CornerFrame";
import { PixelGlyph } from "@/components/brand/PixelGlyphs";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { StaticPolyhedronFallback } from "@/components/three/HeroPolyhedron";

gsap.registerPlugin(useGSAP);

const HeroPolyhedron = dynamic(() => import("@/components/three/HeroPolyhedron"), {
  ssr: false,
  loading: () => <StaticPolyhedronFallback />,
});

const ROLE_ROTATION_TAGS = [
  "STUDENT • PRIORITY",
  "FACULTY • ATTENDANCE",
  "ADMIN • ENROLMENT",
];

export function HeroSection() {
  const router = useRouter();
  const { animationsEnabled, t } = useAppPreferences();
  const [roleIdx, setRoleIdx] = useState(0);
  const [hoveringFace, setHoveringFace] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const xToRef = useRef<gsap.QuickToFunc | null>(null);
  const yToRef = useRef<gsap.QuickToFunc | null>(null);

  // Kinetic hero entrance & quickTo cursor setup
  useGSAP(
    () => {
      if (tooltipRef.current) {
        xToRef.current = gsap.quickTo(tooltipRef.current, "x", {
          duration: 0.22,
          ease: "power3.out",
        });
        yToRef.current = gsap.quickTo(tooltipRef.current, "y", {
          duration: 0.22,
          ease: "power3.out",
        });
      }

      if (!animationsEnabled) {
        gsap.set(".hero-reveal", { autoAlpha: 1, y: 0 });
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.fromTo(
        ".hero-reveal",
        { y: 24, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.08 }
      );
    },
    { scope: containerRef, dependencies: [animationsEnabled], revertOnUpdate: true }
  );

  // Role bracket tag micro-transition on polyhedron rotation
  useGSAP(
    () => {
      if (!animationsEnabled) return;
      gsap.fromTo(
        ".hero-role-tag",
        { y: 6, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.25, ease: "power2.out" }
      );
    },
    { scope: containerRef, dependencies: [roleIdx, animationsEnabled], revertOnUpdate: true }
  );

  // Cursor-following label visibility tween
  useGSAP(
    () => {
      if (!tooltipRef.current) return;
      gsap.to(tooltipRef.current, {
        autoAlpha: hoveringFace ? 1 : 0,
        scale: hoveringFace ? 1 : 0.94,
        duration: animationsEnabled ? 0.18 : 0,
        ease: "power2.out",
      });
    },
    { scope: containerRef, dependencies: [hoveringFace, animationsEnabled] }
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    xToRef.current?.(e.clientX + 14);
    yToRef.current?.(e.clientY + 14);
  };

  return (
    <SectionSurface
      theme="light"
      onMouseMove={handleMouseMove}
      className="relative px-6 py-10 md:px-12 md:py-14"
    >
      <div ref={containerRef} className="mx-auto flex max-w-7xl flex-col gap-6">
        {/* Compositor-accelerated cursor-following label */}
        <div
          ref={tooltipRef}
          style={{ willChange: "transform, opacity" }}
          className="pointer-events-none invisible fixed top-0 left-0 z-50 border border-[#0D0D0D] bg-white px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0D0D0D] opacity-0 shadow-[4px_4px_0px_#0D0D0D]"
        >
          {t.hero.clickToView}
        </div>

        {/* Top Meta Row */}
        <div className="hero-reveal flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <BracketLabel variant="bracket" className="hero-role-tag text-[#0D0D0D]">
              {ROLE_ROTATION_TAGS[roleIdx] ?? "STUDENT • PRIORITY"}
            </BracketLabel>
            <BracketLabel variant="comment" className="text-[#6B7280]">
              WELCOME TO CAMPUSOS
            </BracketLabel>
          </div>
          <BracketLabel variant="code" className="text-[#6B7280]">
            <span className="font-bold text-[#0D0D0D]">missed_deadlines</span> = undefined;
          </BracketLabel>
        </div>

        {/* Center 3D Wireframe Polyhedron */}
        <div className="hero-reveal flex min-h-[340px] items-center justify-center md:min-h-[430px]">
          <HeroPolyhedron
            animationsEnabled={animationsEnabled}
            onFaceHoverChange={setHoveringFace}
            onRoleCycle={setRoleIdx}
            onFaceClick={() => router.push("/dashboard/student")}
          />
        </div>

        {/* Bottom Headline & Blurb */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="hero-reveal flex flex-col gap-4">
            <CornerFrame color="dark">
              <Cpu className="size-5 text-[#0D0D0D]" />
            </CornerFrame>
            <h1 className="max-w-xl font-display text-3xl font-bold uppercase leading-[1.05] tracking-tight md:text-5xl">
              {t.hero.headline}
            </h1>
            <PixelGlyph pattern="arch" className="text-[#0D0D0D]" />
          </div>

          <div className="hero-reveal flex max-w-sm flex-col items-start gap-4 md:items-end md:text-right">
            <p className="text-sm text-[#6B7280]">{t.hero.blurb}</p>
            <PixelGlyph pattern="v" className="text-[#0D0D0D]" />
          </div>
        </div>
      </div>
    </SectionSurface>
  );
}
