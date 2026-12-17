"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, MessageSquare, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { NEXTGEN_CONTACT } from "@/lib/contact";

interface FAQEntry {
  question: string;
  answer: string;
}

interface FAQProps {
  title?: string;
  subtitle?: string;
  categories?: Record<string, string>;
  faqData: Record<string, FAQEntry[]>;
  className?: string;
}

export const FAQ = ({
  title = "Pertanyaan yang Sering Diajukan",
  subtitle = "FAQ",
  faqData,
  className,
}: FAQProps) => {
  const allFaqs = (faqData["umum"] ?? Object.values(faqData).flat()).slice(0, 3);

  const handleOpenChatbot = () => {
    window.dispatchEvent(new CustomEvent("open-nextgen-chat"));
  };

  const whatsappUrl = `https://wa.me/${NEXTGEN_CONTACT.phone.replace(/[^0-9]/g, "")}`;

  return (
    <section
      id="faq"
      className={cn(
        "relative overflow-hidden bg-nextgen-soft-a px-4 sm:px-6 py-10 sm:py-12 text-ink scroll-mt-[calc(var(--nav-h)+8px)]",
        className
      )}
    >
      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex flex-col items-center justify-center text-center mb-8 space-y-2.5">
          <div className="inline-flex items-center justify-center gap-3.5">
            <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
            <h2 className="text-3xl sm:text-4xl font-poppins font-bold tracking-tight text-ink">
              {subtitle || "FAQ"}
            </h2>
            <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
          </div>
          <p className="text-base sm:text-lg font-medium text-ink/85">
            {title}
          </p>
          <p className="text-sm text-text-muted max-w-xl">
            Semua hal penting mengenai pendaftaran, jadwal kelas, hingga pemantauan kehadiran anak di NextGen.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Vertical FAQ List */}
          <div className="lg:col-span-8 flex flex-col gap-3.5">
            {allFaqs.map((faq, index) => (
              <FAQItem key={`${index}-${faq.question}`} index={index + 1} {...faq} />
            ))}
          </div>

          {/* Right: Tidak menemukan jawabannya? */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 rounded-3xl border border-slate-200/90 bg-white/95 p-6 sm:p-7 space-y-5 shadow-md shadow-slate-900/5">
            <div className="space-y-2">
              <h3 className="text-lg font-poppins font-bold text-ink">
                Tidak menemukan jawabannya?
              </h3>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Tim kami siap membantu menjawab pertanyaan Anda melalui Nexplore (Chatbot NextGen) atau WhatsApp.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleOpenChatbot}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent-strong hover:bg-accent-hover px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition shadow-xs cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" />
                Tanya Nexplore
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-xs sm:text-sm font-semibold text-ink transition hover:border-primary"
              >
                <Phone className="h-4 w-4 text-primary" />
                WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
};

const FAQItem = ({
  index,
  question,
  answer,
}: {
  index: number;
  question: string;
  answer: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className={cn(
        "rounded-2xl border transition-[border-color,box-shadow] bg-white/95",
        isOpen
          ? "border-accent-strong/50 shadow-md shadow-slate-900/5"
          : "border-slate-200/90 shadow-sm shadow-slate-900/5 hover:border-primary/35"
      )}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer rounded-2xl"
      >
        <span
          className={cn(
            "text-sm sm:text-[15px] font-semibold transition-colors",
            isOpen ? "text-ink" : "text-ink/90"
          )}
        >
          <span className="text-accent-strong mr-1.5 tabular-nums">{index}.</span>
          {question}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "shrink-0 w-7 h-7 rounded-lg flex items-center justify-center",
            isOpen ? "bg-accent-soft text-accent-strong" : "bg-bg-muted text-text-muted"
          )}
        >
          <Plus className="h-4 w-4" />
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{
          height: isOpen ? "auto" : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="overflow-hidden px-4 sm:px-5"
      >
        <p className="pb-4 sm:pb-5 text-xs sm:text-sm leading-relaxed text-text-muted">
          {answer}
        </p>
      </motion.div>
    </div>
  );
};
