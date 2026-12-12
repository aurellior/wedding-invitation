"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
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

const COVER_BOKEH = [
  { id: 1, left: "16%", top: "24%", size: 5, duration: 6.5, delay: 0.2 },
  { id: 2, left: "80%", top: "28%", size: 4, duration: 7.2, delay: 0.9 },
  { id: 3, left: "26%", top: "68%", size: 6, duration: 8.0, delay: 1.4 },
  { id: 4, left: "74%", top: "64%", size: 5, duration: 6.8, delay: 0.5 },
  { id: 5, left: "52%", top: "18%", size: 4, duration: 7.6, delay: 1.8 },
];

export function forceScrollTop(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  const html = document.documentElement;
  const prevScrollBehavior = html.style.scrollBehavior;

  html.style.scrollBehavior = "auto";
  try {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  } catch {
    window.scrollTo(0, 0);
  }
  html.scrollTop = 0;
  document.body.scrollTop = 0;
  html.style.scrollBehavior = prevScrollBehavior;
}

export default function CoverOverlay({
  guestName,
  isOpened,
  onOpenInvitation,
  config = DEFAULT_WEDDING_CONFIG,
}: CoverOverlayProps) {
  const [isClicked, setIsClicked] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    let rafId: number | null = null;

    if (!isOpened) {
      forceScrollTop();
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      rafId = window.requestAnimationFrame(() => {
        forceScrollTop();
      });
    } else {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      forceScrollTop();
      rafId = window.requestAnimationFrame(() => {
        forceScrollTop();
      });
    }

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isOpened]);

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      }
    };
  }, []);

  const handleOpenClick = () => {
    if (isClicked || isOpened) return;

    forceScrollTop();

    // Dispatch custom window event so AudioController can unlock & start audio within user gesture
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("wedding:unlock-audio"));
    }

    setIsClicked(true);
    // Open immediately so the 2.5D hero camera pullback starts simultaneously behind the dissolving veil
    onOpenInvitation();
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
              duration: prefersReducedMotion ? 0.25 : 0.65,
              ease: [0.22, 1, 0.36, 1],
            },
          }}
          className={`fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden bg-[#ECE8DF] font-cover-body text-[#3B4324] ${
            isClicked ? "pointer-events-none" : ""
          }`}
        >
          {/* Mobile-Frame Matched-World Cover Container */}
          <motion.main
            initial={{ scale: 1 }}
            exit={{
              scale: prefersReducedMotion ? 1 : 1.045,
              transition: {
                duration: prefersReducedMotion ? 0.25 : 0.65,
                ease: [0.22, 1, 0.36, 1],
              },
            }}
            className="relative mx-auto flex h-full w-full max-w-md items-stretch justify-center overflow-hidden bg-[#F5F3EE] shadow-[0_0_50px_rgba(58,74,28,0.12)]"
          >
            {/* Matched-world Watercolor Backdrop (matches starting scale of IntroHeroSection behind it) */}
            {/* Mosque pinnacle in Artboard 1.webp sits at ~47.1% X (slightly left of 50%); anchor 47.1% X to viewport center */}
            <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/Artboard%201.webp"
                alt=""
                width={1080}
                height={1920}
                fetchPriority="high"
                style={{
                  width: "max(108%, 56.25vh)",
                  transform: "translate(-47.1%, -85%) scale(1.04)",
                  transformOrigin: "47.1% 85%",
                }}
                className="pointer-events-none absolute left-1/2 top-[85%] h-auto w-[108%] max-w-none select-none"
              />

              {/* Dreamy luminous center haze so cover typography floats effortlessly */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse 84% 62% at 50% 48%, rgba(251, 249, 244, 0.86) 0%, rgba(251, 249, 244, 0.56) 52%, rgba(251, 249, 244, 0.16) 100%)",
                }}
              />

              {/* Subtle floating sunlight bokeh on cover */}
              {!prefersReducedMotion &&
                COVER_BOKEH.map((dot) => (
                  <motion.span
                    key={dot.id}
                    aria-hidden="true"
                    style={{
                      left: dot.left,
                      top: dot.top,
                      width: dot.size,
                      height: dot.size,
                    }}
                    animate={{
                      y: [0, -18, 0],
                      opacity: [0.18, 0.65, 0.18],
                      scale: [0.9, 1.25, 0.9],
                    }}
                    transition={{
                      duration: dot.duration,
                      delay: dot.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="pointer-events-none absolute rounded-full bg-[#FFFDF7] shadow-[0_0_10px_rgba(255,253,245,0.9)]"
                  />
                ))}
            </div>

            {/* Centered Cover Typography & Pill CTA */}
            <motion.section
              aria-label="Sampul Undangan"
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: prefersReducedMotion ? 0 : -14,
                scale: prefersReducedMotion ? 1 : 0.97,
                transition: {
                  duration: 0.32,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
              transition={{
                duration: 0.75,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative z-20 flex w-full flex-col items-center justify-center px-8 py-12 text-center"
            >
              <div className="flex flex-col items-center gap-3.5">
                <motion.span
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.08 }}
                  className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[2.4px] text-[#534E40]"
                >
                  UNDANGAN PERNIKAHAN
                </motion.span>

                <motion.h1
                  initial={{
                    opacity: 0,
                    y: prefersReducedMotion ? 0 : 10,
                    scale: prefersReducedMotion ? 1 : 0.97,
                  }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.75, delay: 0.18 }}
                  className="font-cover-display text-[46px] font-normal leading-[1.18] tracking-normal text-[#3B4324] text-balance"
                >
                  {coupleTitle}
                </motion.h1>

                <motion.div
                  initial={{ opacity: 0, scaleX: 0.4 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.65, delay: 0.28 }}
                  className="flex items-center gap-2.5"
                >
                  <span className="h-px w-8 bg-[#8B9375]/60" />
                  <p className="font-cover-headline text-[17px] font-semibold leading-[24px] tracking-[1.4px] text-[#3B4324] tabular-nums">
                    {config.couple.shortDate}
                  </p>
                  <span className="h-px w-8 bg-[#8B9375]/60" />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.34 }}
                  className="mt-3 flex flex-col items-center gap-1"
                >
                  <p className="max-w-[270px] font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40] text-pretty">
                    Acara kami akan lebih khidmat dengan kehadiran Anda
                  </p>
                  <p
                    className="mt-1 font-cover-headline text-[20px] font-semibold italic leading-[26px] tracking-[0.25px] text-[#3B4324]"
                    title={guestName}
                  >
                    {truncateText(guestName, 28)}
                  </p>
                  <p className="mt-0.5 max-w-[260px] font-cover-body text-[10px] italic leading-[15px] tracking-[0.15px] text-[#534E40]/75 text-pretty">
                    Mohon maaf jika terdapat kesalahan dalam penulisan nama dan gelar
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.44 }}
                  className="pt-3"
                >
                  <button
                    type="button"
                    onClick={handleOpenClick}
                    className="group inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-[#5D7035] via-[#475825] to-[#3A4A1C] px-8 py-3 font-cover-body text-[13px] font-bold uppercase leading-[20px] tracking-[1.2px] text-white shadow-[0_10px_24px_rgba(58,74,28,0.24)] ring-1 ring-white/25 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(58,74,28,0.32)] active:translate-y-0 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A1C]"
                  >
                    <MailOpen
                      className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-6"
                      aria-hidden="true"
                    />
                    <span>Buka Undangan</span>
                  </button>
                </motion.div>
              </div>
            </motion.section>
          </motion.main>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
