"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy } from "lucide-react";
import {
  DEFAULT_WEDDING_CONFIG,
  type BankAccount,
  type WeddingContentConfig,
} from "@/lib/config/wedding-config";

export default function GiftSection({
  config = DEFAULT_WEDDING_CONFIG,
}: {
  config?: WeddingContentConfig;
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, textToCopy: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = textToCopy;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    }
  };

  return (
    <section
      id="hadiah"
      aria-label="Tanda Terima Kasih"
      className="flex flex-col items-center gap-6 bg-[#FBF9F4] px-6 py-12 text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="flex flex-col items-center gap-2"
      >
        <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
          TANDA TERIMA KASIH
        </span>
        <p className="max-w-prose font-cover-body text-[14px] font-normal leading-[22px] tracking-[0.15px] text-[#534E40] text-pretty">
          Doa restu Bapak/Ibu/Saudara/i merupakan karunia yang sangat berarti
          bagi kami. Namun jika memberi adalah ungkapan tanda kasih, dapat
          disampaikan melalui rekening berikut:
        </p>
      </motion.div>

      <div className="flex w-full flex-col gap-4">
        {config.gifts.accounts.map((account: BankAccount, idx: number) => {
          const isCopied = copiedId === account.id;
          return (
            <motion.article
              key={account.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: idx * 0.1 }}
              className="flex w-full flex-col items-center gap-2 rounded-2xl border border-[#C6C8B9] bg-[#F5F3EE] p-6 text-center"
            >
              <span className="font-cover-body text-[11px] font-bold uppercase leading-[16px] tracking-[1.5px] text-[#534E40]">
                {account.bankName}
              </span>
              <p className="font-cover-headline text-[22px] font-semibold leading-[28px] tracking-[0.25px] text-[#3B4324] tabular-nums">
                {account.accountNumber}
              </p>
              <p className="font-cover-body text-[12px] font-normal leading-[18px] tracking-[0.25px] text-[#534E40]">
                a.n. {account.accountHolder}
                {account.branch ? ` • ${account.branch}` : ""}
              </p>

              <button
                type="button"
                onClick={() =>
                  void handleCopy(account.id, account.accountNumber)
                }
                className="mt-1 inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#3A4A1C] px-6 py-1.5 font-cover-body text-[12px] font-bold leading-[18px] tracking-[0.25px] text-white transition-all duration-150 ease-out hover:opacity-90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3A4A1C]"
              >
                {isCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Nomor Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin Rekening</span>
                  </>
                )}
              </button>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
