"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MailOpen } from "lucide-react";
import {
  DEFAULT_WEDDING_CONFIG,
  type WeddingContentConfig,
} from "@/lib/config/wedding-config";
import { truncateText } from "@/lib/utils/format";
import type { GuestCategory } from "@/types/wedding";

export interface CoverOverlayProps {
  guestName: string;
  guestCategory?: GuestCategory | null;
  isRegistered?: boolean;
  isOpened: boolean;
  onOpenInvitation: () => void;
  config?: WeddingContentConfig;
}

export default function CoverOverlay({
  guestName,
  isOpened,
  onOpenInvitation,
  config = DEFAULT_WEDDING_CONFIG,
}: CoverOverlayProps) {
  const [isOpening, setIsOpening] = useState(false);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isOpened) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpened]);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) {
        clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const handleOpenClick = () => {
    if (isOpening) return;

    // Dispatch custom window event so AudioController can unlock & start audio within user gesture
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("wedding:unlock-audio"));
    }

    setIsOpening(true);
    openTimerRef.current = setTimeout(() => {
      onOpenInvitation();
    }, 950);
  };

  const coupleTitle = `${config.couple.groom.nickname} & ${config.couple.bride.nickname}`;

  return (
    <AnimatePresence>
      {!isOpened && (
        <motion.div
          key="wedding-cover-overlay"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: 0.35,
              ease: [0.2, 0, 0, 1],
            },
          }}
          className={`fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden font-cover-body text-[#1B1C19] ${
            isOpening ? "pointer-events-none" : ""
          }`}
        >
          {/* Backdrop for wide desktop screens outside the max-w-md gatefold card */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 1 }}
            animate={{ opacity: isOpening ? 0 : 1 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 bg-[#ECE8DF]"
          />

          {/* Gatefold Cover Container (Mobile-first max-w-md centered) */}
          <main className="relative mx-auto flex h-full w-full max-w-md items-stretch justify-center overflow-hidden shadow-[0_0_50px_rgba(28,43,36,0.12)]">
            {/* Left Gatefold Panel (Left 50% of Watercolor Cover) */}
            <motion.div
              aria-hidden="true"
              initial={{ x: "0%" }}
              animate={{ x: isOpening ? "-100%" : "0%" }}
              transition={{
                duration: 0.9,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 h-full w-1/2 overflow-hidden border-r border-[#C4C8BD]/60 bg-[#FBF9F4]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/gatefold_couple_cover.jpg"
                alt="Ilustrasi cat air mempelai sisi kiri"
                className="pointer-events-none absolute top-0 left-0 h-full object-cover object-center"
                style={{ width: "200%", maxWidth: "none" }}
              />
            </motion.div>

            {/* Right Gatefold Panel (Right 50% of Watercolor Cover) */}
            <motion.div
              aria-hidden="true"
              initial={{ x: "0%" }}
              animate={{ x: isOpening ? "100%" : "0%" }}
              transition={{
                duration: 0.9,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 h-full w-1/2 overflow-hidden border-l border-[#C4C8BD]/60 bg-[#FBF9F4]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/gatefold_couple_cover.jpg"
                alt="Ilustrasi cat air mempelai sisi kanan"
                className="pointer-events-none absolute top-0 right-0 h-full object-cover object-center"
                style={{ width: "200%", maxWidth: "none" }}
              />
            </motion.div>

            {/* Top Couple Names & Bottom Open Invitation Action */}
            <motion.div
              initial={{ opacity: 1 }}
              animate={{ opacity: isOpening ? 0 : 1 }}
              transition={{
                duration: 0.3,
                ease: [0.2, 0, 0, 1],
              }}
              className={`absolute inset-0 z-20 flex flex-col items-center justify-between px-6 py-8 text-center ${
                isOpening ? "pointer-events-none" : ""
              }`}
            >
              {/* Top Header */}
              <div className="flex flex-col items-center gap-1 pt-4">
                <span className="text-[12px] font-semibold uppercase leading-[16px] tracking-widest text-[#374A2C]">
                  Undangan Pernikahan
                </span>
                <h1 className="font-cover-display text-[32px] font-semibold italic leading-[38px] tracking-[-0.25px] text-[#1B1C19] text-balance">
                  {coupleTitle}
                </h1>
                <p className="font-cover-mono text-[14px] font-medium leading-[20px] tracking-[0.25px] text-[#444840] tabular-nums">
                  {config.couple.shortDate}
                </p>
              </div>

              {/* Bottom Guest & CTA Card */}
              <div className="flex w-full max-w-xs flex-col items-center gap-2 rounded-[24px] border border-[#C4C8BD] bg-[#FFFFFF]/95 px-6 py-4 shadow-sm">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[14px] leading-[22px] tracking-[0.15px] text-[#444840] text-pretty">
                    Acara kami akan lebih khidmat dengan kehadiran
                  </span>
                  <p
                    className="font-cover-display text-[18px] font-semibold leading-[24px] text-[#1B1C19]"
                    title={guestName}
                  >
                    {truncateText(guestName, 24)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenClick}
                  className="mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#374A2C] px-6 py-4 text-[14px] font-semibold leading-[20px] tracking-[0.25px] text-[#FFFFFF] transition-colors duration-150 ease-out hover:bg-[#4E6242] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#374A2C]"
                >
                  <MailOpen className="h-[18px] w-[18px]" aria-hidden="true" />
                  <span>Buka Undangan</span>
                </button>
              </div>
            </motion.div>
          </main>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
