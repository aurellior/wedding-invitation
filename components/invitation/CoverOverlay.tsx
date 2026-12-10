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
    }, 700);
  };

  const coupleTitle = `${config.couple.bride.nickname} & ${config.couple.groom.nickname}`;

  return (
    <AnimatePresence>
      {!isOpened && (
        <motion.div
          key="wedding-cover-overlay"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: {
              duration: 0.3,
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
          <main className="relative mx-auto flex h-full w-full max-w-md items-stretch justify-center overflow-hidden bg-[#FBF9F4] shadow-[0_0_50px_rgba(28,43,36,0.12)]">
            {/* Left Split Invitation Door */}
            <motion.div
              aria-hidden="true"
              initial={{ x: "0%" }}
              animate={{ x: isOpening ? "-100%" : "0%" }}
              transition={{
                duration: 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 h-full w-1/2 overflow-hidden border-r border-[#C6C8B9]/40 bg-[#F0EEE9]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/Artboard%201.png"
                alt=""
                className="pointer-events-none absolute inset-y-0 left-0 h-full w-[200%] max-w-none object-fill"
              />
            </motion.div>

            {/* Right Split Invitation Door */}
            <motion.div
              aria-hidden="true"
              initial={{ x: "0%" }}
              animate={{ x: isOpening ? "100%" : "0%" }}
              transition={{
                duration: 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 h-full w-1/2 overflow-hidden border-l border-[#C6C8B9]/40 bg-[#F0EEE9]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/Artboard%201.png"
                alt=""
                className="pointer-events-none absolute inset-y-0 right-0 h-full w-[200%] max-w-none object-fill"
              />
            </motion.div>

            {/* Centered Cover Content Overlay */}
            <motion.section
              aria-label="Sampul Undangan"
              initial={{ opacity: 1 }}
              animate={{ opacity: isOpening ? 0 : 1 }}
              transition={{
                duration: 0.3,
                ease: [0.2, 0, 0, 1],
              }}
              className={`absolute inset-0 z-20 flex flex-col items-center justify-center px-6 py-12 text-center ${
                isOpening ? "pointer-events-none" : ""
              }`}
            >
              <div className="flex flex-col items-center gap-4">
                <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#45483D]">
                  UNDANGAN PERNIKAHAN
                </span>

                <h1 className="font-cover-display text-[36px] font-normal leading-[44px] tracking-normal text-[#1B1C19] text-balance">
                  {coupleTitle}
                </h1>

                <p className="font-cover-headline text-[18px] font-semibold leading-[24px] tracking-[0.25px] text-[#1B1C19] tabular-nums">
                  {config.couple.shortDate}
                </p>

                <div className="flex flex-col items-center gap-1 pt-1">
                  <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#45483D] text-pretty">
                    Acara kami akan lebih khidmat dengan kehadiran
                  </p>
                  <p
                    className="font-cover-headline text-[18px] font-semibold italic leading-[24px] tracking-[0.25px] text-[#1B1C19]"
                    title={guestName}
                  >
                    {truncateText(guestName, 28)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenClick}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3A4A1C] px-8 py-2.5 font-cover-body text-[14px] font-bold leading-[20px] tracking-[0.5px] text-white transition-all duration-150 ease-out hover:opacity-90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A1C]"
                >
                  <MailOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Buka Undangan</span>
                </button>
              </div>
            </motion.section>
          </main>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
