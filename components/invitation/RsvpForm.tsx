"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Lock,
  ShieldCheck,
  Users,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { truncateText } from "@/lib/utils/format";
import type { AttendanceStatus, Guest, RsvpRecord } from "@/types/wedding";

export interface RsvpFormProps {
  guestName: string;
  registeredGuest: Guest | null;
  initialRsvp: RsvpRecord | null;
  isPreviewMode?: boolean;
}

const ATTENDANCE_LABELS: Record<AttendanceStatus, string> = {
  hadir: "Hadir",
  tidak_hadir: "Berhalangan",
  ragu: "Masih Ragu",
};

export default function RsvpForm({
  registeredGuest,
  initialRsvp,
  isPreviewMode = false,
}: RsvpFormProps) {
  const [savedRsvp, setSavedRsvp] = useState<RsvpRecord | null>(initialRsvp);
  const [attendanceStatus, setAttendanceStatus] = useState<AttendanceStatus>(
    initialRsvp?.attendance_status ?? "hadir"
  );
  const [pax, setPax] = useState<number>(() => {
    if (initialRsvp) {
      return initialRsvp.attendance_status === "tidak_hadir"
        ? 0
        : Math.max(1, initialRsvp.pax);
    }
    return 1;
  });
  const [notes, setNotes] = useState<string>(initialRsvp?.notes ?? "");
  const [website, setWebsite] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState<boolean>(!initialRsvp);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const maxPaxAllowed = registeredGuest
    ? Math.max(1, registeredGuest.max_pax)
    : 1;
  const paxOptions = Array.from({ length: maxPaxAllowed }, (_, i) => i + 1);

  const handleStatusChange = (status: AttendanceStatus) => {
    setAttendanceStatus(status);
    if (status === "tidak_hadir") {
      setPax(0);
    } else if (pax < 1) {
      setPax(1);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!registeredGuest) return;

    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    if (isPreviewMode) {
      const nowIso = new Date().toISOString();
      const simulatedRsvp: RsvpRecord = {
        id: "preview-rsvp",
        guest_id: registeredGuest.id,
        guest_name: registeredGuest.name,
        attendance_status: attendanceStatus,
        pax: attendanceStatus === "tidak_hadir" ? 0 : pax,
        notes: notes.trim() || null,
        created_at: nowIso,
        updated_at: nowIso,
      };
      setSavedRsvp(simulatedRsvp);
      setSuccessMsg(
        `Terima kasih, ${truncateText(registeredGuest.name, 24)}. Konfirmasi kehadiran Anda telah dicatat dalam simulasi preview.`
      );
      setIsEditing(false);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          guest_id: registeredGuest.id,
          guest_name: registeredGuest.name,
          attendance_status: attendanceStatus,
          pax: attendanceStatus === "tidak_hadir" ? 0 : pax,
          notes: notes.trim() || null,
          website,
        }),
      });

      const result = (await response.json()) as {
        data?: RsvpRecord;
        error?: string;
        message?: string;
      };

      if (!response.ok || !result.data) {
        setErrorMsg(
          result.error ??
            "Gagal menyimpan konfirmasi kehadiran. Silakan coba lagi."
        );
        return;
      }

      setSavedRsvp(result.data);
      setSuccessMsg(
        `Terima kasih, ${truncateText(registeredGuest.name, 24)}. Konfirmasi kehadiran Anda telah kami catat.`
      );
      setIsEditing(false);
    } catch {
      setErrorMsg("Terjadi gangguan jaringan saat mengirim konfirmasi RSVP.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="rsvp"
      aria-label="RSVP"
      className="flex flex-col items-center gap-4 bg-[#F5F3EE] px-6 py-12 text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center gap-2"
      >
        <h2 className="font-cover-headline text-[28px] font-semibold leading-[34px] tracking-[0.5px] text-[#3B4324]">
          RSVP
        </h2>
        <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40] text-pretty">
          Mohon konfirmasi kehadiran Anda melalui formulir berikut.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.08 }}
        className="w-full"
      >
        {registeredGuest ? (
          <AnimatePresence mode="wait">
            {savedRsvp && !isEditing ? (
              <motion.div
                key="rsvp-feedback"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="flex w-full flex-col items-center gap-3 rounded-2xl border border-[#C6C8B9] bg-[#FBF9F4] p-6 text-center"
              >
                <CheckCircle2
                  className="h-7 w-7 text-[#3A4A1C]"
                  aria-hidden="true"
                />
                <p className="font-cover-body text-[14px] leading-[22px] text-[#3B4324] text-pretty">
                  {successMsg ??
                    `Terima kasih, ${truncateText(registeredGuest.name, 24)}. Konfirmasi kehadiran Anda telah kami catat.`}
                </p>

                {/* Separate Status & Pax Labels */}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6C8B9] bg-[#F5F3EE] px-3.5 py-1 font-cover-body text-[12px] text-[#534E40]">
                    <span>Status:</span>
                    <strong className="font-bold text-[#3A4A1C]">
                      {ATTENDANCE_LABELS[savedRsvp.attendance_status]}
                    </strong>
                  </span>
                  {savedRsvp.attendance_status !== "tidak_hadir" && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6C8B9] bg-[#F5F3EE] px-3.5 py-1 font-cover-body text-[12px] text-[#534E40]">
                      <span>Jumlah Tamu:</span>
                      <strong className="font-bold text-[#3B4324] tabular-nums">
                        {savedRsvp.pax} Orang
                      </strong>
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#F0EEE9] px-6 py-1.5 font-cover-body text-[12px] font-bold text-[#534E40] transition-colors hover:bg-[#EAE8E3]"
                >
                  Ubah Konfirmasi
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="rsvp-form"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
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

                {/* Verified Guest Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C6C8B9]/60 pb-3 text-[11px] text-[#534E40]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#3A4A1C]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Undangan Resmi • {registeredGuest.category}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#6D543E]" aria-hidden="true" />
                    <span>Maks. {registeredGuest.max_pax} Orang</span>
                  </span>
                </div>

                {/* Locked Guest Name */}
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="rsvp-guest-name"
                    className="flex items-center justify-between font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]"
                  >
                    <span>Nama Tamu</span>
                    <span className="inline-flex items-center gap-1 font-normal normal-case tracking-normal text-[#76786C]">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      <span>Terkunci</span>
                    </span>
                  </label>
                  <input
                    id="rsvp-guest-name"
                    type="text"
                    value={truncateText(registeredGuest.name, 28)}
                    title={registeredGuest.name}
                    readOnly
                    className="w-full cursor-not-allowed truncate rounded-lg border border-[#C6C8B9] bg-[#F5F3EE] px-4 py-2 font-cover-body text-[14px] font-bold text-[#3B4324] focus:outline-none"
                  />
                </div>

                {/* Attendance Status */}
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="rsvp-status"
                    className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]"
                  >
                    Konfirmasi Kehadiran
                  </label>
                  <select
                    id="rsvp-status"
                    value={attendanceStatus}
                    onChange={(e) =>
                      handleStatusChange(e.target.value as AttendanceStatus)
                    }
                    className="w-full rounded-lg border border-[#C6C8B9] bg-[#FBF9F4] px-4 py-2 font-cover-body text-[14px] text-[#3B4324] focus:border-[#3A4A1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3A4A1C]/40"
                  >
                    <option value="hadir">Hadir</option>
                    <option value="tidak_hadir">Berhalangan</option>
                    <option value="ragu">Masih Ragu / Menyesuaikan</option>
                  </select>
                </div>

                {/* Dynamic Pax Selector */}
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="rsvp-pax"
                    className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]"
                  >
                    Jumlah Tamu (Pax)
                  </label>
                  {attendanceStatus === "tidak_hadir" ? (
                    <div className="rounded-lg border border-[#C6C8B9]/70 bg-[#F5F3EE] px-4 py-2 font-cover-body text-[12px] text-[#534E40]">
                      Jumlah kehadiran otomatis diatur ke{" "}
                      <strong className="text-[#3B4324]">0 orang</strong>.
                    </div>
                  ) : (
                    <select
                      id="rsvp-pax"
                      value={pax}
                      onChange={(e) => setPax(Number(e.target.value))}
                      className="w-full rounded-lg border border-[#C6C8B9] bg-[#FBF9F4] px-4 py-2 font-cover-body text-[14px] text-[#3B4324] focus:border-[#3A4A1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3A4A1C]/40"
                    >
                      {paxOptions.map((num) => (
                        <option key={num} value={num}>
                          {num} Orang
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* Optional Notes */}
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="rsvp-notes"
                    className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]"
                  >
                    Ucapan &amp; Catatan (Opsional)
                  </label>
                  <textarea
                    id="rsvp-notes"
                    rows={2}
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tulis ucapan atau catatan untuk kedua mempelai"
                    className="w-full rounded-lg border border-[#C6C8B9] bg-[#FBF9F4] px-4 py-2 font-cover-body text-[14px] text-[#3B4324] placeholder:text-[#76786C] focus:border-[#3A4A1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3A4A1C]/40"
                  />
                </div>

                {errorMsg && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#BA1A1A]/40 bg-[#BA1A1A]/5 p-3 text-[12px] text-[#BA1A1A]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3A4A1C] px-8 py-2.5 font-cover-body text-[14px] font-bold leading-[20px] tracking-[0.5px] text-white transition-all duration-150 ease-out hover:opacity-90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A1C] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>
                      {savedRsvp
                        ? "Perbarui Konfirmasi Kehadiran"
                        : "Konfirmasi Kehadiran"}
                    </span>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        ) : (
          <div className="flex w-full flex-col items-center gap-2 rounded-2xl border border-[#C6C8B9] bg-[#FBF9F4] p-6 text-center">
            <Lock className="h-5 w-5 text-[#6D543E]" aria-hidden="true" />
            <h3 className="font-cover-headline text-[18px] font-semibold text-[#3B4324]">
              Konfirmasi Kehadiran Khusus Tamu Terdaftar
            </h3>
            <p className="font-cover-body text-[12px] leading-[18px] text-[#534E40]">
              Silakan akses undangan melalui tautan personal yang telah kami
              kirimkan kepada Anda untuk mengisi RSVP.
            </p>
          </div>
        )}
      </motion.div>
    </section>
  );
}
