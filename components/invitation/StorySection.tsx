import React from "react";
import { DEFAULT_STORY_SECTION } from "@/lib/config/wedding-config";
import type { StoryMilestone, StorySectionConfig } from "@/types/wedding";
import { ScrollParallax, ScrollReveal } from "@/components/invitation/ScrollReveal";

export interface StorySectionProps {
  story?: StorySectionConfig;
}

function StoryMilestoneIllustration({
  asset,
}: {
  asset: NonNullable<StoryMilestone["asset"]>;
}) {
  const validItems = asset.items.filter((item) => item.src.trim().length > 0);
  if (validItems.length === 0) {
    return null;
  }

  if (asset.layout === "layered") {
    return (
      <div className="relative mb-0.5 h-24 w-44 shrink-0">
        {validItems.map((item) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={item.src}
            src={item.src}
            alt={item.alt}
            width={item.width}
            height={item.height}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-contain"
          />
        ))}
      </div>
    );
  }

  if (asset.layout === "framed-zoom") {
    const primary = validItems[0];
    return (
      <div className="mb-0.5 flex h-28 w-48 shrink-0 items-center justify-center overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={primary.src}
          alt={primary.alt}
          width={primary.width}
          height={primary.height}
          loading="lazy"
          className="h-full w-full translate-y-[25%] scale-[2.25] object-contain"
        />
      </div>
    );
  }

  const primary = validItems[0];
  return (
    <div className="mb-0.5 flex h-24 w-full shrink-0 items-center justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={primary.src}
        alt={primary.alt}
        width={primary.width}
        height={primary.height}
        loading="lazy"
        className="h-full w-auto max-w-full object-contain"
      />
    </div>
  );
}

export default function StorySection({
  story = DEFAULT_STORY_SECTION,
}: StorySectionProps) {
  const milestones =
    story.milestones && story.milestones.length > 0
      ? story.milestones
      : DEFAULT_STORY_SECTION.milestones;

  return (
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
            width={1080}
            height={1920}
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        </ScrollParallax>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-16 bg-gradient-to-t from-[#F5F3EE] to-transparent"
        />
      </div>

      <div className="relative z-10 -mt-12 flex flex-col items-center gap-6 px-6 pb-8 text-center">
        <ScrollReveal
          variant="fade-up"
          className="flex flex-col items-center gap-2"
        >
          <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
            {story.eyebrow}
          </span>
          {story.intro?.trim() && (
            <p className="max-w-prose font-cover-headline text-[17px] font-normal italic leading-[26px] tracking-[0.1px] text-[#534E40] text-pretty">
              {story.intro}
            </p>
          )}
        </ScrollReveal>

        {/* Story Milestones */}
        <div className="grid w-full grid-cols-1 gap-5">
          {milestones.map((milestone, index) => {
            const hasAssets = Boolean(
              milestone.asset?.items.some((item) => item.src.trim().length > 0)
            );
            const isHighlight = Boolean(milestone.highlight);

            return (
              <ScrollReveal
                key={milestone.id}
                variant="fade-up"
                delay={Math.min(index * 0.04, 0.16)}
                className="w-full"
              >
                <article
                  className={
                    isHighlight
                      ? "flex flex-col items-center gap-3 rounded-2xl border border-[#8D9B5E]/45 bg-gradient-to-b from-[#FBF9F4] to-[#EFF2E6]/90 px-6 py-7 text-center"
                      : `flex flex-col items-center gap-3 rounded-2xl border border-[#C6C8B9]/45 bg-[#FBF9F4] px-6 text-center ${
                          hasAssets ? "py-6" : "py-7"
                        }`
                  }
                >
                  {hasAssets && milestone.asset ? (
                    <StoryMilestoneIllustration asset={milestone.asset} />
                  ) : (
                    <div
                      aria-hidden="true"
                      className={
                        isHighlight
                          ? "h-px w-12 bg-[#8D9B5E]/55"
                          : "h-px w-10 bg-[#C6C8B9]"
                      }
                    />
                  )}

                  <div className="flex flex-col items-center gap-1">
                    <h3
                      className={
                        isHighlight
                          ? "font-cover-headline text-[22px] font-semibold italic leading-[28px] tracking-[0.25px] text-[#3A4A1C]"
                          : "font-cover-headline text-[20px] font-semibold leading-[26px] tracking-[0.2px] text-[#3B4324]"
                      }
                    >
                      {milestone.era}
                    </h3>
                    {milestone.subtitle?.trim() && (
                      <p className="max-w-[28ch] font-cover-headline text-[15px] font-medium italic leading-[20px] tracking-[0.15px] text-[#6D543E] text-balance">
                        {milestone.subtitle}
                      </p>
                    )}
                  </div>

                  <div
                    aria-hidden="true"
                    className={
                      isHighlight
                        ? "h-px w-10 bg-[#8D9B5E]/45"
                        : "h-px w-8 bg-[#C6C8B9]/70"
                    }
                  />

                  <p
                    className={`max-w-prose font-cover-body text-[13px] font-normal leading-[21px] tracking-[0.15px] text-pretty ${
                      isHighlight ? "text-[#3B4324]" : "text-[#534E40]"
                    }`}
                  >
                    {milestone.description}
                  </p>
                </article>
              </ScrollReveal>
            );
          })}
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
              loading="lazy"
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
  );
}
