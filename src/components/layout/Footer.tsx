"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Code2, Globe, Mail } from "lucide-react";
import { CampusCrest } from "@/components/brand/CampusCrest";
import { SectionSurface } from "@/components/brand/SectionSurface";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

const FooterPolyhedron = dynamic(
  () => import("@/components/three/FooterPolyhedron"),
  { ssr: false }
);

interface FooterProps {
  polyhedronSlot?: React.ReactNode;
}

export function Footer({ polyhedronSlot }: FooterProps) {
  const { t } = useAppPreferences();

  return (
    <SectionSurface theme="white" className="border-t border-black/10 pt-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-6 md:px-12">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-6">
          <CampusCrest variant="light" />
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-6 md:gap-8">
            <Link
              href="/#modules"
              className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#0D0D0D]/80 hover:text-[#EE3834]"
            >
              {t.nav.modules}
            </Link>
            <Link
              href="/roadmap"
              className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#0D0D0D]/80 hover:text-[#EE3834]"
            >
              {t.nav.roadmap}
            </Link>
            <Link
              href="/#subjects"
              className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#0D0D0D]/80 hover:text-[#EE3834]"
            >
              {t.nav.about}
            </Link>
            <Link
              href="/dashboard/student"
              className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#0D0D0D]/80 hover:text-[#EE3834]"
            >
              {t.nav.portal}
            </Link>
          </nav>
        </div>

        {/* Split headline & contact block */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
          <div className="flex flex-col gap-3 md:col-span-7">
            <h2 className="font-display text-3xl font-bold uppercase leading-[1.05] tracking-tight md:text-5xl">
              {t.footer.headline}
            </h2>
            <p className="font-mono text-xs text-[#6B7280]">
              campus.isSynced = <span className="text-[#EE3834]">true</span>;
            </p>
          </div>

          <div className="flex flex-col gap-3 md:col-span-5 md:items-end md:text-right">
            <p className="max-w-sm text-sm text-[#6B7280]">{t.footer.blurb}</p>
            <a
              href="mailto:campusos@college.edu"
              className="font-sans text-base font-bold text-[#0D0D0D] hover:text-[#EE3834]"
            >
              campusos@college.edu
            </a>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="mailto:campusos@college.edu"
                aria-label="Email CampusOS"
                className="inline-flex size-7 items-center justify-center bg-[#0D0D0D] text-white transition-colors hover:bg-[#EE3834]"
              >
                <Mail className="size-3.5" />
              </a>
              <Link
                href="/roadmap"
                aria-label="CampusOS Roadmap"
                className="inline-flex size-7 items-center justify-center border border-[#0D0D0D] text-[#0D0D0D] transition-colors hover:bg-[#0D0D0D] hover:text-white"
              >
                <Globe className="size-3.5" />
              </Link>
              <Link
                href="/login"
                aria-label="CampusOS Portal"
                className="inline-flex size-7 items-center justify-center border border-[#0D0D0D] text-[#0D0D0D] transition-colors hover:bg-[#0D0D0D] hover:text-white"
              >
                <Code2 className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom half wireframe polyhedron slot */}
        <div className="relative flex h-44 w-full items-end justify-center overflow-hidden">
          {polyhedronSlot ?? <FooterPolyhedron />}
        </div>
      </div>
    </SectionSurface>
  );
}
