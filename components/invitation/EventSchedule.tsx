"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  CalendarPlus,
  Heart,
  MapPin,
  Sparkles,
} from "lucide-react";
import {
  DEFAULT_WEDDING_CONFIG,
  buildGoogleCalendarUrl,
  type WeddingContentConfig,
  type WeddingEventDetail,
} from "@/lib/config/wedding-config";

export default function EventSchedule({
  config = DEFAULT_WEDDING_CONFIG,
}: {
  config?: WeddingContentConfig;
}) {
  const primaryEvent = config.events[0] ?? DEFAULT_WEDDING_CONFIG.events[0];

  return (
    <>
      {/* 4. Acara */}
      <section
        id="acara"
        aria-label="Acara"
        className="flex flex-col items-center gap-6 bg-[#FBF9F4] px-6 py-12 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center gap-2"
        >
          <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
            ACARA
          </span>
          <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40] text-pretty">
            Dengan memohon rahmat dan ridho Allah SWT, kami mengundang
            Bapak/Ibu/Saudara/i untuk menghadiri pernikahan kami.
          </p>
        </motion.div>

        {/* Soft Botanical Olive-Sage Event Card (Synced with Stitch) */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="flex w-full flex-col items-center gap-6 rounded-3xl border border-[#8D9B5E]/30 bg-[#A9B67D]/45 p-6 text-[#3B4324]"
        >
          <div className="flex flex-col items-center gap-1.5">
            <Calendar
              className="h-5 w-5 text-[#3A4A1C]"
              aria-hidden="true"
            />
            <h2 className="font-cover-display text-[32px] font-normal leading-[40px] text-[#3B4324]">
              {config.couple.weddingDateDisplay}
            </h2>
          </div>

          <div
            className="h-px w-16 bg-[#8D9B5E]/30"
            aria-hidden="true"
          />

          <div className="grid w-full grid-cols-2 gap-4">
            {config.events.map((event: WeddingEventDetail, idx: number) => (
              <div
                key={event.id}
                className="flex flex-col items-center justify-between gap-2 rounded-2xl border border-[#8D9B5E]/25 bg-[#FBF9F4]/85 p-4"
              >
                <div className="flex flex-col items-center gap-1">
                  {idx === 0 ? (
                    <Heart
                      className="h-4 w-4 text-[#3A4A1C]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Sparkles
                      className="h-4 w-4 text-[#3A4A1C]"
                      aria-hidden="true"
                    />
                  )}
                  <h3 className="font-cover-headline text-[18px] font-semibold leading-[24px] tracking-[0.25px] text-[#3B4324]">
                    {event.title}
                  </h3>
                  <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40] tabular-nums">
                    {event.timeDisplay}
                  </p>
                </div>

                <a
                  href={buildGoogleCalendarUrl(event, config.couple)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold tracking-[0.25px] text-[#3A4A1C] underline-offset-2 transition-opacity hover:opacity-80 hover:underline"
                >
                  <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Simpan Tanggal</span>
                </a>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 5. Lokasi */}
      <section
        id="lokasi"
        aria-label="Lokasi"
        className="flex flex-col items-center gap-4 bg-[#FBF9F4] px-6 pb-12 text-center"
      >
        <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
          LOKASI
        </span>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col items-center gap-1"
        >
          <h2 className="font-cover-display text-[32px] font-normal leading-[40px] text-[#3B4324]">
            {primaryEvent.venueName}
          </h2>
          <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40]">
            {primaryEvent.venueAddress}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="h-52 w-full overflow-hidden rounded-2xl border border-[#C6C8B9] bg-[#F5F3EE]"
        >
          <iframe
            title={`Peta Lokasi ${primaryEvent.venueName}`}
            src={primaryEvent.googleMapsEmbedUrl}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </motion.div>

        <a
          href={primaryEvent.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#3A4A1C] px-6 py-2.5 font-cover-body text-[14px] font-bold leading-[20px] tracking-[0.5px] text-white transition-all duration-150 ease-out hover:opacity-90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A1C]"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span>Buka Peta (Google Maps)</span>
        </a>
      </section>
    </>
  );
}
