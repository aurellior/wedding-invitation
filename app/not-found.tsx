import React from "react";
import { Lock } from "lucide-react";
import {
  DEFAULT_WEDDING_CONFIG,
  type WeddingContentConfig,
} from "@/lib/config/wedding-config";
import { getWeddingConfig } from "@/lib/supabase/repository";

export default async function NotFound() {
  let config: WeddingContentConfig = DEFAULT_WEDDING_CONFIG;
  try {
    config = await getWeddingConfig();
  } catch {
    config = DEFAULT_WEDDING_CONFIG;
  }

  const coupleTitle = `${config.couple.bride.nickname} & ${config.couple.groom.nickname}`;

  return (
    <div className="flex min-h-[100svh] w-full items-stretch justify-center overflow-x-clip bg-[#ECE8DF] font-cover-body text-[#3B4324]">
      {/* Mobile-First Botanical Watercolor Frame (Matched with CoverOverlay & InvitationClientShell) */}
      <main className="relative mx-auto flex min-h-[100svh] w-full max-w-md flex-col items-center justify-center overflow-hidden bg-[#F5F3EE] shadow-[0_0_50px_rgba(58,74,28,0.12)]">
        {/* Matched-World Watercolor Backdrop (Artboard 1.webp, optically centered mosque at 47.1% X) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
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

          {/* Soft Luminous Haze so Card & Typography Read Effortlessly */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 88% 66% at 50% 44%, rgba(251, 249, 244, 0.90) 0%, rgba(251, 249, 244, 0.62) 54%, rgba(251, 249, 244, 0.14) 100%)",
            }}
          />
        </div>

        {/* Centered Editorial Notice Card (Positioned cleanly above the mosque silhouette) */}
        <section
          aria-label="Undangan Tidak Terdaftar"
          className="relative z-10 flex w-full flex-col items-center px-6 pb-36 pt-16 text-center sm:pb-40"
        >
          <div className="flex w-full flex-col items-center gap-4 rounded-3xl border border-[#C6C8B9] bg-[#FBF9F4]/92 px-6 py-7 text-center shadow-[0_12px_36px_rgba(58,74,28,0.08)] backdrop-blur-[2px]">
            <div className="flex flex-col items-center gap-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6C8B9]/80 bg-[#F5F3EE] text-[#3A4A1C]">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </div>

              <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[2px] text-[#534E40]">
                UNDANGAN EKSKLUSIF
              </span>

              <h1 className="font-cover-headline text-[26px] font-semibold italic leading-[32px] tracking-[0.25px] text-[#3B4324] text-balance">
                Undangan Tidak Terdaftar
              </h1>
            </div>

            <div className="h-px w-12 bg-[#C6C8B9]" aria-hidden="true" />

            <p className="max-w-prose font-cover-body text-[13px] font-normal leading-[21px] tracking-[0.15px] text-[#534E40] text-pretty">
              Mohon maaf, tautan undangan yang Anda buka belum lengkap atau nama
              tamu tidak terdaftar pada daftar undangan kami.
            </p>

            <p className="w-full rounded-2xl border border-[#C6C8B9]/70 bg-[#F5F3EE] px-4 py-3 font-cover-body text-[12px] font-normal leading-[19px] tracking-[0.15px] text-[#534E40] text-pretty">
              Undangan ini bersifat khusus dan personal. Silakan periksa kembali
              tautan yang dikirimkan langsung oleh mempelai atau keluarga.
            </p>

            <div className="flex flex-col items-center gap-1 pt-1">
              <p className="font-cover-display text-[34px] font-normal leading-[1.18] text-[#3B4324]">
                {coupleTitle}
              </p>

              <div className="flex items-center gap-2.5">
                <span className="h-px w-6 bg-[#8B9375]/60" aria-hidden="true" />
                <p className="font-cover-headline text-[15px] font-semibold leading-[22px] tracking-[1.4px] text-[#534E40] tabular-nums">
                  {config.couple.shortDate}
                </p>
                <span className="h-px w-6 bg-[#8B9375]/60" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
