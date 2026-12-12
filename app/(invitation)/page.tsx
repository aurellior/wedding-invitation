import React from "react";
import { notFound } from "next/navigation";
import {
  findGuestByName,
  getGalleryPhotos,
  getRsvpByGuestId,
  getWeddingConfig,
  getWishes,
} from "@/lib/supabase/repository";
import { hasPreviewAccess } from "@/lib/supabase/server";
import type { Guest } from "@/types/wedding";
import InvitationClientShell from "@/components/invitation/InvitationClientShell";
import CountdownSection from "@/components/invitation/CountdownSection";
import GallerySection from "@/components/invitation/GallerySection";
import EventSchedule from "@/components/invitation/EventSchedule";
import RsvpForm from "@/components/invitation/RsvpForm";
import WishWall from "@/components/invitation/WishWall";
import GiftSection from "@/components/invitation/GiftSection";
import {
  ScrollParallax,
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from "@/components/invitation/ScrollReveal";

export const dynamic = "force-dynamic";

interface InvitationPageProps {
  searchParams: Promise<{ to?: string | string[]; preview?: string | string[] }>;
}

function decodeGuestParameter(rawParam?: string | string[]): string | null {
  const firstValue = Array.isArray(rawParam) ? rawParam[0] : rawParam;
  if (!firstValue || typeof firstValue !== "string") {
    return null;
  }

  try {
    const decoded = decodeURIComponent(firstValue.replace(/\+/g, " ")).trim();
    return decoded.length > 0 ? decoded : null;
  } catch {
    const fallback = firstValue.trim();
    return fallback.length > 0 ? fallback : null;
  }
}

export default async function InvitationPage({
  searchParams,
}: InvitationPageProps) {
  const params = await searchParams;
  const rawGuestName = decodeGuestParameter(params.to);

  const registeredGuest = rawGuestName
    ? await findGuestByName(rawGuestName)
    : null;

  let isPreviewMode = false;
  if (!registeredGuest) {
    isPreviewMode = await hasPreviewAccess(params.preview);
    if (!isPreviewMode) {
      notFound();
    }
  }

  // Redact phone number before passing guest object to client components
  const publicSafeGuest: Guest | null = registeredGuest
    ? {
        ...registeredGuest,
        phone: "",
      }
    : null;

  const previewSimGuest: Guest | null = isPreviewMode
    ? {
        id: "00000000-0000-4000-8000-000000000000",
        name: rawGuestName || "Bapak/Ibu Tamu Kehormatan",
        slug: "bapak-ibu-tamu-kehormatan",
        phone: "",
        category: "Keluarga",
        max_pax: 2,
        invitation_sent: false,
        created_at: new Date().toISOString(),
      }
    : null;

  const effectiveGuest = publicSafeGuest ?? previewSimGuest;

  // Server-side lookups for Strict Invite-Only RSVP, initial Wishes, Gallery, & Dynamic Wedding Config
  const [initialRsvp, wishes, config, galleryPhotos] = await Promise.all([
    registeredGuest
      ? getRsvpByGuestId(registeredGuest.id)
      : Promise.resolve(null),
    getWishes(100),
    getWeddingConfig(),
    getGalleryPhotos(),
  ]);

  const displayGuestName =
    effectiveGuest?.name ?? (rawGuestName || "Bapak/Ibu Tamu Kehormatan");

  const coupleSignature = `${config.couple.bride.nickname} & ${config.couple.groom.nickname}`;

  return (
    <InvitationClientShell
      guestName={displayGuestName}
      guestCategory={effectiveGuest?.category ?? null}
      isRegistered={Boolean(effectiveGuest)}
      isPreviewMode={isPreviewMode}
      config={config}
    >
      <main className="flex min-h-screen w-full flex-col bg-[#FBF9F4] font-cover-body text-[#3B4324]">
        {/* 1. Salam & Ayat Suci */}
        <section
          id="salam"
          aria-label="Salam Pembuka"
          className="flex flex-col items-center bg-[#FBF9F4] px-6 py-12 text-center"
        >
          <ScrollReveal variant="fade-up" duration={0.7} className="w-full">
            <ScrollStagger
              staggerDelay={0.09}
              className="flex w-full flex-col items-center gap-4 rounded-3xl border border-[#C6C8B9] bg-[#F5F3EE] px-6 py-8 text-center"
            >
              <ScrollStaggerItem>
                <p className="font-cover-headline text-[18px] font-semibold italic leading-[24px] tracking-[0.25px] text-[#3B4324]">
                  Assalamu&apos;alaikum warahmatullahi wabarakatuh
                </p>
              </ScrollStaggerItem>

              <ScrollStaggerItem
                variant="divider-x"
                aria-hidden={true}
                className="h-px w-12 bg-[#C6C8B9]"
              />

              {config.quote.arabic?.trim() && (
                <ScrollStaggerItem>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic max-w-prose text-[22px] font-normal leading-[2.1] text-[#3B4324]"
                  >
                    {config.quote.arabic}
                  </p>
                </ScrollStaggerItem>
              )}

              <ScrollStaggerItem>
                <blockquote className="max-w-prose font-cover-headline text-[17px] font-normal leading-[26px] tracking-[0.1px] text-[#534E40] text-pretty">
                  &ldquo;{config.quote.translation}&rdquo;
                </blockquote>
              </ScrollStaggerItem>

              <ScrollStaggerItem>
                <span className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40]">
                  ({config.quote.source})
                </span>
              </ScrollStaggerItem>
            </ScrollStagger>
          </ScrollReveal>
        </section>

        {/* 2. Mempelai */}
        <section
          id="mempelai"
          aria-label="Mempelai"
          className="flex flex-col items-center gap-6 bg-[#FBF9F4] px-6 py-12 text-center"
        >
          <ScrollReveal
            variant="fade-up"
            className="flex flex-col items-center gap-2"
          >
            <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
              MEMPELAI
            </span>
            <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40] text-pretty">
              Dua hati tertaut dalam ikatan suci pernikahan, dengan rasa syukur
              yang tak terhingga atas berkah dan karunia Allah SWT.
            </p>
          </ScrollReveal>

          {/* Bride's veil train extends canvas width on the right (~47.3%–97.4% vs groom ~6.2%–45.4%); keep translate-x-[4.5%] intact inside ScrollReveal wrapper */}
          <ScrollReveal variant="fade-scale" delay={0.08} duration={0.75}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/kholis%20vela.webp"
              alt={`Ilustrasi Mempelai ${coupleSignature} dalam busana pengantin Jawa`}
              width={1112}
              height={1600}
              className="h-auto w-56 translate-x-[4.5%] object-contain"
            />
          </ScrollReveal>

          <ScrollStagger
            staggerDelay={0.1}
            className="grid w-full grid-cols-1 items-center gap-4"
          >
            {/* Bride */}
            <ScrollStaggerItem className="flex flex-col items-center gap-1">
              <h2 className="font-cover-headline text-[22px] font-semibold italic leading-[28px] tracking-[0.25px] text-[#3B4324] text-balance">
                {config.couple.bride.fullName}
              </h2>
              <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40]">
                {config.couple.bride.childOrder} {config.couple.bride.fatherName}{" "}
                &amp; {config.couple.bride.motherName}
              </p>
            </ScrollStaggerItem>

            <ScrollStaggerItem variant="fade-scale">
              <span className="font-cover-display text-[32px] font-normal leading-[36px] text-[#534E40]">
                &amp;
              </span>
            </ScrollStaggerItem>

            {/* Groom */}
            <ScrollStaggerItem className="flex flex-col items-center gap-1">
              <h2 className="font-cover-headline text-[22px] font-semibold italic leading-[28px] tracking-[0.25px] text-[#3B4324] text-balance">
                {config.couple.groom.fullName}
              </h2>
              <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40]">
                {config.couple.groom.childOrder} {config.couple.groom.fatherName}{" "}
                &amp; {config.couple.groom.motherName}
              </p>
            </ScrollStaggerItem>
          </ScrollStagger>
        </section>

        {/* 3. Cerita Kami (Framed by Watercolor Foliage & Masjid) */}
        <section
          id="cerita"
          aria-label="Cerita Kami"
          className="relative w-full overflow-hidden bg-[#F5F3EE]"
        >
          {/* Top Watercolor Foliage with Gentle Scroll Parallax */}
          <div className="relative h-44 w-full overflow-hidden">
            <ScrollParallax
              distance={12}
              className="relative h-full w-full"
              innerClassName="h-full w-full scale-[1.16]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/Artboard%201.webp"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover object-top"
              />
            </ScrollParallax>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-16 bg-gradient-to-t from-[#F5F3EE] to-transparent"
            />
          </div>

          <div className="relative z-10 -mt-12 flex flex-col items-center gap-6 px-6 pb-6 text-center">
            <ScrollReveal
              variant="fade-up"
              className="flex flex-col items-center gap-2"
            >
              <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
                CERITA KAMI
              </span>
              <p className="max-w-prose font-cover-headline text-[17px] font-normal italic leading-[26px] tracking-[0.1px] text-[#534E40] text-pretty">
                Dua orang yang udah kenal satu sama lain sejak SMA. Sebatas
                kenal nama. Saling tatap pun mata enggan singgah lama.
              </p>
            </ScrollReveal>

            {/* 3 Story Milestones */}
            <div className="grid w-full grid-cols-1 gap-6">
              {/* Milestone 1: SMA */}
              <ScrollReveal variant="fade-up" delay={0.04} className="w-full">
                <article className="flex flex-col items-center gap-2 rounded-2xl border border-[#C6C8B9]/40 bg-[#FBF9F4] p-6 text-center">
                  <div className="relative h-24 w-44">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/kholisSMA.webp"
                      alt="Ilustrasi Kholis masa SMA"
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/velaSMA.webp"
                      alt="Ilustrasi Vela masa SMA"
                      className="absolute inset-0 h-full w-full object-contain"
                    />
                  </div>
                  <h3 className="font-cover-headline text-[18px] font-semibold leading-[24px] tracking-[0.25px] text-[#3B4324]">
                    SMA
                  </h3>
                  <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40] text-pretty">
                    Sudah saling kenal, namun hanya sebatas nama.
                  </p>
                </article>
              </ScrollReveal>

              {/* Milestone 2: Kampus */}
              <ScrollReveal variant="fade-up" delay={0.08} className="w-full">
                <article className="flex flex-col items-center gap-2 rounded-2xl border border-[#C6C8B9]/40 bg-[#FBF9F4] p-6 text-center">
                  <div className="flex h-28 w-48 items-center justify-center overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/undip.webp"
                      alt="Ilustrasi Patung Diponegoro Undip"
                      className="h-full w-full translate-y-[25%] scale-[2.25] object-contain"
                    />
                  </div>
                  <h3 className="font-cover-headline text-[18px] font-semibold leading-[24px] tracking-[0.25px] text-[#3B4324]">
                    Kampus
                  </h3>
                  <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40] text-pretty">
                    Di Undip, dunia kami masih berjalan sendiri-sendiri dengan
                    ketertarikan yang bertolak belakang.
                  </p>
                </article>
              </ScrollReveal>

              {/* Milestone 3: Bandung */}
              <ScrollReveal variant="fade-up" delay={0.12} className="w-full">
                <article className="flex flex-col items-center gap-2 rounded-2xl border border-[#C6C8B9]/40 bg-[#FBF9F4] p-6 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/kholis-vela1.webp"
                    alt="Ilustrasi Kholis dan Vela di Bandung"
                    className="h-24 w-auto object-contain"
                  />
                  <h3 className="font-cover-headline text-[18px] font-semibold leading-[24px] tracking-[0.25px] text-[#3B4324]">
                    Bandung
                  </h3>
                  <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40] text-pretty">
                    Akhirnya kami saling mengenal di kota orang, dan kini menuju
                    pernikahan.
                  </p>
                </article>
              </ScrollReveal>
            </div>
          </div>

          {/* Bottom Watercolor Masjid Divider with Gentle Scroll Parallax */}
          <div className="relative -mt-4 h-52 w-full overflow-hidden">
            <div
              className="relative h-full w-full overflow-hidden mix-blend-multiply"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 8%, rgba(0,0,0,0.06) 14%, rgba(0,0,0,0.23) 21%, rgba(0,0,0,0.5) 27%, rgba(0,0,0,0.77) 33%, rgba(0,0,0,0.94) 40%, rgba(0,0,0,1) 46%)",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 8%, rgba(0,0,0,0.06) 14%, rgba(0,0,0,0.23) 21%, rgba(0,0,0,0.5) 27%, rgba(0,0,0,0.77) 33%, rgba(0,0,0,0.94) 40%, rgba(0,0,0,1) 46%)",
              }}
            >
              <ScrollParallax
                distance={12}
                className="relative h-full w-full"
                innerClassName="relative -top-4 h-[calc(100%+32px)] w-full"
              >
                {/* Mosque pinnacle in masjid watercolor.webp sits at ~44.6% X (left of 50%); anchor 44.6% X to container center with 116% width to prevent horizontal edge gaps */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/masjid%20watercolor.webp"
                  alt="Ilustrasi cat air Pendopo Masjid Mangunharjo"
                  width={1600}
                  height={1112}
                  className="absolute bottom-0 left-1/2 h-auto w-[116%] max-w-none -translate-x-[44.6%] select-none brightness-[1.08] contrast-[1.06]"
                />
              </ScrollParallax>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 -top-px z-[1] h-14"
              style={{
                background:
                  "linear-gradient(to bottom, #F5F3EE 0%, rgba(245,243,238,0.82) 35%, rgba(245,243,238,0) 100%)",
              }}
            />
          </div>
        </section>

        {/* 4. Galeri Foto */}
        <GallerySection photos={galleryPhotos} />

        {/* 5. Acara & Lokasi */}
        <EventSchedule config={config} />

        {/* 6. Countdown */}
        <CountdownSection targetIso={config.couple.weddingDateIso} />

        {/* 7. RSVP (Strict Invite-Only) */}
        <RsvpForm
          guestName={displayGuestName}
          registeredGuest={effectiveGuest}
          initialRsvp={initialRsvp}
          isPreviewMode={isPreviewMode}
        />

        {/* 8. Ucapan & Doa Restu (Live Realtime Wish Wall) */}
        <WishWall
          initialWishes={wishes}
          defaultSenderName={displayGuestName}
          registeredGuest={publicSafeGuest}
        />

        {/* 9. Tanda Terima Kasih */}
        <GiftSection config={config} />

        {/* 10. Penutup & Kami Yang Berbahagia */}
        <section
          id="penutup"
          aria-label="Penutup"
          className="relative flex flex-col items-center gap-8 overflow-hidden bg-[#FBF9F4] px-6 py-12 text-center"
        >
          <ScrollParallax
            distance={10}
            className="pointer-events-none absolute inset-x-0 bottom-0"
            innerClassName="w-full translate-y-3"
          >
            {/* Mosque pinnacle in masjid watercolor.webp sits at ~44.6% X (left of 50%); anchor 44.6% X to section center with 116% width to prevent horizontal edge gaps */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/masjid%20watercolor.webp"
              alt=""
              aria-hidden="true"
              width={1600}
              height={1112}
              className="relative left-1/2 block h-auto w-[116%] max-w-none -translate-x-[44.6%] select-none opacity-35 mix-blend-multiply"
            />
          </ScrollParallax>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FBF9F4] via-[#FBF9F4]/65 to-[#FBF9F4]/20"
          />

          <ScrollReveal
            variant="fade-up"
            className="relative z-10 flex flex-col items-center gap-2"
          >
            <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
              PENUTUP
            </span>
            <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40] text-pretty">
              Kesan yang mendalam akan terukir di hati kami, diiringi ucapan
              terima kasih yang tulus, apabila Bapak/Ibu/Saudara/i berkenan
              hadir dan memberikan doa restu kepada kedua mempelai.
            </p>
            <p className="pt-1 font-cover-headline text-[18px] font-semibold italic leading-[24px] tracking-[0.25px] text-[#3B4324]">
              Wassalamu&apos;alaikum warahmatullahi wabarakatuh
            </p>
          </ScrollReveal>

          <ScrollReveal
            variant="fade-up"
            delay={0.08}
            className="relative z-10 flex flex-col items-center gap-2"
          >
            <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
              KAMI YANG BERBAHAGIA
            </span>
            <div className="flex flex-col items-center gap-1">
              <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40]">
                Keluarga {config.couple.bride.fatherName} &amp;{" "}
                {config.couple.bride.motherName}
              </p>
              <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40]">
                Keluarga {config.couple.groom.fatherName} &amp;{" "}
                {config.couple.groom.motherName}
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal
            variant="fade-scale"
            delay={0.14}
            className="relative z-10 pb-8"
          >
            <p className="font-cover-display text-[32px] font-normal leading-[40px] text-[#3B4324]">
              {coupleSignature}
            </p>
          </ScrollReveal>
        </section>

        {/* 11. Footer */}
        <footer className="flex flex-col items-center gap-4 bg-[#3A4A1C] px-6 pb-24 pt-12 text-center text-white">
          <ScrollReveal
            variant="fade-up"
            className="flex flex-col items-center gap-4"
          >
            <p className="max-w-prose font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-white/90 text-pretty">
              Kesan yang mendalam akan terukir di hati kami, diiringi ucapan
              terima kasih atas doa dan kehadiran Bapak/Ibu/Saudara/i.
            </p>
            <p className="font-cover-display text-[32px] font-normal leading-[40px] text-white">
              {coupleSignature}
            </p>
            <span className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-white/90 tabular-nums">
              {config.couple.shortDate}
            </span>
          </ScrollReveal>
        </footer>
      </main>
    </InvitationClientShell>
  );
}
