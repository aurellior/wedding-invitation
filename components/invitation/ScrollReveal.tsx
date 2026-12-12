"use client";

import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useIsLowEndDevice } from "@/lib/utils/device-performance";

export const SCROLL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const SCROLL_VIEWPORT = {
  once: true,
  amount: "some" as const,
};

export type ScrollRevealVariant =
  | "fade-up"
  | "fade-scale"
  | "divider-x"
  | "fade";

export interface ScrollRevealProps {
  children?: React.ReactNode;
  variant?: ScrollRevealVariant;
  delay?: number;
  duration?: number;
  y?: number;
  className?: string;
  "aria-hidden"?: boolean;
}

export function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 0.65,
  y = 20,
  className,
  "aria-hidden": ariaHidden,
}: ScrollRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  const hiddenState = prefersReducedMotion
    ? { opacity: 0 }
    : variant === "fade-scale"
      ? { opacity: 0, y: 12, scale: 0.96 }
      : variant === "divider-x"
        ? { opacity: 0, scaleX: 0 }
        : variant === "fade"
          ? { opacity: 0 }
          : { opacity: 0, y };

  const visibleState = prefersReducedMotion
    ? { opacity: 1 }
    : variant === "fade-scale"
      ? { opacity: 1, y: 0, scale: 1 }
      : variant === "divider-x"
        ? { opacity: 1, scaleX: 1 }
        : variant === "fade"
          ? { opacity: 1 }
          : { opacity: 1, y: 0 };

  return (
    <motion.div
      aria-hidden={ariaHidden}
      initial={hiddenState}
      whileInView={visibleState}
      viewport={SCROLL_VIEWPORT}
      transition={{
        duration: prefersReducedMotion ? 0.25 : duration,
        delay: prefersReducedMotion ? 0 : delay,
        ease: SCROLL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface ScrollStaggerProps {
  children: React.ReactNode;
  staggerDelay?: number;
  delay?: number;
  className?: string;
}

export function ScrollStagger({
  children,
  staggerDelay = 0.09,
  delay = 0,
  className,
}: ScrollStaggerProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={SCROLL_VIEWPORT}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: prefersReducedMotion ? 0 : staggerDelay,
            delayChildren: prefersReducedMotion ? 0 : delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface ScrollStaggerItemProps {
  children?: React.ReactNode;
  variant?: ScrollRevealVariant;
  duration?: number;
  y?: number;
  className?: string;
  "aria-hidden"?: boolean;
}

export function ScrollStaggerItem({
  children,
  variant = "fade-up",
  duration = 0.6,
  y = 18,
  className,
  "aria-hidden": ariaHidden,
}: ScrollStaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();

  const hidden = prefersReducedMotion
    ? { opacity: 0 }
    : variant === "fade-scale"
      ? { opacity: 0, y: 10, scale: 0.96 }
      : variant === "divider-x"
        ? { opacity: 0, scaleX: 0 }
        : variant === "fade"
          ? { opacity: 0 }
          : { opacity: 0, y };

  const visible = prefersReducedMotion
    ? {
        opacity: 1,
        transition: { duration: 0.25, ease: SCROLL_EASE },
      }
    : {
        opacity: 1,
        y: 0,
        scale: 1,
        scaleX: 1,
        transition: { duration, ease: SCROLL_EASE },
      };

  return (
    <motion.div
      aria-hidden={ariaHidden}
      variants={{ hidden, visible }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface ScrollParallaxProps {
  children: React.ReactNode;
  distance?: number;
  className?: string;
  innerClassName?: string;
}

export function ScrollParallax({
  children,
  distance = 14,
  className,
  innerClassName,
}: ScrollParallaxProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const isLowEndDevice = useIsLowEndDevice();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-distance, distance]);
  const shouldParallax = !prefersReducedMotion && !isLowEndDevice;

  return (
    <div ref={containerRef} className={className}>
      <motion.div
        style={shouldParallax ? { y } : undefined}
        className={`${shouldParallax ? "will-change-transform " : ""}${innerClassName ?? ""}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function ScrollProgressBar({ visible }: { visible: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (!visible || prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-1/2 z-40 h-[2px] w-full max-w-md -translate-x-1/2 overflow-hidden"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full w-full origin-left bg-gradient-to-r from-[#8D9B5E] via-[#3A4A1C] to-[#8D9B5E]"
      />
    </div>
  );
}
