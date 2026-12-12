"use client";

import React, { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import {
  DEFAULT_WEDDING_CONFIG,
  type WeddingContentConfig,
} from "@/lib/config/wedding-config";
import { useIsLowEndDevice } from "@/lib/utils/device-performance";

export interface IntroHeroSectionProps {
  isOpened: boolean;
  config?: WeddingContentConfig;
}

const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const AMBIENT_BOKEH = [
  { id: 1, left: "14%", top: "74%", size: 5, duration: 7.4, delay: 0.2, driftX: 12 },
  { id: 2, left: "26%", top: "62%", size: 7, duration: 8.8, delay: 0.6, driftX: -10 },
  { id: 3, left: "42%", top: "78%", size: 4, duration: 6.9, delay: 0.9, driftX: 8 },
  { id: 4, left: "58%", top: "68%", size: 6, duration: 8.2, delay: 0.4, driftX: -14 },
  { id: 5, left: "76%", top: "72%", size: 5, duration: 7.8, delay: 1.1, driftX: 10 },
  { id: 6, left: "86%", top: "54%", size: 4, duration: 9.1, delay: 0.7, driftX: -9 },
  { id: 7, left: "20%", top: "38%", size: 5, duration: 8.5, delay: 1.4, driftX: 11 },
  { id: 8, left: "66%", top: "34%", size: 6, duration: 7.6, delay: 0.3, driftX: -12 },
  { id: 9, left: "48%", top: "24%", size: 4, duration: 9.4, delay: 1.7, driftX: 9 },
  { id: 10, left: "34%", top: "48%", size: 5, duration: 8.0, delay: 1.2, driftX: -8 },
];

function DelicateButterfly({
  wingColor = "#A8B288",
  accentColor = "#E6DCBD",
  size = 30,
  flapDuration = 0.28,
  isActive = true,
}: {
  wingColor?: string;
  accentColor?: string;
  size?: number;
  flapDuration?: number;
  isActive?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      {/* Left wing */}
      <motion.g
        style={{ originX: "24px", originY: "24px" }}
        animate={isActive ? { scaleX: [1, 0.24, 1] } : { scaleX: 1 }}
        transition={
          isActive
            ? {
                duration: flapDuration,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : { duration: 0.2 }
        }
      >
        <path
          d="M23.5 23C19 14 9 9.5 6.5 16.5C4.5 22 13 26.5 22 25.5C15 27.5 11.5 34 16 37C19.5 39 23 32.5 23.5 26.5Z"
          fill={wingColor}
          fillOpacity="0.72"
        />
        <path
          d="M22.5 22.5C18.5 16.5 12 13.5 10.5 17.5C9.5 20.5 15 23.5 21 23.5Z"
          fill={accentColor}
          fillOpacity="0.65"
        />
      </motion.g>

      {/* Right wing */}
      <motion.g
        style={{ originX: "24px", originY: "24px" }}
        animate={isActive ? { scaleX: [1, 0.24, 1] } : { scaleX: 1 }}
        transition={
          isActive
            ? {
                duration: flapDuration,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : { duration: 0.2 }
        }
      >
        <path
          d="M24.5 23C29 14 39 9.5 41.5 16.5C43.5 22 35 26.5 26 25.5C33 27.5 36.5 34 32 37C28.5 39 25 32.5 24.5 26.5Z"
          fill={wingColor}
          fillOpacity="0.72"
        />
        <path
          d="M25.5 22.5C29.5 16.5 36 13.5 37.5 17.5C38.5 20.5 33 23.5 27 23.5Z"
          fill={accentColor}
          fillOpacity="0.65"
        />
      </motion.g>

      {/* Slender body */}
      <rect
        x="23.2"
        y="17"
        width="1.6"
        height="13"
        rx="0.8"
        fill="#5C6643"
        fillOpacity="0.75"
      />
    </svg>
  );
}

function DistantBird({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size * 0.55}
      viewBox="0 0 28 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 10C6.5 3.5 11.5 4.5 14 10C16.5 4.5 21.5 3.5 26 10"
        stroke="#6B7455"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.48"
      />
    </svg>
  );
}

export default function IntroHeroSection({
  isOpened,
  config = DEFAULT_WEDDING_CONFIG,
}: IntroHeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const isHeroInView = useInView(heroRef, { margin: "100px 0px" });
  const prefersReducedMotion = useReducedMotion();
  const isLowEndDevice = useIsLowEndDevice();
  const coupleTitle = `${config.couple.bride.nickname} & ${config.couple.groom.nickname}`;

  // Pause all infinite ambient hero loops automatically once scrolled out of view
  const isAmbientActive = isOpened && isHeroInView && !prefersReducedMotion;
  const gpuHintClass = isOpened && isHeroInView ? "will-change-transform" : "";
  const visibleBokeh = isLowEndDevice
    ? AMBIENT_BOKEH.filter((_, idx) => idx % 2 === 0)
    : AMBIENT_BOKEH;

  const handleScrollDown = () => {
    const salamEl = document.getElementById("salam");
    if (salamEl) {
      salamEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      ref={heroRef}
      id="hero-intro"
      aria-label="Pembuka Undangan"
      className="relative flex h-[100svh] min-h-[640px] max-h-[920px] w-full flex-col items-center justify-center overflow-hidden bg-[#E7ECEB] text-center"
    >
      {/* PLANE 1: Soft Watercolor Sky Wash Backdrop (Clean, non-duplicated canvas matching Artboard 1) */}
      <motion.div
        aria-hidden="true"
        initial={prefersReducedMotion ? { scale: 1 } : { scale: 1.15 }}
        animate={
          isOpened
            ? { scale: 1 }
            : prefersReducedMotion
              ? { scale: 1 }
              : { scale: 1.15 }
        }
        transition={{
          duration: prefersReducedMotion ? 0.01 : 2.2,
          ease: CINEMATIC_EASE,
        }}
        style={{
          background:
            "radial-gradient(ellipse 90% 50% at 50% 24%, #F3F5F4 0%, #E7ECEB 48%, #ECEFE9 78%, #FBF9F4 100%)",
        }}
        className={`pointer-events-none absolute inset-0 z-0 ${gpuHintClass}`}
      />

      {/* PLANE 2: Single Midground Pendopo Masjid, Palms & Lower Foliage (2.5D Dolly-Out) */}
      <motion.div
        aria-hidden="true"
        initial={
          prefersReducedMotion
            ? { scale: 1, y: 0, opacity: 1 }
            : { scale: 1.24, y: 24, opacity: 0.9 }
        }
        animate={
          isOpened
            ? { scale: 1, y: 0, opacity: 1 }
            : prefersReducedMotion
              ? { scale: 1, y: 0, opacity: 1 }
              : { scale: 1.24, y: 24, opacity: 0.9 }
        }
        transition={{
          duration: prefersReducedMotion ? 0.01 : 2.15,
          ease: CINEMATIC_EASE,
        }}
        style={{
          WebkitMaskImage:
            "linear-gradient(to top, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 100%)",
          maskImage:
            "linear-gradient(to top, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 100%)",
        }}
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[54%] min-h-[360px] origin-bottom overflow-hidden ${gpuHintClass}`}
      >
        {/* Mosque pinnacle in masjid watercolor.webp sits at ~44.6% X (left of 50%); anchor 44.6% X to viewport center */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/masjid%20watercolor.webp"
          alt=""
          width={1600}
          height={1112}
          fetchPriority="high"
          className="absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-[44.6%] select-none mix-blend-multiply"
        />
      </motion.div>

      {/* PLANE 3: Foreground Top Botanical Canopy (Sweeps Inward from Top Corners, Zero Overlap) */}
      {/* Top-Left Canopy Branch */}
      <motion.div
        aria-hidden="true"
        initial={
          prefersReducedMotion
            ? { scale: 1, x: 0, y: 0, rotate: 0, opacity: 0.94 }
            : { scale: 1.48, x: -44, y: -34, rotate: -8, opacity: 0.55 }
        }
        animate={
          isOpened
            ? { scale: 1, x: 0, y: 0, rotate: 0, opacity: 0.96 }
            : prefersReducedMotion
              ? { scale: 1, x: 0, y: 0, rotate: 0, opacity: 0.94 }
              : { scale: 1.48, x: -44, y: -34, rotate: -8, opacity: 0.55 }
        }
        transition={{
          duration: prefersReducedMotion ? 0.01 : 2.25,
          ease: CINEMATIC_EASE,
        }}
        className={`pointer-events-none absolute -left-3 -top-3 z-[6] origin-top-left ${gpuHintClass}`}
      >
        <motion.div
          animate={
            isAmbientActive ? { rotate: [0, 1.8, -1.0, 0] } : { rotate: 0 }
          }
          transition={
            isAmbientActive
              ? {
                  delay: 2.2,
                  duration: 7.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
          className="relative h-[196px] w-[195px] origin-top-left overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/watercolor%20leaves.webp"
            alt=""
            className="max-w-none select-none"
            style={{
              width: "645px",
              height: "auto",
              transform: "translate(0px, -50px)",
            }}
          />
        </motion.div>
      </motion.div>

      {/* Top-Right Canopy Branch (Mirrored) */}
      <motion.div
        aria-hidden="true"
        initial={
          prefersReducedMotion
            ? { scale: 1, x: 0, y: 0, rotate: 0, opacity: 0.94 }
            : { scale: 1.48, x: 44, y: -34, rotate: 8, opacity: 0.55 }
        }
        animate={
          isOpened
            ? { scale: 1, x: 0, y: 0, rotate: 0, opacity: 0.96 }
            : prefersReducedMotion
              ? { scale: 1, x: 0, y: 0, rotate: 0, opacity: 0.94 }
              : { scale: 1.48, x: 44, y: -34, rotate: 8, opacity: 0.55 }
        }
        transition={{
          duration: prefersReducedMotion ? 0.01 : 2.25,
          ease: CINEMATIC_EASE,
        }}
        className={`pointer-events-none absolute -right-3 -top-3 z-[6] origin-top-right ${gpuHintClass}`}
      >
        <motion.div
          animate={
            isAmbientActive ? { rotate: [0, -1.6, 1.1, 0] } : { rotate: 0 }
          }
          transition={
            isAmbientActive
              ? {
                  delay: 2.3,
                  duration: 8.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
          className="relative h-[196px] w-[195px] origin-top-right overflow-hidden"
        >
          <div className="h-full w-full -scale-x-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/watercolor%20leaves.webp"
              alt=""
              className="max-w-none select-none"
              style={{
                width: "645px",
                height: "auto",
                transform: "translate(0px, -50px)",
              }}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* PLANE 4: Living Atmospheric Motion (Auto-paused when hero scrolls out of view) */}
      {isAmbientActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[8] overflow-hidden"
        >
          {/* Floating sunlight bokeh particles (reduced to 5 on low-end devices) */}
          {visibleBokeh.map((dot) => (
            <motion.span
              key={dot.id}
              style={{
                left: dot.left,
                top: dot.top,
                width: dot.size,
                height: dot.size,
              }}
              initial={{ opacity: 0, y: 12, x: 0 }}
              animate={{
                opacity: [0, 0.72, 0.25, 0.78, 0],
                y: [12, -42, -96],
                x: [0, dot.driftX, dot.driftX * 0.4],
              }}
              transition={{
                duration: dot.duration,
                delay: dot.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute rounded-full bg-[#FFFDF6] shadow-[0_0_12px_rgba(255,253,242,0.95)]"
            />
          ))}

          {/* Distant bird silhouettes gliding across upper sky */}
          <motion.div
            initial={{ x: -30, y: 120, opacity: 0, scale: 0.75 }}
            animate={{
              x: [0, 175, 390],
              y: [115, 76, 48],
              opacity: [0, 0.65, 0.55, 0],
              scale: [0.75, 0.95, 0.7],
            }}
            transition={{
              delay: 0.45,
              duration: 5.4,
              repeat: Infinity,
              repeatDelay: 7.5,
              ease: "easeInOut",
            }}
            className="absolute left-0 top-0"
          >
            <DistantBird size={19} />
          </motion.div>

          <motion.div
            initial={{ x: -50, y: 138, opacity: 0, scale: 0.65 }}
            animate={{
              x: [-18, 152, 365],
              y: [134, 96, 66],
              opacity: [0, 0.5, 0.42, 0],
              scale: [0.65, 0.82, 0.6],
            }}
            transition={{
              delay: 0.85,
              duration: 5.8,
              repeat: Infinity,
              repeatDelay: 7.5,
              ease: "easeInOut",
            }}
            className="absolute left-0 top-0"
          >
            <DistantBird size={15} />
          </motion.div>

          {/* Fluttering Butterfly 1: Pure GPU transform flight from lower-left toward upper-right */}
          <motion.div
            initial={{ x: 0, y: 0, opacity: 0, rotate: 18, scale: 0.75 }}
            animate={{
              x: [0, 78, 156, 240, 304],
              y: [0, -110, -210, -330, -430],
              opacity: [0, 0.92, 0.95, 0.78, 0],
              rotate: [18, 28, 12, 24, 15],
              scale: [0.75, 1.0, 0.92, 0.86, 0.72],
            }}
            transition={{
              delay: 0.35,
              duration: 4.8,
              repeat: Infinity,
              repeatDelay: 6.5,
              ease: "easeInOut",
            }}
            className="absolute left-[14%] top-[78%]"
          >
            <DelicateButterfly
              wingColor="#96A46E"
              accentColor="#EFE7CC"
              size={30}
              flapDuration={0.25}
              isActive={isAmbientActive}
            />
          </motion.div>

          {/* Fluttering Butterfly 2: Pure GPU transform flight from lower-right toward upper-left */}
          <motion.div
            initial={{ x: 0, y: 0, opacity: 0, rotate: -22, scale: 0.7 }}
            animate={{
              x: [0, -64, -134, -204, -268],
              y: [0, -110, -210, -330, -420],
              opacity: [0, 0.88, 0.9, 0.72, 0],
              rotate: [-22, -14, -26, -18, -24],
              scale: [0.7, 0.92, 0.86, 0.8, 0.65],
            }}
            transition={{
              delay: 0.75,
              duration: 5.2,
              repeat: Infinity,
              repeatDelay: 7.2,
              ease: "easeInOut",
            }}
            className="absolute left-[72%] top-[82%]"
          >
            <DelicateButterfly
              wingColor="#B8A97C"
              accentColor="#F7F1DC"
              size={25}
              flapDuration={0.29}
              isActive={isAmbientActive}
            />
          </motion.div>
        </div>
      )}

      {/* PLANE 5: Center Luminous Misty Glow (Fades in right before Hero Typography) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: prefersReducedMotion ? 0.82 : 0 }}
        animate={{ opacity: isOpened ? 0.88 : 0 }}
        transition={{
          delay: prefersReducedMotion ? 0 : 0.95,
          duration: prefersReducedMotion ? 0.2 : 1.05,
          ease: "easeOut",
        }}
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% 42%, rgba(251, 249, 244, 0.88) 0%, rgba(251, 249, 244, 0.52) 52%, rgba(251, 249, 244, 0) 100%)",
        }}
        className="pointer-events-none absolute inset-0 z-[10]"
      />

      {/* PLANE 6: Delayed Staggered Hero Typography (Held hidden during initial pullback) */}
      <div className="relative z-[14] -mt-20 flex flex-col items-center gap-3 px-8 text-center">
        <motion.span
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
          animate={
            isOpened
              ? { opacity: 1, y: 0 }
              : prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14 }
          }
          transition={{
            delay: prefersReducedMotion ? 0.1 : 1.15,
            duration: 0.85,
            ease: CINEMATIC_EASE,
          }}
          className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[3px] text-[#534E40]"
        >
          THE WEDDING OF
        </motion.span>

        <motion.h1
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 18, scale: 0.94 }
          }
          animate={
            isOpened
              ? { opacity: 1, y: 0, scale: 1 }
              : prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 18, scale: 0.94 }
          }
          transition={{
            delay: prefersReducedMotion ? 0.2 : 1.38,
            duration: 0.95,
            ease: CINEMATIC_EASE,
          }}
          className="font-cover-display text-[48px] font-normal leading-[1.18] tracking-normal text-[#3B4324] drop-shadow-[0_1px_12px_rgba(251,249,244,0.9)] text-balance"
        >
          {coupleTitle}
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={
            isOpened ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }
          }
          transition={{
            delay: prefersReducedMotion ? 0.25 : 1.58,
            duration: 0.75,
            ease: CINEMATIC_EASE,
          }}
          className="flex items-center gap-2.5"
        >
          <span className="h-px w-10 bg-[#76805B]/55" />
          <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-[#6D7B48]/70" />
          <span className="h-px w-10 bg-[#76805B]/55" />
        </motion.div>

        <motion.p
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={
            isOpened
              ? { opacity: 1, y: 0 }
              : prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12 }
          }
          transition={{
            delay: prefersReducedMotion ? 0.3 : 1.68,
            duration: 0.85,
            ease: CINEMATIC_EASE,
          }}
          className="font-cover-headline text-[19px] font-semibold leading-[26px] tracking-[2px] text-[#3B4324] tabular-nums"
        >
          {config.couple.shortDate}
        </motion.p>
      </div>

      {/* Bottom Seamless Transition into #salam & Gentle Scroll Cue */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[12] h-20 bg-gradient-to-t from-[#FBF9F4] via-[#FBF9F4]/60 to-transparent"
      />

      <motion.button
        type="button"
        onClick={handleScrollDown}
        aria-label="Gulir ke bagian selanjutnya"
        initial={{ opacity: 0, y: 10 }}
        animate={isOpened ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{
          delay: prefersReducedMotion ? 0.35 : 2.25,
          duration: 0.8,
          ease: CINEMATIC_EASE,
        }}
        className="absolute bottom-4 left-1/2 z-[16] flex -translate-x-1/2 cursor-pointer items-center justify-center rounded-full p-2 text-[#3B4324]/85 transition-colors hover:text-[#3A4A1C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3A4A1C]"
      >
        <motion.span
          animate={isAmbientActive ? { y: [0, 5, 0] } : { y: 0 }}
          transition={
            isAmbientActive
              ? {
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.2 }
          }
        >
          <ChevronDown className="h-5 w-5" aria-hidden="true" />
        </motion.span>
      </motion.button>
    </section>
  );
}
