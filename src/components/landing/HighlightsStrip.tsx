"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, FolderKanban } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SectionSurface } from "@/components/brand/SectionSurface";
import { CornerFrame } from "@/components/brand/CornerFrame";
import { Button } from "@/components/ui/button";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HIGHLIGHTS = [
  {
    code: "01 // ATTENDANCE",
    title: "SUBJECT THRESHOLDS",
    role: "Student • Faculty",
    summary: "Real-time per-subject attendance tracking with automatic <75% risk alerts.",
    href: "/dashboard/student",
  },
  {
    code: "02 // PRIORITY",
    title: "PRIORITY ENGINE",
    role: "Rule-Based Scoring",
    summary: "Ranks urgent deadlines (<48h), low attendance (<75%), and exams (<7d) transparently.",
    href: "/dashboard/student",
  },
  {
    code: "03 // FEED",
    title: "ANNOUNCEMENTS",
    role: "Faculty • Admin",
    summary: "Unified academic notices across courses without scrolling through chat groups.",
    href: "/dashboard/student",
  },
];

export function HighlightsStrip() {
  const { animationsEnabled } = useAppPreferences();
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!animationsEnabled) {
        gsap.set(".highlight-card", { autoAlpha: 1, y: 0 });
        return;
      }

      gsap.fromTo(
        ".highlight-card",
        { y: 28, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.5,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    },
    { scope: containerRef, dependencies: [animationsEnabled], revertOnUpdate: true }
  );

  return (
    <SectionSurface theme="white" className="border-t border-black/10 px-6 py-14 md:px-12">
      <div ref={containerRef} className="mx-auto flex max-w-7xl flex-col gap-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <CornerFrame color="dark" size="sm">
              <FolderKanban className="size-4 text-[#0D0D0D]" />
            </CornerFrame>
            <h2 className="font-display text-2xl font-bold uppercase tracking-wide md:text-3xl">
              CORE WORKSPACES
            </h2>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/student">&gt;&gt; OPEN PORTAL</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.code}
              className={`highlight-card flex flex-col justify-between border p-6 transition-colors duration-200 ${
                idx === activeIdx
                  ? "border-[#0D0D0D] bg-[#FDFDFD]"
                  : "border-black/15 bg-white"
              }`}
            >
              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-[#3051A1]">
                  {item.code}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold uppercase">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#6B7280]">{item.summary}</p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-black/10 pt-4">
                <span className="font-mono text-[11px] text-[#6B7280]">{item.role}</span>
                <Button asChild variant="outline" size="sm">
                  <Link href={item.href}>VIEW MODULE</Link>
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Highlight previous"
            onClick={() => setActiveIdx((prev) => (prev - 1 + HIGHLIGHTS.length) % HIGHLIGHTS.length)}
            className="inline-flex size-9 items-center justify-center border border-black/20 bg-white transition-colors hover:bg-[#0D0D0D] hover:text-white"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Highlight next"
            onClick={() => setActiveIdx((prev) => (prev + 1) % HIGHLIGHTS.length)}
            className="inline-flex size-9 items-center justify-center border border-black/20 bg-white transition-colors hover:bg-[#0D0D0D] hover:text-white"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </SectionSurface>
  );
}
