"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Eye, ArrowLeft } from "lucide-react";
import CoverOverlay from "@/components/invitation/CoverOverlay";
import AudioController from "@/components/invitation/AudioController";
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

  return (
    <div className="min-h-screen w-full bg-[#ECE8DF] text-[#222624]">
      <div className="relative mx-auto min-h-screen w-full max-w-md overflow-x-clip bg-[#FAF7F2] shadow-[0_0_50px_rgba(28,43,36,0.12)]">
        {/* Floating Admin Preview Indicator Banner */}
        {isPreviewMode && (
          <div className="pointer-events-none fixed top-3 left-1/2 z-[60] flex w-full max-w-md -translate-x-1/2 justify-center px-3">
            <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-[#C5A059]/60 bg-[#1C2B24]/95 px-4 py-1.5 text-[11px] font-medium text-[#FAF7F2] shadow-lg backdrop-blur-md">
              <span className="inline-flex items-center gap-1.5 text-[#E5D1A7]">
                <Eye className="h-3.5 w-3.5 text-[#C5A059]" />
                <span>Mode Preview Admin</span>
              </span>
              <span className="text-[#C5A059]/40">•</span>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-[#FAF7F2]/90 underline-offset-2 hover:text-[#E5D1A7] hover:underline"
              >
                <ArrowLeft className="h-3 w-3" />
                <span>Ke Back-Office</span>
              </Link>
            </div>
          </div>
        )}

        {/* Full-Screen Gatefold Cover Overlay (Mobile-Only Frame) */}
        <CoverOverlay
          guestName={guestName}
          guestCategory={guestCategory}
          isRegistered={isRegistered}
          isOpened={isCoverOpen}
          onOpenInvitation={() => setIsCoverOpen(true)}
          config={config}
        />

        {/* Main Invitation Content */}
        <div>{children}</div>

        {/* Floating Audio Controller (Docked inside Mobile Frame) */}
        <AudioController isOpened={isCoverOpen} audioConfig={config.audio} />
      </div>
    </div>
  );
}
