"use client";

import React, { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { SectionSurface } from "@/components/brand/SectionSurface";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

gsap.registerPlugin(useGSAP);

/**
 * Kinetic identity marquee band matching 00:36-00:40 in screen recording.mp4.
 * Runs continuous linear GSAP loop (`ease: "none"`) and stops cleanly when Animations OFF.
 */
export function MarqueeBand() {
  const { animationsEnabled } = useAppPreferences();
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!animationsEnabled) {
        gsap.set(".marquee-track", { xPercent: 0 });
        return;
      }

      gsap.to(".marquee-track", {
        xPercent: -50,
        duration: 24,
        ease: "none",
        repeat: -1,
      });
    },
    { scope: containerRef, dependencies: [animationsEnabled], revertOnUpdate: true }
  );

  return (
    <SectionSurface theme="white" className="border-t border-black/10 py-20">
      <div ref={containerRef} className="relative flex items-center justify-center overflow-hidden">
        {/* Background ghost marquee text */}
        <div
          aria-hidden="true"
          style={{ willChange: "transform" }}
          className="marquee-track flex w-max gap-12 whitespace-nowrap font-display text-5xl font-bold uppercase tracking-widest text-black/[0.06] md:text-7xl"
        >
          <span>CAMPUSOS • ATTENDANCE • DEADLINES • CLARITY •</span>
          <span>CAMPUSOS • ATTENDANCE • DEADLINES • CLARITY •</span>
        </div>

        {/* Center framed title */}
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <div className="relative border-x border-black/20 bg-white/90 px-8 py-4 text-center">
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide md:text-4xl">
              ACADEMIC PRIORITY
              <br />
              ENGINE
            </h2>
          </div>
        </div>
      </div>
    </SectionSurface>
  );
}
