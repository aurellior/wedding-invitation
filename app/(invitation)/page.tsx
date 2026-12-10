import React from "react";
import { notFound } from "next/navigation";
import {
  findGuestByName,
  getRsvpByGuestId,
  getWeddingConfig,
  getWishes,
} from "@/lib/supabase/repository";
import { hasPreviewAccess } from "@/lib/supabase/server";
import type { Guest } from "@/types/wedding";
import InvitationClientShell from "@/components/invitation/InvitationClientShell";
import CountdownSection from "@/components/invitation/CountdownSection";
import EventSchedule from "@/components/invitation/EventSchedule";
import RsvpForm from "@/components/invitation/RsvpForm";
import WishWall from "@/components/invitation/WishWall";
import GiftSection from "@/components/invitation/GiftSection";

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

  // Server-side lookups for Strict Invite-Only RSVP, initial Wishes, & Dynamic Wedding Config
  const [initialRsvp, wishes, config] = await Promise.all([
    registeredGuest
      ? getRsvpByGuestId(registeredGuest.id)
      : Promise.resolve(null),
    getWishes(100),
    getWeddingConfig(),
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
          className="relative flex flex-col items-center gap-4 overflow-hidden bg-[#FBF9F4] px-6 py-12 text-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/Artboard%201.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#FBF9F4]/45"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#FBF9F4] to-transparent"
          />

          <p className="relative z-10 pt-12 font-cover-headline text-[18px] font-semibold italic leading-[24px] tracking-[0.25px] text-[#3B4324]">
            Assalamu&apos;alaikum warahmatullahi wabarakatuh
          </p>

          <blockquote className="relative z-10 max-w-prose font-cover-headline text-[17px] font-normal leading-[26px] tracking-[0.1px] text-[#3B4324] text-pretty">
            &ldquo;{config.quote.translation}&rdquo;
          </blockquote>

          <span className="relative z-10 font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40]">
            ({config.quote.source})
          </span>
        </section>

        {/* 2. Mempelai */}
        <section
          id="mempelai"
          aria-label="Mempelai"
          className="flex flex-col items-center gap-6 bg-[#FBF9F4] px-6 py-12 text-center"
        >
          <div className="flex flex-col items-center gap-2">
            <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
              MEMPELAI
            </span>
            <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40] text-pretty">
              Dua hati tertaut dalam ikatan suci pernikahan, dengan rasa syukur
              yang tak terhingga atas berkah dan karunia Allah SWT.
            </p>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/kholis%20vela.png"
            alt={`Ilustrasi Mempelai ${coupleSignature} dalam busana pengantin Jawa`}
            className="h-auto w-56 object-contain"
          />

          <div className="grid w-full grid-cols-1 items-center gap-4">
            {/* Bride */}
            <div className="flex flex-col items-center gap-1">
              <h2 className="font-cover-headline text-[22px] font-semibold italic leading-[28px] tracking-[0.25px] text-[#3B4324] text-balance">
                {config.couple.bride.fullName}
              </h2>
              <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40]">
                {config.couple.bride.childOrder} {config.couple.bride.fatherName}{" "}
                &amp; {config.couple.bride.motherName}
              </p>
            </div>

            <span className="font-cover-display text-[32px] font-normal leading-[36px] text-[#534E40]">
              &amp;
            </span>

            {/* Groom */}
            <div className="flex flex-col items-center gap-1">
              <h2 className="font-cover-headline text-[22px] font-semibold italic leading-[28px] tracking-[0.25px] text-[#3B4324] text-balance">
                {config.couple.groom.fullName}
              </h2>
              <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40]">
                {config.couple.groom.childOrder} {config.couple.groom.fatherName}{" "}
                &amp; {config.couple.groom.motherName}
              </p>
            </div>
          </div>
        </section>

        {/* 3. Countdown */}
        <CountdownSection targetIso={config.couple.weddingDateIso} />

        {/* 4. Cerita Kami (Framed by Watercolor Foliage & Masjid) */}
        <section
          id="cerita"
          aria-label="Cerita Kami"
          className="relative w-full overflow-hidden bg-[#F5F3EE]"
        >
          {/* Top Watercolor Foliage */}
          <div className="relative h-44 w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/Artboard%201.png"
              alt=""
              aria-hidden="true"
              className="h-full w-full object-cover object-top"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F5F3EE] to-transparent"
            />
          </div>

          <div className="relative z-10 -mt-12 flex flex-col items-center gap-6 px-6 pb-6 text-center">
            <div className="flex flex-col items-center gap-2">
              <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
                CERITA KAMI
              </span>
              <p className="max-w-prose font-cover-headline text-[17px] font-normal italic leading-[26px] tracking-[0.1px] text-[#534E40] text-pretty">
                Dua orang yang udah kenal satu sama lain sejak SMA. Sebatas
                kenal nama. Saling tatap pun mata enggan singgah lama.
              </p>
            </div>

            {/* 3 Story Milestones */}
            <div className="grid w-full grid-cols-1 gap-6">
              {/* Milestone 1: SMA */}
              <article className="flex flex-col items-center gap-2 rounded-2xl border border-[#C6C8B9]/40 bg-[#FBF9F4] p-6 text-center">
                <div className="relative h-24 w-44">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/kholisSMA.png"
                    alt="Ilustrasi Kholis masa SMA"
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/velaSMA.png"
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

              {/* Milestone 2: Kampus */}
              <article className="flex flex-col items-center gap-2 rounded-2xl border border-[#C6C8B9]/40 bg-[#FBF9F4] p-6 text-center">
                <div className="flex h-24 w-44 items-center justify-center overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/undip.png"
                    alt="Ilustrasi Patung Diponegoro Undip"
                    className="h-full w-full scale-125 object-contain"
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

              {/* Milestone 3: Bandung */}
              <article className="flex flex-col items-center gap-2 rounded-2xl border border-[#C6C8B9]/40 bg-[#FBF9F4] p-6 text-center">
                <div className="relative h-24 w-44">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/kholisSMA.png"
                    alt="Ilustrasi Kholis di Bandung"
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/velaSMA.png"
                    alt="Ilustrasi Vela di Bandung"
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                </div>
                <h3 className="font-cover-headline text-[18px] font-semibold leading-[24px] tracking-[0.25px] text-[#3B4324]">
                  Bandung
                </h3>
                <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40] text-pretty">
                  Akhirnya kami saling mengenal di kota orang, dan kini menuju
                  pernikahan.
                </p>
              </article>
            </div>
          </div>

          {/* Bottom Watercolor Masjid Divider */}
          <div className="relative h-44 w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/masjid%20watercolor.png"
              alt="Ilustrasi cat air Pendopo Masjid Mangunharjo"
              className="h-full w-full object-cover object-bottom"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#F5F3EE] to-transparent"
            />
          </div>
        </section>

        {/* 5. Acara & Lokasi */}
        <EventSchedule config={config} />

        {/* 6. RSVP (Strict Invite-Only) */}
        <RsvpForm
          guestName={displayGuestName}
          registeredGuest={effectiveGuest}
          initialRsvp={initialRsvp}
          isPreviewMode={isPreviewMode}
        />

        {/* 7. Ucapan & Doa Restu (Live Realtime Wish Wall) */}
        <WishWall
          initialWishes={wishes}
          defaultSenderName={displayGuestName}
          registeredGuest={publicSafeGuest}
        />

        {/* 8. Tanda Terima Kasih */}
        <GiftSection config={config} />

        {/* 9. Penutup & Kami Yang Berbahagia */}
        <section
          id="penutup"
          aria-label="Penutup"
          className="relative flex flex-col items-center gap-8 overflow-hidden bg-[#F5F3EE] px-6 py-12 text-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/masjid%20watercolor.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FBF9F4] via-[#FBF9F4]/85 to-transparent"
          />

          <div className="relative z-10 flex flex-col items-center gap-2">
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
          </div>

          <div className="relative z-10 flex flex-col items-center gap-2">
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
          </div>

          <p className="relative z-10 pb-8 font-cover-display text-[32px] font-normal leading-[40px] text-[#3B4324]">
            {coupleSignature}
          </p>
        </section>

        {/* 10. Footer */}
        <footer className="flex flex-col items-center gap-4 bg-[#3A4A1C] px-6 pb-24 pt-12 text-center text-white">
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
        </footer>
      </main>
    </InvitationClientShell>
  );
}
