"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eye, ArrowLeft } from "lucide-react";
import CoverOverlay, {
  forceScrollTop,
} from "@/components/invitation/CoverOverlay";
import IntroHeroSection from "@/components/invitation/IntroHeroSection";
import AudioController from "@/components/invitation/AudioController";
import { ScrollProgressBar } from "@/components/invitation/ScrollReveal";
import {
  DEFAULT_WEDDING_CONFIG,
  type WeddingContentConfig,
} from "@/lib/config/wedding-config";
import type { GuestCategory } from "@/types/wedding";

export interface InvitationClientShellProps {
  guestName: string;
  guestCategory?: GuestCategory | null;
  isRegistered?: boolean;
  isPreviewMode?: boolean;
  config?: WeddingContentConfig;
  children: React.ReactNode;
}

export default function InvitationClientShell({
  guestName,
  guestCategory,
  isRegistered = false,
  isPreviewMode = false,
  config = DEFAULT_WEDDING_CONFIG,
  children,
}: InvitationClientShellProps) {
  const [isCoverOpen, setIsCoverOpen] = useState<boolean>(false);
  const isCoverOpenRef = useRef<boolean>(isCoverOpen);

  useEffect(() => {
    isCoverOpenRef.current = isCoverOpen;
  }, [isCoverOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const previousScrollRestoration =
      "scrollRestoration" in window.history
        ? window.history.scrollRestoration
        : null;

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    let rafId: number | null = null;

    if (!isCoverOpenRef.current) {
      forceScrollTop();
      rafId = window.requestAnimationFrame(() => {
        if (!isCoverOpenRef.current) {
          forceScrollTop();
        }
      });
    }

    const handlePageShow = () => {
      if (!isCoverOpenRef.current) {
        forceScrollTop();
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
        }
        rafId = window.requestAnimationFrame(() => {
          if (!isCoverOpenRef.current) {
            forceScrollTop();
          }
        });
      }
    };

    const handleBeforeUnload = () => {
      forceScrollTop();
    };

    window.addEventListener("pageshow", handlePageShow);
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pageshow", handlePageShow);
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (
        previousScrollRestoration !== null &&
        "scrollRestoration" in window.history
      ) {
        window.history.scrollRestoration = previousScrollRestoration;
      }
    };
  }, []);

  const handleOpenInvitation = () => {
    forceScrollTop();
    isCoverOpenRef.current = true;
    setIsCoverOpen(true);
  };

  return (
    <div className="min-h-screen w-full bg-[#ECE8DF] font-cover-body text-[#3B4324]">
      <div className="relative mx-auto min-h-screen w-full max-w-md overflow-x-clip bg-[#FBF9F4] shadow-[0_0_50px_rgba(58,74,28,0.12)]">
        {/* Floating Admin Preview Indicator Banner */}
        {isPreviewMode && (
          <div className="pointer-events-none fixed top-3 left-1/2 z-[60] flex w-full max-w-md -translate-x-1/2 justify-center px-3">
            <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-[#C6C8B9]/60 bg-[#3A4A1C]/95 px-4 py-1.5 text-[11px] font-medium text-white shadow-lg backdrop-blur-md">
              <span className="inline-flex items-center gap-1.5 text-[#D6EAAC]">
                <Eye className="h-3.5 w-3.5 text-[#D6EAAC]" />
                <span>Mode Preview Admin</span>
              </span>
              <span className="text-white/35">•</span>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-white/90 underline-offset-2 hover:text-[#D6EAAC] hover:underline"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>Ke Back-Office</span>
              </Link>
            </div>
          </div>
        )}

        {/* Full-Screen Matched-World Cover Overlay (Mobile-Only Frame) */}
        <CoverOverlay
          guestName={guestName}
          guestCategory={guestCategory}
          isRegistered={isRegistered}
          isOpened={isCoverOpen}
          onOpenInvitation={handleOpenInvitation}
          config={config}
        />

        {/* Delicate Top Scroll Progress Indicator (Active after cover opens) */}
        <ScrollProgressBar visible={isCoverOpen} />

        {/* Cinematic 2.5D Pullback Intro Hero (Triggers when cover dissolves) */}
        <IntroHeroSection isOpened={isCoverOpen} config={config} />

        {/* Main Invitation Content */}
        <div>{children}</div>

        {/* Floating Audio Controller (Docked inside Mobile Frame) */}
        <AudioController isOpened={isCoverOpen} audioConfig={config.audio} />
      </div>
    </div>
  );
}
