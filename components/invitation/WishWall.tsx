"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDateId, truncateText } from "@/lib/utils/format";
import { ScrollReveal } from "@/components/invitation/ScrollReveal";
import type { Guest, WishRecord } from "@/types/wedding";

export interface WishWallProps {
  initialWishes: WishRecord[];
  defaultSenderName: string;
  registeredGuest: Guest | null;
}

interface OptimisticWish extends WishRecord {
  isOptimistic?: boolean;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "TU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function WishWall({
  initialWishes,
  defaultSenderName,
  registeredGuest,
}: WishWallProps) {
  const [wishes, setWishes] = useState<OptimisticWish[]>(initialWishes);
  const [senderName, setSenderName] = useState<string>(
    registeredGuest?.name ??
      (defaultSenderName !== "Tamu Undangan" ? defaultSenderName : "")
  );
  const [message, setMessage] = useState<string>("");
  const [website, setWebsite] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Subscribe to Supabase Realtime postgres_changes on `wishes` table when configured
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    const channel = supabase
      .channel("public:wishes-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "wishes" },
        (payload) => {
          const newWish = payload.new as WishRecord;
          if (!newWish?.id) return;
          setWishes((prev) => {
            if (prev.some((w) => w.id === newWish.id)) {
              return prev;
            }
            return [newWish, ...prev];
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "wishes" },
        (payload) => {
          const deletedId = (payload.old as { id?: string })?.id;
          if (!deletedId) return;
          setWishes((prev) => prev.filter((w) => w.id !== deletedId));
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanSender = (registeredGuest?.name ?? senderName).trim();
    const cleanMessage = message.trim();

    if (!cleanSender) {
      setErrorMsg("Mohon tuliskan nama Anda terlebih dahulu.");
      return;
    }

    if (cleanMessage.length < 2) {
      setErrorMsg("Mohon tuliskan ucapan dan doa restu Anda.");
      return;
    }

    const tempId = `optimistic-${Date.now()}`;
    const optimisticWish: OptimisticWish = {
      id: tempId,
      guest_id: registeredGuest?.id ?? null,
      sender_name: cleanSender,
      message: cleanMessage,
      attendance_badge: null,
      created_at: new Date().toISOString(),
      isOptimistic: true,
    };

    setWishes((prev) => [optimisticWish, ...prev]);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          guest_id: registeredGuest?.id ?? null,
          sender_name: cleanSender,
          message: cleanMessage,
          website,
        }),
      });

      const result = (await response.json()) as {
        data?: WishRecord;
        wishes?: WishRecord[];
        error?: string;
        message?: string;
      };

      if (!response.ok || !result.data) {
        setWishes((prev) => prev.filter((w) => w.id !== tempId));
        setErrorMsg(
          result.error ?? "Gagal mengirim ucapan. Silakan coba kembali."
        );
        return;
      }

      const savedWish = result.data;
      setWishes((prev) => {
        const withoutTemp = prev.filter(
          (w) => w.id !== tempId && w.id !== savedWish.id
        );
        return [savedWish, ...withoutTemp];
      });

      setMessage("");
      setSuccessMsg(
        result.message ?? "Terima kasih atas ucapan dan doa restu Anda!"
      );
    } catch {
      setWishes((prev) => prev.filter((w) => w.id !== tempId));
      setErrorMsg("Terjadi kesalahan jaringan saat mengirim ucapan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="ucapan"
      aria-label="Ucapan dan Doa Restu"
      className="flex flex-col items-center gap-6 border-t border-[#C6C8B9]/40 bg-[#F5F3EE] px-6 py-12 text-center"
    >
      <ScrollReveal
        variant="fade-up"
        className="flex flex-col items-center gap-2"
      >
        <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
          UCAPAN &amp; DOA RESTU
        </span>
        <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40] text-pretty">
          Kirimkan untaian doa dan harapan tulus Anda untuk mengiringi langkah
          awal kehidupan rumah tangga kami.
        </p>
      </ScrollReveal>

      <div className="flex w-full flex-col gap-4">
        {/* Wish Submission Form */}
        <ScrollReveal variant="fade-up" delay={0.06} className="w-full">
          <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-4 rounded-2xl border border-[#C6C8B9] bg-[#FBF9F4] p-6 text-left"
        >
          {/* Honeypot anti-bot field */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <div className="flex flex-col gap-1">
            <label
              htmlFor="wish-sender-name"
              className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]"
            >
              Nama Pengirim
            </label>
            <input
              id="wish-sender-name"
              type="text"
              maxLength={100}
              value={registeredGuest ? registeredGuest.name : senderName}
              readOnly={Boolean(registeredGuest)}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Nama lengkap Anda / Keluarga"
              className={`w-full rounded-lg border border-[#C6C8B9] px-4 py-2 font-cover-body text-[16px] leading-[22px] text-[#3B4324] placeholder:text-[#76786C] focus:border-[#3A4A1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3A4A1C]/40 sm:text-[14px] ${
                registeredGuest
                  ? "cursor-not-allowed bg-[#F5F3EE] font-bold"
                  : "bg-[#FBF9F4]"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="wish-message"
                className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]"
              >
                Doa &amp; Ucapan
              </label>
              <span className="font-cover-body text-[11px] text-[#76786C] tabular-nums">
                {message.length}/500
              </span>
            </div>
            <textarea
              id="wish-message"
              rows={3}
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan doa dan harapan terbaik untuk kedua mempelai..."
              className="w-full rounded-lg border border-[#C6C8B9] bg-[#FBF9F4] px-4 py-2 font-cover-body text-[16px] leading-[22px] text-[#3B4324] placeholder:text-[#76786C] focus:border-[#3A4A1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3A4A1C]/40 sm:text-[14px]"
            />
          </div>

          <AnimatePresence>
            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-2 rounded-lg border border-[#BA1A1A]/40 bg-[#BA1A1A]/5 p-3 text-[12px] text-[#BA1A1A]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </motion.div>
            )}

            {successMsg && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-start gap-2 rounded-lg border border-[#3A4A1C]/30 bg-[#D6EAAC]/40 p-3 text-[12px] text-[#131F00]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3A4A1C]" />
                <span>{successMsg}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3A4A1C] px-8 py-2.5 font-cover-body text-[14px] font-bold leading-[20px] tracking-[0.5px] text-white transition-all duration-150 ease-out hover:opacity-90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A1C] disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Mengirim..." : "Kirim Doa Restu"}</span>
          </button>
          </form>
        </ScrollReveal>

        {/* Scrollable Wishes Feed */}
        <ScrollReveal variant="fade-up" delay={0.12} className="w-full">
          <div className="flex w-full flex-col rounded-2xl border border-[#C6C8B9] bg-[#FBF9F4] p-5 text-left">
          <div className="flex items-center justify-between border-b border-[#C6C8B9]/60 pb-3">
            <h3 className="font-cover-headline text-[18px] font-semibold text-[#3B4324]">
              Untaian Doa
            </h3>
            <span className="rounded-full bg-[#F0EEE9] px-3 py-0.5 font-cover-body text-[11px] font-bold text-[#534E40] tabular-nums">
              {wishes.length} Ucapan
            </span>
          </div>

          <div className="mt-4 max-h-[380px] space-y-3 overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {wishes.map((wish) => (
                <motion.article
                  key={wish.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className={`rounded-xl border p-3.5 transition-colors ${
                    wish.isOptimistic
                      ? "border-[#3A4A1C]/40 bg-[#D6EAAC]/20"
                      : "border-[#C6C8B9]/60 bg-[#F5F3EE]/70"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#3A4A1C] font-cover-headline text-[13px] font-semibold text-white">
                      {getInitials(wish.sender_name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4
                          className="max-w-[180px] truncate font-cover-body text-[13px] font-bold text-[#3B4324]"
                          title={wish.sender_name}
                        >
                          {truncateText(wish.sender_name, 24)}
                        </h4>
                        {wish.isOptimistic && (
                          <span className="inline-flex items-center gap-1 text-[10px] italic text-[#534E40]">
                            <Clock className="h-3 w-3 animate-pulse text-[#3A4A1C]" />
                            Mengirim...
                          </span>
                        )}
                      </div>

                      <p className="mt-1 font-cover-body text-[12px] leading-[18px] text-[#3B4324]">
                        {wish.message}
                      </p>

                      <p className="mt-1.5 font-cover-body text-[11px] text-[#76786C]">
                        {formatDateId(wish.created_at, "Baru saja")}
                      </p>
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>

            {wishes.length === 0 && (
              <div className="py-8 text-center font-cover-body text-[12px] text-[#534E40]">
                Belum ada ucapan. Jadilah yang pertama mengirimkan doa restu
                untuk mempelai!
              </div>
            )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
