"use client";

import React, { useEffect, useState } from "react";
import {
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from "@/components/invitation/ScrollReveal";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const target = new Date(targetIso).getTime();
  const now = Date.now();
  const diff = Math.max(0, target - now);

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export interface CountdownSectionProps {
  targetIso: string;
}

export default function CountdownSection({ targetIso }: CountdownSectionProps) {
  const [mounted, setMounted] = useState(false);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    setMounted(true);
    setTimeLeft(calculateTimeLeft(targetIso));

    const interval = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetIso));
    }, 1000);

    return () => clearInterval(interval);
  }, [targetIso]);

  const pad = (val: number) => String(val).padStart(2, "0");

  const units = [
    { label: "DAYS", value: mounted ? pad(timeLeft.days) : "00", isAccent: false },
    { label: "HOURS", value: mounted ? pad(timeLeft.hours) : "00", isAccent: false },
    { label: "MINUTES", value: mounted ? pad(timeLeft.minutes) : "00", isAccent: false },
    { label: "SECONDS", value: mounted ? pad(timeLeft.seconds) : "00", isAccent: true },
  ];

  return (
    <section
      id="countdown"
      aria-label="Countdown"
      className="flex w-full flex-col items-center justify-center gap-4 border-b border-[#C6C8B9]/40 bg-[#F5F3EE] px-6 py-12 text-center"
    >
      <div className="flex flex-col items-center gap-4">
        <ScrollReveal variant="fade-up">
          <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
            COUNTDOWN
          </span>
        </ScrollReveal>

        <ScrollStagger
          staggerDelay={0.08}
          delay={0.06}
          className="flex items-start justify-center gap-2 tabular-nums"
        >
          {units.map((unit, idx) => (
            <React.Fragment key={unit.label}>
              <ScrollStaggerItem
                variant="fade-scale"
                className="flex min-w-12 flex-col items-center gap-1"
              >
                <span
                  className={`font-cover-headline text-[28px] font-semibold leading-[34px] tracking-[0.5px] ${
                    unit.isAccent ? "text-[#BA1A1A]" : "text-[#3B4324]"
                  }`}
                >
                  {unit.value}
                </span>
                <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
                  {unit.label}
                </span>
              </ScrollStaggerItem>
              {idx < units.length - 1 && (
                <ScrollStaggerItem
                  variant="fade"
                  className="font-cover-headline text-[28px] font-semibold leading-[34px] text-[#3B4324]"
                >
                  :
                </ScrollStaggerItem>
              )}
            </React.Fragment>
          ))}
        </ScrollStagger>
      </div>
    </section>
  );
}
