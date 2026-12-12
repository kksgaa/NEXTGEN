"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, MessageSquare, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { NEXTGEN_CONTACT } from "@/lib/contact";

export const FAQ = ({
  title = "Pertanyaan Umum",
  subtitle = "FAQ NextGen",
  categories,
  faqData,
  className,
  ...props
}) => {
  const categoryKeys = Object.keys(categories);
  const [selectedCategory, setSelectedCategory] = useState(categoryKeys[0]);

  const handleOpenChatbot = () => {
    window.dispatchEvent(new CustomEvent("open-nextgen-chat"));
  };

  const whatsappUrl = `https://wa.me/${NEXTGEN_CONTACT.phone.replace(/[^0-9]/g, "")}`;

  return (
    <section
      id="faq"
      className={cn(
        "relative overflow-hidden bg-background px-4 py-16 text-foreground",
        className
      )}
      {...props}
    >
      <FAQHeader title={title} subtitle={subtitle} />
      <FAQTabs
        categories={categories}
        selected={selectedCategory}
        setSelected={setSelectedCategory}
      />
      <FAQList faqData={faqData} selected={selectedCategory} />
      
      {/* Block: Tidak menemukan jawabannya? */}
      <div className="mx-auto mt-16 max-w-2xl rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
        <h3 className="text-lg font-semibold text-foreground">Tidak menemukan jawabannya?</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Tim kami siap membantu menjawab pertanyaan Anda melalui Chatbot atau WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={handleOpenChatbot}
            className="inline-flex items-center gap-2 rounded-xl bg-biru-primer/80 px-5 py-2.5 text-sm font-medium text-white transition cursor-pointer"
          >
            <MessageSquare className="h-4 w-4" />
            Tanya Chatbot
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C6AF7]"
          >
            <Phone className="h-4 w-4 text-[#7DD3C7]" />
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
};

const FAQHeader = ({ title, subtitle }) => (
  <div className="relative z-10 flex flex-col items-center justify-center text-center">
    <span className="mb-4 text-sm font-semibold tracking-wider uppercase text-[#7C6AF7]">
      {subtitle}
    </span>
    <h2 className="mb-12 text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
  </div>
);

const FAQTabs = ({ categories, selected, setSelected }) => (
  <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
    {Object.entries(categories).map(([key, label]) => (
      <button
        key={key}
        type="button"
        onClick={() => setSelected(key)}
        className={cn(
          "relative overflow-hidden rounded-lg border px-4 py-2 text-sm font-medium transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C6AF7]",
          selected === key
            ? "bg-biru-primer/80 text-white"
            : "border-border bg-card text-muted-foreground hover:text-foreground"
        )}
      >
        <span className="relative z-10">{label}</span>
        <AnimatePresence>
          {selected === key && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 z-0 bg-biru-primer/80"
            />
          )}
        </AnimatePresence>
      </button>
    ))}
  </div>
);

const FAQList = ({ faqData, selected }) => (
  <div className="mx-auto mt-12 max-w-2xl">
    <AnimatePresence mode="wait">
      {Object.entries(faqData).map(([category, questions]) => {
        if (selected === category) {
          return (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="space-y-3"
            >
              {questions.map((faq, index) => (
                <FAQItem key={index} {...faq} />
              ))}
            </motion.div>
          );
        }
        return null;
      })}
    </AnimatePresence>
  </div>
);

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className={cn(
        "rounded-xl border transition-colors bg-card",
        isOpen ? "border-[#7C6AF7]/50 shadow-sm" : "border-border"
      )}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C6AF7] rounded-xl"
      >
        <span
          className={cn(
            "text-base font-medium transition-colors",
            isOpen ? "text-foreground font-semibold" : "text-muted-foreground"
          )}
        >
          {question}
        </span>
        <motion.span
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0 text-muted-foreground"
        >
          <Plus className="h-5 w-5" />
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{
          height: isOpen ? "auto" : 0,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className="overflow-hidden px-5"
      >
        <p className="pb-5 text-sm leading-relaxed text-muted-foreground">{answer}</p>
      </motion.div>
    </div>
  );
};
